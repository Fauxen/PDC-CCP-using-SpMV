#include <cstdio>
#include <cmath>
#include "csr_io.h"

void printRowStats(const CSR& A, const char* name) {
    int mn = A.nnz;
    int mx = 0;
    int empty_rows = 0;

    for (int i = 0; i < A.M; i++) {
        int len = A.row_ptr[i + 1] - A.row_ptr[i];
        if (len == 0) empty_rows++;
        if (len < mn) mn = len;
        if (len > mx) mx = len;
    }

    double mean = (double)A.nnz / (double)A.M;
    double var_sum = 0.0;
    for (int i = 0; i < A.M; i++) {
        double diff = (A.row_ptr[i + 1] - A.row_ptr[i]) - mean;
        var_sum += diff * diff;
    }
    double stddev = sqrt(var_sum / (double)A.M);
    double skew = (mean > 0.0) ? ((double)mx / mean) : 0.0;
    double csr_bytes = 4.0 * A.nnz + 4.0 * A.nnz + 4.0 * (A.M + 1);

    printf("Matrix: %s\n", name);
    printf("  M x N       : %d x %d\n", A.M, A.N);
    printf("  NNZ         : %d\n", A.nnz);
    printf("  CSR Memory  : %.2f KB\n", csr_bytes / 1024.0);
    printf("  Empty Rows  : %d\n", empty_rows);
    printf("  Min Length  : %d\n", mn);
    printf("  Mean Length : %.2f\n", mean);
    printf("  Max Length  : %d\n", mx);
    printf("  Std Dev     : %.2f\n", stddev);
    printf("  Skew Ratio  : %.2f\n\n", skew);
}

int main() {
    CSR m1 = loadCSR("abb313.bin");
    printRowStats(m1, "abb313");

    CSR m2 = loadCSR("arc130.bin");
    printRowStats(m2, "arc130");

    return 0;
}
