import { PROJECT_META } from '../data/reportData';

export interface RepoFileEntry {
  path: string;
  category: 'root' | 'src' | 'report' | 'notebooks' | 'data';
  kind: 'generated' | 'text-asset' | 'binary-asset';
  assetUrl?: string;
  language?: string;
  description: string;
}

export function generateGithubReadme(): string {
  return `# GPU-Accelerated Sparse Matrix–Vector Multiplication (SpMV) in CUDA

**Course:** ${PROJECT_META.course} — ${PROJECT_META.assignment}  
**Institution:** ${PROJECT_META.university} (${PROJECT_META.department})  
**Group:** ${PROJECT_META.group} (\`${PROJECT_META.members.join('`, `')}\`)  
**Repository:** ${PROJECT_META.githubUrl}

---

## Overview

This repository implements, optimizes, profiles, and verifies **CSR-only Sparse Matrix–Vector Multiplication** ($y = A \\cdot x$) in C++ and CUDA on an **NVIDIA Tesla T4** GPU (40 SMs, Turing \`sm_75\`, 15 GB GDDR6, 300 GB/s peak memory bandwidth). All GPU kernels operate strictly on the standard Compressed Sparse Row arrays (\`row_ptr\`, \`col_idx\`, \`val\`) without converting the matrix to ELL, COO, BSR, or HYB formats.

### Datasets (SuiteSparse Matrix Collection)

| Matrix | Classification | Dimensions ($M \\times N$) | NNZ | Mean Row Len | Max Row Len | Skew Ratio | CSR Footprint |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **\`HB/abb313\`** | Regular (\`pattern general\`) | 313 × 176 | 1,557 | 4.97 | 6 | 1.21 | 13.39 KB |
| **\`HB/arc130\`** | Irregular (\`real general\`) | 130 × 130 | 1,282 | 9.86 | 124 | 12.57 | 10.53 KB |

---

## Implementations

1. **CPU Baseline (\`src/spmv_cpu.cpp\`):** Sequential CSR SpMV timed with \`std::chrono\`, serving as the accuracy ground truth ($x[i] = \\sin(i)$).
2. **Naive GPU (\`src/spmv_naive_kernel.cuh\`):** 1 thread per row (\`block=256\`). Suffers from warp divergence on skewed rows and SM under-utilization.
3. **Opt 1 (\`spmv_csr_ldg_kernel\`):** \`__restrict__\` + \`__ldg()\` read-only cache loads with SM-aware block sizing.
4. **Opt 2 (\`spmv_csr_vector_kernel\`):** Cooperative sub-warp per row (\`TPR\` chosen from mean row length) with \`__shfl_down_sync\` register-only warp shuffle reductions.
5. **Opt 3 (\`spmv_csr_fused_kernel\`):** Single-launch fused adaptive row binning (short rows $\\le 32$ vs. long rows $> 32$) with descending length sorting and block-uniform dispatch, leaving original CSR arrays untouched.

---

## Summary Results (NVIDIA Tesla T4, \`-O2 -arch=sm_75\`)

Each GPU kernel is timed over **100 launches after 5 warm-up runs** via \`cudaEvent\` (excluding H2D/D2H transfers), verified row-by-row against CPU ($|y_{\\text{gpu}}[i] - y_{\\text{ref}}[i]| \\le 10^{-5} + 10^{-5}|y_{\\text{ref}}[i]|$), profiled with **Nsight Systems**, and checked with **Compute Sanitizer** (\`0 errors\`).

| Matrix | Implementation | \`cudaEvent\` Avg (µs) | Pure GPU (\`nsys\`, µs) | Effective BW (GB/s) | GPU Speedup vs. Naive | Accuracy |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- |
| **\`abb313\`** | CPU Baseline (CSR) | 2.705 | — | 7.8341 | — | Reference |
| **\`abb313\`** | Naive GPU | 4.066 | 3.443 | 5.2117 | 1.00× | PASS (\`0.000e+00\`) |
| **\`abb313\`** | Opt 1 (\`__ldg\` + SM block) | 4.210 | 3.245 | 5.0338 | 0.97× (1.06× \`nsys\`) | PASS (\`0.000e+00\`) |
| **\`abb313\`** | **Opt 2 (Vector CSR, TPR=8)** | **3.215** | **2.509** | **6.5909** | **1.26× (1.37× \`nsys\`)** | **PASS (\`4.768e-07\`)** |
| **\`abb313\`** | Opt 3 (Fused Binning) | 3.932 | 2.802 | 5.3894 | 1.03× (1.23× \`nsys\`) | PASS (\`4.768e-07\`) |
| **\`arc130\`** | CPU Baseline (CSR) | 2.215 | — | 7.4172 | — | Reference |
| **\`arc130\`** | Naive GPU | 9.268 | 8.551 | 1.7726 | 1.00× | PASS (\`1.953e-02\`) |
| **\`arc130\`** | Opt 1 (\`__ldg\` + SM block) | 9.462 | 8.815 | 1.7363 | 0.98× (0.97× \`nsys\`) | PASS (\`1.953e-02\`) |
| **\`arc130\`** | Opt 2 (Vector CSR, TPR=16) | 6.206 | 5.422 | 2.6469 | 1.49× (1.58× \`nsys\`) | PASS (\`1.172e-02\`) |
| **\`arc130\`** | **Opt 3 (Fused Binning)** | **5.161** | **4.288** | **3.1831** | **1.80× (1.99× \`nsys\`)** | **PASS (\`1.758e-02\`)** |

---

## Repository Structure

\`\`\`text
PDC-CCP-using-SpMV/
├── Makefile                        # Build & benchmark targets (CPU + CUDA sm_75)
├── README.md                       # Project documentation and benchmark summary
├── .gitignore                      # Ignores compiled binaries, .bin caches, and profiling artifacts
├── data/
│   ├── abb313.tar.gz               # SuiteSparse HB/abb313 Matrix Market archive
│   └── arc130.tar.gz               # SuiteSparse HB/arc130 Matrix Market archive
├── notebooks/
│   └── PDC_CCP_Group3_Full.ipynb   # Complete Google Colab execution & profiling notebook
├── report/
│   ├── main.tex                    # Single-column Overleaf LaTeX report (6-8 pages)
│   └── umt_logo.png                # Official UMT seal for Overleaf compilation
└── src/
    ├── csr_types.h                 # COO and CSR struct definitions
    ├── mm_reader.h                 # Matrix Market (.mtx) reader (pattern & symmetric support)
    ├── coo_to_csr.h                # O(M + NNZ) COO-to-CSR histogram & prefix-sum converter
    ├── csr_io.h                    # Binary CSR serialization (saveCSR / loadCSR)
    ├── build_csr.cpp               # Converts abb313.mtx & arc130.mtx to binary CSR
    ├── row_stats.cpp               # Computes row-length distribution & skew statistics
    ├── spmv_common.h               # Deterministic x[i]=sin(i), CPU SpMV, accuracy & metrics
    ├── spmv_cpu.cpp                # Sequential CPU baseline runner
    ├── spmv_naive_kernel.cuh       # Naive 1-thread-per-row CUDA kernel
    ├── gpu_bench.cuh               # DeviceCSR wrapper & cudaEvent benchmarking harness
    ├── spmv_gpu_naive.cu           # Standalone Naive GPU benchmark runner
    └── spmv_gpu_optimized.cu       # Full benchmark runner (Naive + Opt 1, Opt 2, Opt 3)
\`\`\`

---

## Quick Start (Linux / Google Colab with CUDA)

\`\`\`bash
# 1. Extract the SuiteSparse matrices and build binary CSR files
make data
make build_csr && ./build_csr

# 2. Inspect row-length statistics
make row_stats && ./row_stats

# 3. Run CPU baseline and all CUDA CSR kernels (Tesla T4 / sm_75)
make run

# 4. Profile with Nsight Systems and verify memory safety
nsys profile --stats=true ./spmv_gpu_optimized
compute-sanitizer ./spmv_gpu_optimized
\`\`\`

## Overleaf Report Compilation

Upload \`report/main.tex\` and \`report/umt_logo.png\` into a new Overleaf project and compile with **pdfLaTeX**. All figures are rendered natively via \`pgfplots\` and \`tikz\` without external image dependencies beyond \`umt_logo.png\`.
`;
}

