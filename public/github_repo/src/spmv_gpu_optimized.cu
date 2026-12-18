#include <cstdio>
#include <vector>
#include <algorithm>
#include "csr_io.h"
#include "spmv_common.h"
#include "spmv_naive_kernel.cuh"
#include "gpu_bench.cuh"

// ---------- Opt 1: __restrict__ + __ldg (thread per row) ----------
__global__ void spmv_csr_ldg_kernel(int M,
    const int* __restrict__ row_ptr, const int* __restrict__ col_idx,
    const float* __restrict__ val, const float* __restrict__ x,
    float* __restrict__ y)
{
    int row = blockIdx.x * blockDim.x + threadIdx.x;
    if (row < M) {
        float sum = 0.0f;
        int s = __ldg(&row_ptr[row]);
        int e = __ldg(&row_ptr[row + 1]);
        for (int k = s; k < e; k++)
            sum += __ldg(&val[k]) * __ldg(&x[__ldg(&col_idx[k])]);
        y[row] = sum;
    }
}

// ---------- Opt 2: vector CSR (sub-warp per row, TPR from mean row length) ----------
// No early return: all lanes must reach __shfl_down_sync (full mask).
__global__ void spmv_csr_vector_kernel(int M, int tpr, int log2tpr,
    const int* __restrict__ row_ptr, const int* __restrict__ col_idx,
    const float* __restrict__ val, const float* __restrict__ x,
    float* __restrict__ y)
{
    int t   = blockIdx.x * blockDim.x + threadIdx.x;
    int row = t >> log2tpr;
    int sub = t & (tpr - 1);
    bool valid = (row < M);
    float sum = 0.0f;
    if (valid) {
        int s = __ldg(&row_ptr[row]);
        int e = __ldg(&row_ptr[row + 1]);
        for (int k = s + sub; k < e; k += tpr)
            sum += __ldg(&val[k]) * __ldg(&x[__ldg(&col_idx[k])]);
    }
    for (int off = tpr >> 1; off > 0; off >>= 1)
        sum += __shfl_down_sync(0xffffffff, sum, off);
    if (valid && sub == 0) y[row] = sum;
}

// ---------- Opt 3: fused adaptive binning (ONE launch) ----------
// blocks [0, longBlocks)  -> long rows, 1 warp per row (longest first)
// blocks [longBlocks, ..) -> short rows (sorted by length), tpr threads per row
// Branch is block-uniform => no divergence. y is written at ORIGINAL row index.
__global__ void spmv_csr_fused_kernel(
    int nLong, const int* __restrict__ longRows, int longBlocks,
    int nShort, const int* __restrict__ shortRows, int tpr, int log2tpr,
    const int* __restrict__ row_ptr, const int* __restrict__ col_idx,
    const float* __restrict__ val, const float* __restrict__ x,
    float* __restrict__ y)
{
    if (blockIdx.x < longBlocks) {
        int t = blockIdx.x * blockDim.x + threadIdx.x;
        int w = t >> 5, lane = t & 31;
        bool valid = (w < nLong);
        int row = valid ? __ldg(&longRows[w]) : 0;
        float sum = 0.0f;
        if (valid) {
            int s = __ldg(&row_ptr[row]);
            int e = __ldg(&row_ptr[row + 1]);
            for (int k = s + lane; k < e; k += 32)
                sum += __ldg(&val[k]) * __ldg(&x[__ldg(&col_idx[k])]);
        }
        for (int off = 16; off > 0; off >>= 1)
            sum += __shfl_down_sync(0xffffffff, sum, off);
        if (valid && lane == 0) y[row] = sum;
    } else {
        int t   = (blockIdx.x - longBlocks) * blockDim.x + threadIdx.x;
        int r   = t >> log2tpr;
        int sub = t & (tpr - 1);
        bool valid = (r < nShort);
        int row = valid ? __ldg(&shortRows[r]) : 0;
        float sum = 0.0f;
        if (valid) {
            int s = __ldg(&row_ptr[row]);
            int e = __ldg(&row_ptr[row + 1]);
            for (int k = s + sub; k < e; k += tpr)
                sum += __ldg(&val[k]) * __ldg(&x[__ldg(&col_idx[k])]);
        }
        for (int off = tpr >> 1; off > 0; off >>= 1)
            sum += __shfl_down_sync(0xffffffff, sum, off);
        if (valid && sub == 0) y[row] = sum;
    }
}

// ---------- host helpers ----------
static int ceilDiv(long long a, int b) { return (int)((a + b - 1) / b); }

// smallest power of two >= v, clamped to [1, 32]
static int pickTPR(double meanLen) {
    int t = 1;
    while (t < 32 && t < meanLen) t <<= 1;
    return t;
}
static int log2i(int v) { int l = 0; while ((1 << l) < v) l++; return l; }

// largest block size that still gives >= numSMs blocks (keeps all SMs busy)
static int pickBlock(long long totalThreads, int numSMs) {
    const int cand[4] = {256, 128, 64, 32};
    for (int i = 0; i < 4; i++)
        if (ceilDiv(totalThreads, cand[i]) >= numSMs) return cand[i];
    return 32;
}

