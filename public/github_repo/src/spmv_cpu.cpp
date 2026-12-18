#include <cstdio>
#include <vector>
#include "csr_io.h"
#include "spmv_common.h"

void runCPU(const char* bin_path, const char* name) {
    CSR A = loadCSR(bin_path);
    std::vector<float> x = generate_x(A.N);
    std::vector<float> y;

    double avg_ms = benchmark_cpu(A, x, y, 5, 100);

    printf("\n");
    printf("Matrix: %s (M=%d, N=%d, NNZ=%d)\n", name, A.M, A.N, A.nnz);
    printf("First 5 y values:");
    for (int i = 0; i < 5 && i < A.M; i++) {
        printf(" %.5f", y[i]);
    }
    printf("\n\n");
    print_metrics("CPU Baseline (CSR)", A, avg_ms);
}

int main() {
    runCPU("abb313.bin", "abb313");
    runCPU("arc130.bin", "arc130");
    return 0;
}