export function generateMakefile(): string {
  return `# Makefile for PDC CCP Group 3 — CSR-Only SpMV in CUDA
# Repository: ${PROJECT_META.githubUrl}

CXX      := g++
NVCC     := nvcc
CXXFLAGS := -O2 -std=c++17 -Isrc
NVCCFLAGS:= -O2 -arch=sm_75 -Isrc

.PHONY: all cpu gpu data run sanitize clean

all: cpu gpu

cpu: build_csr row_stats spmv_cpu

gpu: spmv_gpu_naive spmv_gpu_optimized

data:
\ttar -xzf data/abb313.tar.gz
\ttar -xzf data/arc130.tar.gz

build_csr: src/build_csr.cpp src/csr_types.h src/mm_reader.h src/coo_to_csr.h src/csr_io.h
\t$(CXX) $(CXXFLAGS) src/build_csr.cpp -o build_csr

row_stats: src/row_stats.cpp src/csr_types.h src/csr_io.h
\t$(CXX) $(CXXFLAGS) src/row_stats.cpp -o row_stats

spmv_cpu: src/spmv_cpu.cpp src/csr_types.h src/csr_io.h src/spmv_common.h
\t$(CXX) $(CXXFLAGS) src/spmv_cpu.cpp -o spmv_cpu

spmv_gpu_naive: src/spmv_gpu_naive.cu src/spmv_naive_kernel.cuh src/gpu_bench.cuh src/csr_io.h src/spmv_common.h
\t$(NVCC) $(NVCCFLAGS) src/spmv_gpu_naive.cu -o spmv_gpu_naive

spmv_gpu_optimized: src/spmv_gpu_optimized.cu src/spmv_naive_kernel.cuh src/gpu_bench.cuh src/csr_io.h src/spmv_common.h
\t$(NVCC) $(NVCCFLAGS) src/spmv_gpu_optimized.cu -o spmv_gpu_optimized

run: all data
\t./build_csr
\t./row_stats
\t./spmv_cpu
\t./spmv_gpu_optimized

sanitize: spmv_gpu_optimized
\tcompute-sanitizer ./spmv_gpu_optimized

clean:
\trm -f build_csr row_stats spmv_cpu spmv_gpu_naive spmv_gpu_optimized
\trm -f abb313.bin arc130.bin report1.nsys-rep report1.sqlite
\trm -rf abb313 arc130
`;
}

