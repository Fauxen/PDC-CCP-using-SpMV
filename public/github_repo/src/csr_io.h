#ifndef CSR_IO_H
#define CSR_IO_H

#include <cstdio>
#include <cstdlib>
#include "csr_types.h"

inline void saveCSR(const CSR& A, const char* bin_path) {
    FILE* f = fopen(bin_path, "wb");
    if (!f) {
        fprintf(stderr, "Error: cannot write %s\n", bin_path);
        exit(1);
    }
    if (fwrite(&A.M, sizeof(int), 1, f) != 1 ||
        fwrite(&A.N, sizeof(int), 1, f) != 1 ||
        fwrite(&A.nnz, sizeof(int), 1, f) != 1 ||
        fwrite(A.row_ptr.data(), sizeof(int), A.M + 1, f) != (size_t)(A.M + 1) ||
        fwrite(A.col_idx.data(), sizeof(int), A.nnz, f) != (size_t)A.nnz ||
        fwrite(A.val.data(), sizeof(float), A.nnz, f) != (size_t)A.nnz) {
        fprintf(stderr, "Error: failed writing %s\n", bin_path);
        fclose(f);
        exit(1);
    }
    fclose(f);
    printf("Saved %s (M=%d, N=%d, NNZ=%d)\n", bin_path, A.M, A.N, A.nnz);
}

inline CSR loadCSR(const char* bin_path) {
    FILE* f = fopen(bin_path, "rb");
    if (!f) {
        fprintf(stderr, "Error: cannot open %s\n", bin_path);
        exit(1);
    }
    CSR A;
    if (fread(&A.M, sizeof(int), 1, f) != 1 ||
        fread(&A.N, sizeof(int), 1, f) != 1 ||
        fread(&A.nnz, sizeof(int), 1, f) != 1) {
        fprintf(stderr, "Error: failed reading header from %s\n", bin_path);
        fclose(f);
        exit(1);
    }
    A.row_ptr.resize(A.M + 1);
    A.col_idx.resize(A.nnz);
    A.val.resize(A.nnz);
    if (fread(A.row_ptr.data(), sizeof(int), A.M + 1, f) != (size_t)(A.M + 1) ||
        fread(A.col_idx.data(), sizeof(int), A.nnz, f) != (size_t)A.nnz ||
        fread(A.val.data(), sizeof(float), A.nnz, f) != (size_t)A.nnz) {
        fprintf(stderr, "Error: failed reading CSR arrays from %s\n", bin_path);
        fclose(f);
        exit(1);
    }
    fclose(f);
    return A;
}

#endif
