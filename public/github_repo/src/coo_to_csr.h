#ifndef COO_TO_CSR_H
#define COO_TO_CSR_H

#include <vector>
#include "csr_types.h"

inline CSR cooToCSR(const COO& coo) {
    CSR A;
    A.M = coo.M;
    A.N = coo.N;
    A.nnz = (int)coo.rows.size();
    A.row_ptr.assign(A.M + 1, 0);

    // Step 1: Count entries in each row
    for (int k = 0; k < A.nnz; k++) {
        A.row_ptr[coo.rows[k] + 1]++;
    }

    // Step 2: Running total (prefix sum) gives row_ptr
    for (int i = 0; i < A.M; i++) {
        A.row_ptr[i + 1] += A.row_ptr[i];
    }

    // Step 3: Place each entry at its row's next free slot
    std::vector<int> next(A.row_ptr.begin(), A.row_ptr.end() - 1);
    A.col_idx.resize(A.nnz);
    A.val.resize(A.nnz);

    for (int k = 0; k < A.nnz; k++) {
        int d = next[coo.rows[k]]++;
        A.col_idx[d] = coo.cols[k];
        A.val[d] = coo.vals[k];
    }

    return A;
}

#endif
