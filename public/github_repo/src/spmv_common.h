#ifndef SPMV_COMMON_H
#define SPMV_COMMON_H

#include <vector>
#include <cmath>
#include <cstdio>
#include <chrono>
#include "csr_types.h"

inline std::vector<float> generate_x(int N) {
    std::vector<float> x(N);
    for (int i = 0; i < N; i++) {
        x[i] = sinf((float)i);
    }
    return x;
}

inline void spmv_cpu_once(const CSR& A, const std::vector<float>& x, std::vector<float>& y) {
    for (int i = 0; i < A.M; i++) {
        float sum = 0.0f;
        for (int k = A.row_ptr[i]; k < A.row_ptr[i + 1]; k++) {
            sum += A.val[k] * x[A.col_idx[k]];
        }
        y[i] = sum;
    }
}

inline double benchmark_cpu(const CSR& A, const std::vector<float>& x, std::vector<float>& y,
                            int warmup = 5, int iters = 100) {
    y.assign(A.M, 0.0f);
    for (int w = 0; w < warmup; w++) {
        spmv_cpu_once(A, x, y);
    }

    auto t0 = std::chrono::high_resolution_clock::now();
    for (int it = 0; it < iters; it++) {
        spmv_cpu_once(A, x, y);
    }
    auto t1 = std::chrono::high_resolution_clock::now();

    double total_ms = std::chrono::duration<double, std::milli>(t1 - t0).count();
    return total_ms / (double)iters;
}

inline bool verify_accuracy(const std::vector<float>& y_gpu, const std::vector<float>& y_ref,
                            float* max_abs_err = nullptr, int* fail_count = nullptr) {
    int fails = 0;
    float max_err = 0.0f;
    for (size_t i = 0; i < y_ref.size(); i++) {
        float diff = fabsf(y_gpu[i] - y_ref[i]);
        if (diff > max_err) max_err = diff;
        float tol = 1e-5f + 1e-5f * fabsf(y_ref[i]);
        if (diff > tol) {
            fails++;
        }
    }
    if (max_abs_err) *max_abs_err = max_err;
    if (fail_count) *fail_count = fails;
    return (fails == 0);
}

inline void print_metrics(const char* label, const CSR& A, double avg_ms,
                          double cpu_ms = -1.0, bool trailing_newline = true) {
    double time_s = avg_ms * 1e-3;
    double gflops = (time_s > 0.0) ? ((2.0 * (double)A.nnz) / (time_s * 1e9)) : 0.0;
    double total_bytes = 12.0 * (double)A.nnz + 4.0 * (double)(A.M + 1) + 4.0 * (double)A.M;
    double gb_s = (time_s > 0.0) ? (total_bytes / (time_s * 1e9)) : 0.0;
    double pct_t4 = (gb_s / 300.0) * 100.0;

    printf("[%s]\n", label);
    printf("  Avg Time       : %.6f ms\n", avg_ms);
    printf("  Effective FLOP : %.6f GFLOP/s\n", gflops);
    printf("  Total Bytes    : %.0f B (%.2f KB)\n", total_bytes, total_bytes / 1024.0);
    printf("  Effective BW   : %.4f GB/s (%.4f%% of T4 300 GB/s peak)\n", gb_s, pct_t4);
    if (cpu_ms > 0.0) {
        printf("  Speedup vs CPU : %.2fx\n", cpu_ms / avg_ms);
    }
    if (trailing_newline) {
        printf("\n");
    }
}

#endif
