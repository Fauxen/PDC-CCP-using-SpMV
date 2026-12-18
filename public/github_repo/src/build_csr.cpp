#include "mm_reader.h"
#include "coo_to_csr.h"
#include "csr_io.h"

int main() {
    COO c1 = readMM_COO("abb313/abb313.mtx");
    CSR m1 = cooToCSR(c1);
    saveCSR(m1, "abb313.bin");

    COO c2 = readMM_COO("arc130/arc130.mtx");
    CSR m2 = cooToCSR(c2);
    saveCSR(m2, "arc130.bin");

    return 0;
}
