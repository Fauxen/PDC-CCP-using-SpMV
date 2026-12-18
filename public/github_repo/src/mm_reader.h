#ifndef MM_READER_H
#define MM_READER_H

#include <cstdio>
#include <cstdlib>
#include <cstring>
#include "csr_types.h"

inline COO readMM_COO(const char* path) {
    FILE* f = fopen(path, "r");
    if (!f) {
        fprintf(stderr, "Error: cannot open %s\n", path);
        exit(1);
    }

    char line[1024];
    if (!fgets(line, sizeof(line), f)) {
        fprintf(stderr, "Error: empty file %s\n", path);
        fclose(f);
        exit(1);
    }

    bool is_pattern = (strstr(line, "pattern") != NULL);
    bool is_symmetric = (strstr(line, "symmetric") != NULL);

    // Skip comment lines starting with '%'
    do {
        if (!fgets(line, sizeof(line), f)) {
            fprintf(stderr, "Error: invalid header in %s\n", path);
            fclose(f);
            exit(1);
        }
    } while (line[0] == '%');

    int M = 0, N = 0, nz = 0;
    if (sscanf(line, "%d %d %d", &M, &N, &nz) != 3) {
        fprintf(stderr, "Error: failed reading dimensions in %s\n", path);
        fclose(f);
        exit(1);
    }

    COO coo;
    coo.M = M;
    coo.N = N;
    coo.rows.reserve(is_symmetric ? nz * 2 : nz);
    coo.cols.reserve(is_symmetric ? nz * 2 : nz);
    coo.vals.reserve(is_symmetric ? nz * 2 : nz);

    for (int k = 0; k < nz; k++) {
        int i = 0, j = 0;
        float x = 1.0f;
        if (fscanf(f, "%d %d", &i, &j) != 2) {
            fprintf(stderr, "Error: failed reading indices in %s\n", path);
            fclose(f);
            exit(1);
        }
        if (!is_pattern) {
            if (fscanf(f, "%f", &x) != 1) {
                fprintf(stderr, "Error: failed reading value in %s\n", path);
                fclose(f);
                exit(1);
            }
        }

        // Convert 1-based Matrix Market indices to 0-based C++ indices
        i--;
        j--;

        coo.rows.push_back(i);
        coo.cols.push_back(j);
        coo.vals.push_back(x);

        // Mirror off-diagonal entries for symmetric matrices
        if (is_symmetric && i != j) {
            coo.rows.push_back(j);
            coo.cols.push_back(i);
            coo.vals.push_back(x);
        }
    }

    fclose(f);
    return coo;
}

#endif