export function generateGitignore(): string {
  return `# Compiled CPU & CUDA executables
build_csr
row_stats
spmv_cpu
spmv_gpu_naive
spmv_gpu_optimized
*.o
*.out

# Generated binary CSR caches and extracted matrix folders
*.bin
abb313/
arc130/

# Nsight Systems & Compute profiling outputs
*.nsys-rep
*.sqlite
*.qdrep
*.ncu-rep

# LaTeX build artifacts
report/*.aux
report/*.log
report/*.out
report/*.toc
report/*.fls
report/*.fdb_latexmk
report/*.synctex.gz

# Editor & OS files
.DS_Store
Thumbs.db
.ipynb_checkpoints/
`;
}

export const GITHUB_REPO_MANIFEST: RepoFileEntry[] = [
  {
    path: 'README.md',
    category: 'root',
    kind: 'generated',
    language: 'markdown',
    description: 'Project overview, benchmark summary, and quick-start guide',
  },
  {
    path: 'Makefile',
    category: 'root',
    kind: 'generated',
    language: 'makefile',
    description: 'Reproducible CPU (g++ -O2) and CUDA (nvcc -O2 -arch=sm_75) build targets',
  },
  {
    path: '.gitignore',
    category: 'root',
    kind: 'generated',
    language: 'text',
    description: 'Excludes compiled binaries, CSR caches, profiling outputs, and LaTeX aux files',
  },
  {
    path: 'report/main.tex',
    category: 'report',
    kind: 'generated',
    language: 'latex',
    description: 'Single-column 6–8 page Overleaf academic report with pgfplots & TikZ figures',
  },
  {
    path: 'report/umt_logo.png',
    category: 'report',
    kind: 'binary-asset',
    assetUrl: '/github_repo/report/umt_logo.png',
    description: 'Official University of Management and Technology (UMT) seal for Overleaf',
  },
  {
    path: 'notebooks/PDC_CCP_Group3_Full.ipynb',
    category: 'notebooks',
    kind: 'text-asset',
    assetUrl: '/github_repo/notebooks/PDC_CCP_Group3_Full.ipynb',
    language: 'json',
    description: 'Complete 46-cell Google Colab notebook with all outputs & profiler logs',
  },
  {
    path: 'src/csr_types.h',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/csr_types.h',
    language: 'cpp',
    description: 'COO and CSR struct definitions',
  },
  {
    path: 'src/mm_reader.h',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/mm_reader.h',
    language: 'cpp',
    description: 'Matrix Market (.mtx) coordinate parser (pattern & symmetric support)',
  },
  {
    path: 'src/coo_to_csr.h',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/coo_to_csr.h',
    language: 'cpp',
    description: 'O(M + NNZ) COO-to-CSR histogram and prefix-sum converter',
  },
  {
    path: 'src/csr_io.h',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/csr_io.h',
    language: 'cpp',
    description: 'Binary CSR serialization (saveCSR / loadCSR)',
  },
  {
    path: 'src/build_csr.cpp',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/build_csr.cpp',
    language: 'cpp',
    description: 'Driver to convert abb313.mtx and arc130.mtx into binary CSR caches',
  },
  {
    path: 'src/row_stats.cpp',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/row_stats.cpp',
    language: 'cpp',
    description: 'Row-length statistics, standard deviation, and skew ratio analyzer',
  },
  {
    path: 'src/spmv_common.h',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/spmv_common.h',
    language: 'cpp',
    description: 'Deterministic x[i]=sin(i), CPU SpMV, accuracy check, and metric printer',
  },
  {
    path: 'src/spmv_cpu.cpp',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/spmv_cpu.cpp',
    language: 'cpp',
    description: 'Sequential CPU CSR baseline runner',
  },
  {
    path: 'src/spmv_naive_kernel.cuh',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/spmv_naive_kernel.cuh',
    language: 'cuda',
    description: 'Naive 1-thread-per-row CUDA CSR kernel',
  },
  {
    path: 'src/gpu_bench.cuh',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/gpu_bench.cuh',
    language: 'cuda',
    description: 'DeviceCSR memory helper and cudaEvent warm-up/timed benchmark wrapper',
  },
  {
    path: 'src/spmv_gpu_naive.cu',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/spmv_gpu_naive.cu',
    language: 'cuda',
    description: 'Standalone Naive GPU benchmark runner',
  },
  {
    path: 'src/spmv_gpu_optimized.cu',
    category: 'src',
    kind: 'text-asset',
    assetUrl: '/github_repo/src/spmv_gpu_optimized.cu',
    language: 'cuda',
    description: 'All CSR GPU kernels (Naive, Opt 1 __ldg, Opt 2 Vector, Opt 3 Fused Binning)',
  },
  {
    path: 'data/abb313.tar.gz',
    category: 'data',
    kind: 'binary-asset',
    assetUrl: '/github_repo/data/abb313.tar.gz',
    description: 'SuiteSparse HB/abb313 Matrix Market archive (3.7 KB)',
  },
  {
    path: 'data/arc130.tar.gz',
    category: 'data',
    kind: 'binary-asset',
    assetUrl: '/github_repo/data/arc130.tar.gz',
    description: 'SuiteSparse HB/arc130 Matrix Market archive (13.3 KB)',
  },
];
