#include <cstdio>
#include <vector>
#include "csr_io.h"
#include "spmv_common.h"
#include "spmv_naive_kernel.cuh"
#include "gpu_bench.cuh"

void runNaiveGPU(const char* bin_path, const char* name) {
    CSR A = loadCSR(bin_path);
    std::vector<float> x = generate_x(A.N);
    std::vector<float> y_ref;

    double cpu_ms = benchmark_cpu(A, x, y_ref, 5, 100);

    DeviceCSR dA;
    dA.upload(A, x);

    int block = 256;
    int grid = (A.M + block - 1) / block;

    auto launch_naive = [&]() {
        spmv_csr_naive_kernel<<<grid, block>>>(
            dA.M, dA.d_row_ptr, dA.d_col_idx, dA.d_val, dA.d_x, dA.d_y
        );
    };

    printf("\n");
    printf("Matrix: %s (M=%d, N=%d, NNZ=%d)\n", name, A.M, A.N, A.nnz);
    print_metrics("CPU Baseline (CSR)", A, cpu_ms);
    benchmark_gpu_kernel("Naive GPU (1 thread/row, CSR)", A, dA, y_ref, cpu_ms, launch_naive, 5, 100);

    dA.free_all();
}

int main() {
    runNaiveGPU("abb313.bin", "abb313");
    runNaiveGPU("arc130.bin", "arc130");
    return 0;
}