void runAllVersions(const char* bin_path, const char* name) {
    CSR A = loadCSR(bin_path);
    std::vector<float> x = generate_x(A.N);
    std::vector<float> y_ref;
    double cpu_ms = benchmark_cpu(A, x, y_ref, 5, 100);

    DeviceCSR dA;
    dA.upload(A, x);

    int dev = 0, numSMs = 0;
    CUDA_CHECK(cudaGetDevice(&dev));
    CUDA_CHECK(cudaDeviceGetAttribute(&numSMs, cudaDevAttrMultiProcessorCount, dev));

    // ---- Naive (baseline config, unchanged) ----
    int blockN = 256;
    int gridN  = ceilDiv(A.M, blockN);

    // ---- Opt 1 config ----
    int block1 = pickBlock(A.M, numSMs);
    int grid1  = ceilDiv(A.M, block1);

    // ---- Opt 2 config ----
    double meanLen = (double)A.nnz / (double)A.M;
    int tpr2 = pickTPR(meanLen), lg2 = log2i(tpr2);
    int block2 = pickBlock((long long)A.M * tpr2, numSMs);
    int grid2  = ceilDiv((long long)A.M * tpr2, block2);

    // ---- Opt 3 config: bin + sort rows (CSR untouched, only row-index lists) ----
    const int THRESH = 32;
    std::vector<int> shortRows, longRows;
    for (int i = 0; i < A.M; i++) {
        int len = A.row_ptr[i + 1] - A.row_ptr[i];
        (len > THRESH ? longRows : shortRows).push_back(i);
    }
    auto byLenDesc = [&](int a, int b) {
        return (A.row_ptr[a + 1] - A.row_ptr[a]) > (A.row_ptr[b + 1] - A.row_ptr[b]);
    };
    std::stable_sort(longRows.begin(),  longRows.end(),  byLenDesc);  // longest first
    std::stable_sort(shortRows.begin(), shortRows.end(), byLenDesc);  // similar lengths share a warp

    int nShort = (int)shortRows.size(), nLong = (int)longRows.size();
    long long shortNNZ = 0;
    for (int r : shortRows) shortNNZ += A.row_ptr[r + 1] - A.row_ptr[r];
    int tpr3 = nShort ? pickTPR((double)shortNNZ / nShort) : 1, lg3 = log2i(tpr3);

    long long total3 = (long long)nLong * 32 + (long long)nShort * tpr3;
    int block3     = pickBlock(total3, numSMs);
    int longBlocks = ceilDiv((long long)nLong * 32, block3);
    int shortBlocks= ceilDiv((long long)nShort * tpr3, block3);
    int grid3      = longBlocks + shortBlocks;

    int *d_short = nullptr, *d_long = nullptr;
    if (nShort) {
        CUDA_CHECK(cudaMalloc(&d_short, nShort * sizeof(int)));
        CUDA_CHECK(cudaMemcpy(d_short, shortRows.data(), nShort * sizeof(int), cudaMemcpyHostToDevice));
    }
    if (nLong) {
        CUDA_CHECK(cudaMalloc(&d_long, nLong * sizeof(int)));
        CUDA_CHECK(cudaMemcpy(d_long, longRows.data(), nLong * sizeof(int), cudaMemcpyHostToDevice));
    }

    auto launch_naive = [&]() {
        spmv_csr_naive_kernel<<<gridN, blockN>>>(
            dA.M, dA.d_row_ptr, dA.d_col_idx, dA.d_val, dA.d_x, dA.d_y);
    };
    auto launch_opt1 = [&]() {
        spmv_csr_ldg_kernel<<<grid1, block1>>>(
            dA.M, dA.d_row_ptr, dA.d_col_idx, dA.d_val, dA.d_x, dA.d_y);
    };
    auto launch_opt2 = [&]() {
        spmv_csr_vector_kernel<<<grid2, block2>>>(
            dA.M, tpr2, lg2, dA.d_row_ptr, dA.d_col_idx, dA.d_val, dA.d_x, dA.d_y);
    };
    auto launch_opt3 = [&]() {
        spmv_csr_fused_kernel<<<grid3, block3>>>(
            nLong, d_long, longBlocks, nShort, d_short, tpr3, lg3,
            dA.d_row_ptr, dA.d_col_idx, dA.d_val, dA.d_x, dA.d_y);
    };

    // Garbage-fill y before each kernel so a stale result can never fake a PASS
    auto bench = [&](const char* label, auto fn) {
        CUDA_CHECK(cudaMemset(dA.d_y, 0x7F, A.M * sizeof(float)));  // ~3.4e38
        benchmark_gpu_kernel(label, A, dA, y_ref, cpu_ms, fn, 5, 100);
    };

    printf("========================================\n");
    printf("Matrix: %s (M=%d, N=%d, NNZ=%d)  | T4 SMs = %d\n", name, A.M, A.N, A.nnz, numSMs);
    printf("Naive : grid=%d block=%d\n", gridN, blockN);
    printf("Opt 1 : grid=%d block=%d\n", grid1, block1);
    printf("Opt 2 : TPR=%d (mean row len %.2f) grid=%d block=%d\n", tpr2, meanLen, grid2, block2);
    printf("Opt 3 : short=%d (TPR=%d), long(>%d)=%d, grid=%d (long blocks=%d) block=%d\n\n",
           nShort, tpr3, THRESH, nLong, grid3, longBlocks, block3);

    print_metrics("CPU Baseline (CSR)", A, cpu_ms);
    bench("Naive GPU (1 thread/row)", launch_naive);
    bench("Opt 1: __ldg + __restrict__ + SM-aware block", launch_opt1);
    bench("Opt 2: Vector CSR (sub-warp/row + shuffle)", launch_opt2);
    bench("Opt 3: Fused adaptive binning + row sorting", launch_opt3);

    if (d_short) cudaFree(d_short);
    if (d_long)  cudaFree(d_long);
    dA.free_all();
}

int main() {
    runAllVersions("abb313.bin", "abb313");
    runAllVersions("arc130.bin", "arc130");
    return 0;
}
