#ifndef SPMV_NAIVE_KERNEL_CUH
#define SPMV_NAIVE_KERNEL_CUH

#include <cuda_runtime.h>

__global__ void spmv_csr_naive_kernel(int M,
                                      const int* row_ptr,
                                      const int* col_idx,
                                      const float* val,
                                      const float* x,
                                      float* y) {
    int row = blockIdx.x * blockDim.x + threadIdx.x;
    if (row < M) {
        float sum = 0.0f;
        int start = row_ptr[row];
        int end = row_ptr[row + 1];
        for (int k = start; k < end; k++) {
            sum += val[k] * x[col_idx[k]];
        }
        y[row] = sum;
    }
}

#endif
