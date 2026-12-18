#ifndef CSR_TYPES_H
#define CSR_TYPES_H

#include <vector>

struct COO {
    int M;
    int N;
    std::vector<int> rows;
    std::vector<int> cols;
    std::vector<float> vals;
};

struct CSR {
    int M;
    int N;
    int nnz;
    std::vector<int> row_ptr;
    std::vector<int> col_idx;
    std::vector<float> val;
};

#endif
