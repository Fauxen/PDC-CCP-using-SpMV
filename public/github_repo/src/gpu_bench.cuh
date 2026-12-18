#ifndef GPU_BENCH_CUH
#define GPU_BENCH_CUH

#include <cuda_runtime.h>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include "csr_types.h"
#include "spmv_common.h"

#define CUDA_CHECK(call)                                                        \
    do {                                                                        \
        cudaError_t err = (call);                                               \
        if (err != cudaSuccess) {                                               \
            fprintf(stderr, "CUDA error at %s:%d -> %s\n",                     \
                    __FILE__, __LINE__, cudaGetErrorString(err));               \
            exit(1);                                                            \
        }                                                                       \
    } while (0)

struct DeviceCSR {
    int M = 0;
    int N = 0;
    int nnz = 0;
    int* d_row_ptr = nullptr;
    int* d_col_idx = nullptr;
    float* d_val = nullptr;
    float* d_x = nullptr;
    float* d_y = nullptr;

    void upload(const CSR& A, const std::vector<float>& x) {
        M = A.M;
        N = A.N;
        nnz = A.nnz;
        CUDA_CHECK(cudaMalloc(&d_row_ptr, (M + 1) * sizeof(int)));
        CUDA_CHECK(cudaMalloc(&d_col_idx, nnz * sizeof(int)));
        CUDA_CHECK(cudaMalloc(&d_val, nnz * sizeof(float)));
        CUDA_CHECK(cudaMalloc(&d_x, N * sizeof(float)));
        CUDA_CHECK(cudaMalloc(&d_y, M * sizeof(float)));

        CUDA_CHECK(cudaMemcpy(d_row_ptr, A.row_ptr.data(), (M + 1) * sizeof(int), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_col_idx, A.col_idx.data(), nnz * sizeof(int), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_val, A.val.data(), nnz * sizeof(float), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_x, x.data(), N * sizeof(float), cudaMemcpyHostToDevice));
    }

    void download_y(std::vector<float>& y_host) const {
        y_host.resize(M);
        CUDA_CHECK(cudaMemcpy(y_host.data(), d_y, M * sizeof(float), cudaMemcpyDeviceToHost));
    }

    void free_all() {
        if (d_row_ptr) cudaFree(d_row_ptr);
        if (d_col_idx) cudaFree(d_col_idx);
        if (d_val) cudaFree(d_val);
        if (d_x) cudaFree(d_x);
        if (d_y) cudaFree(d_y);
        d_row_ptr = nullptr;
        d_col_idx = nullptr;
        d_val = nullptr;
        d_x = nullptr;
        d_y = nullptr;
    }
};

template <typename LaunchFn>
double benchmark_gpu_kernel(const char* label,
                            const CSR& A,
                            DeviceCSR& dA,
                            const std::vector<float>& y_ref,
                            double cpu_ms,
                            LaunchFn launch_fn,
                            int warmup = 5,
                            int iters = 100) {
    // Untimed warm-up runs
    for (int w = 0; w < warmup; w++) {
        launch_fn();
    }
    CUDA_CHECK(cudaGetLastError());
    CUDA_CHECK(cudaDeviceSynchronize());

    // Timed kernel launches (excludes host-device memory copies)
    cudaEvent_t start, stop;
    CUDA_CHECK(cudaEventCreate(&start));
    CUDA_CHECK(cudaEventCreate(&stop));

    CUDA_CHECK(cudaEventRecord(start));
    for (int it = 0; it < iters; it++) {
        launch_fn();
    }
    CUDA_CHECK(cudaEventRecord(stop));
    CUDA_CHECK(cudaEventSynchronize(stop));
    CUDA_CHECK(cudaGetLastError());

    float total_ms = 0.0f;
    CUDA_CHECK(cudaEventElapsedTime(&total_ms, start, stop));
    double avg_ms = (double)total_ms / (double)iters;

    CUDA_CHECK(cudaEventDestroy(start));
    CUDA_CHECK(cudaEventDestroy(stop));

    // Download GPU result and verify accuracy against CPU reference
    std::vector<float> y_gpu;
    dA.download_y(y_gpu);

    float max_err = 0.0f;
    int fails = 0;
    bool ok = verify_accuracy(y_gpu, y_ref, &max_err, &fails);

    print_metrics(label, A, avg_ms, cpu_ms, false);
    printf("  Accuracy Check : %s (max abs err = %.3e, failed rows = %d / %d)\n\n",
           ok ? "PASS" : "FAIL", max_err, fails, A.M);

    return avg_ms;
}

#endif
