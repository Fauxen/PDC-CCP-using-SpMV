import { PROJECT_META } from '../data/reportData';

/**
 * Generates a complete, single-column, ready-to-compile Overleaf LaTeX report
 * (6-8 pages on A4 paper) using standard TeX Live / Overleaf packages plus
 * native pgfplots/tikz vector diagrams and the official UMT logo (umt_logo.png).
 */
export function generateLatexReport(): string {
  return String.raw`\documentclass[11pt,a4paper]{article}

% -------------------------------------------------------------------------
% Page geometry, typography, and institutional styling (single-column)
% -------------------------------------------------------------------------
\usepackage[a4paper, top=1in, bottom=1in, left=1in, right=1in]{geometry}
\usepackage[T1]{fontenc}
\usepackage[utf8]{inputenc}
\usepackage{lmodern}
\usepackage{microtype}
\usepackage{setspace}
\setstretch{1.14}
\setlength{\parskip}{0.55em}
\setlength{\parindent}{0pt}

\usepackage{amsmath, amssymb}
\usepackage{booktabs}
\usepackage{array}
\usepackage{graphicx}
\usepackage{float}
\usepackage{caption}
\usepackage{subcaption}
\usepackage{xcolor}
\usepackage{listings}
\usepackage{fancyhdr}
\usepackage{titlesec}
\usepackage{enumitem}
\usepackage{tikz}
\usepackage{pgfplots}
\pgfplotsset{compat=1.18}
\usetikzlibrary{arrows.meta, positioning, shapes.geometric}

% Institutional Navy Palette (matched to UMT official seal)
\definecolor{umtnavy}{HTML}{1B3B7B}
\definecolor{slateink}{HTML}{1E293B}
\definecolor{mutedgray}{HTML}{526074}
\definecolor{codebg}{HTML}{F8FAFC}
\definecolor{codeborder}{HTML}{CBD5E1}
\definecolor{accentteal}{HTML}{0F766E}
\definecolor{accentamber}{HTML}{B45309}

\usepackage[
  colorlinks=true,
  linkcolor=umtnavy,
  citecolor=umtnavy,
  urlcolor=umtnavy,
  pdftitle={GPU-Accelerated Sparse Matrix-Vector Multiplication in CUDA (CSR Format)},
  pdfauthor={Group 3 - UMT}
]{hyperref}

% Clean section typography
\titleformat{\section}
  {\large\bfseries\color{umtnavy}}
  {\thesection.}{0.55em}{}
  [\vspace{2pt}{\color{codeborder}\titlerule[0.6pt]}]
\titlespacing*{\section}{0pt}{1.35em}{0.6em}

\titleformat{\subsection}
  {\normalsize\bfseries\color{slateink}}
  {\thesubsection}{0.5em}{}
\titlespacing*{\subsection}{0pt}{1.0em}{0.35em}

\captionsetup{
  font={small},
  labelfont={bf, color=umtnavy},
  margin=0.4cm
}

% Running header and footer (single-column institutional report)
\pagestyle{fancy}
\fancyhf{}
\fancyhead[L]{\footnotesize\color{mutedgray}CC-425 Parallel \& Distributed Computing (CCP)}
\fancyhead[R]{\footnotesize\color{mutedgray}CSR-Only SpMV in CUDA --- Group 3}
\fancyfoot[C]{\footnotesize\color{mutedgray}\thepage}
\renewcommand{\headrulewidth}{0.4pt}
\renewcommand{\headrule}{\hbox to\headwidth{\color{codeborder}\leaders\hrule height \headrulewidth\hfill}}

% Clean CUDA/C++ code listing style
\lstdefinestyle{cudastyle}{
  language=C++,
  backgroundcolor=\color{codebg},
  frame=single,
  rulecolor=\color{codeborder},
  basicstyle=\ttfamily\footnotesize\color{slateink},
  keywordstyle=\bfseries\color{umtnavy},
  commentstyle=\itshape\color{mutedgray},
  stringstyle=\color{accentteal},
  numbers=left,
  numberstyle=\tiny\color{mutedgray},
  numbersep=8pt,
  breaklines=true,
  showstringspaces=false,
  tabsize=4,
  aboveskip=0.8em,
  belowskip=0.8em,
  morekeywords={__global__, __device__, __restrict__, __ldg, __shfl_down_sync, cudaEvent_t}
}
\lstset{style=cudastyle}

\begin{document}

% -------------------------------------------------------------------------
% Institutional Single-Column Title Header
% -------------------------------------------------------------------------
\thispagestyle{empty}
\begin{center}
  \includegraphics[width=2.5cm]{umt_logo.png}\\[0.55em]
  {\small\bfseries\color{umtnavy}\MakeUppercase{${PROJECT_META.university}}}\\[0.2em]
  {\small\color{mutedgray}${PROJECT_META.department}}\\[0.9em]
  {\color{umtnavy}\rule{\textwidth}{1.2pt}}\\[0.9em]
  {\LARGE\bfseries\color{slateink} GPU-Accelerated Sparse Matrix--Vector Multiplication in CUDA Using CSR-Only Optimizations}\\[0.5em]
  {\normalsize\color{mutedgray} ${PROJECT_META.course} --- ${PROJECT_META.assignment}}\\[0.9em]
  {\color{codeborder}\rule{\textwidth}{0.6pt}}\\[0.75em]
\end{center}

\begin{table}[H]
\centering
\renewcommand{\arraystretch}{1.22}
\begin{tabular}{@{}p{0.27\textwidth} p{0.68\textwidth}@{}}
\textbf{Project Group} & Group 3 (Members: \texttt{F2023376385}, \texttt{F2022376003}) \\
\textbf{Hardware Platform} & Google Colab --- NVIDIA Tesla T4 GPU (40 SMs, 15\,GB GDDR6, 300\,GB/s peak) \\
\textbf{Datasets Evaluated} & SuiteSparse \texttt{HB/abb313} (Regular) and \texttt{HB/arc130} (Irregular) \\
\textbf{Source Repository} & \url{${PROJECT_META.githubUrl}} \\
\end{tabular}
\end{table}

\vspace{0.3em}
\noindent\fcolorbox{codeborder}{codebg}{%
  \parbox{\dimexpr\textwidth-2\fboxsep-2\fboxrule\relax}{%
    \textbf{\color{umtnavy}Abstract}\\[0.3em]
    Sparse Matrix--Vector Multiplication (SpMV, $y = A x$) is a foundational kernel in scientific computing and graph analytics whose performance is governed primarily by memory bandwidth and row-length irregularity rather than arithmetic throughput. Under the strict Complex Computing Problem (CCP) constraint of retaining the Compressed Sparse Row (CSR) format throughout, we implement and evaluate five SpMV variants across two SuiteSparse matrices on an NVIDIA Tesla T4 GPU: a sequential C++ CPU baseline, a naive one-thread-per-row CUDA kernel, a read-only cache (\texttt{\_\_ldg}) and SM-aware block-sized kernel (Opt~1), a sub-warp vector CSR kernel using warp-shuffle reductions (Opt~2), and a single-launch fused adaptive row-binning and sorting kernel (Opt~3). On the uniform \texttt{abb313} matrix ($313 \times 176$, skew ratio $1.21$), Opt~2 achieves the fastest GPU execution at $3.215\,\mu\text{s}$ ($1.26\times$ faster than Naive via \texttt{cudaEvent}; $2.509\,\mu\text{s}$ pure GPU time in Nsight Systems). On the heavily skewed \texttt{arc130} matrix ($130 \times 130$, max row length $124$, skew ratio $12.57$), Opt~3 reduces kernel time from $9.268\,\mu\text{s}$ to $5.161\,\mu\text{s}$ ($1.80\times$ via \texttt{cudaEvent}; $4.288\,\mu\text{s}$ or $1.99\times$ pure GPU speedup in Nsight Systems). All kernels pass row-wise numerical verification against the CPU reference and complete with zero errors under NVIDIA Compute Sanitizer. We further explain why microsecond-scale matrices remain CPU-cache bound and quantify how kernel launch latency and SM occupancy shape GPU efficiency.
  }%
}

\vspace{0.5em}

% =========================================================================
% SECTION 1: INTRODUCTION & CSR STORAGE FORMAT
% =========================================================================
\section{Introduction and CSR Storage Format}

Sparse Matrix--Vector Multiplication (SpMV) computes the linear product
\begin{equation}
  y_i = \sum_{j=0}^{N-1} A_{i,j}\, x_j, \qquad i \in \{0, 1, \dots, M-1\},
\end{equation}
where $A \in \mathbb{R}^{M \times N}$ is a sparse matrix with $\text{NNZ} \ll M \cdot N$ non-zero entries, $x \in \mathbb{R}^N$ is a dense input vector, and $y \in \mathbb{R}^M$ is the dense output vector. SpMV sits inside the inner loop of iterative linear solvers (Conjugate Gradient, GMRES), eigenvalue routines, finite-element simulations, and graph ranking algorithms. Because $A$ is multiplied repeatedly against updated vectors, small improvements in SpMV memory efficiency translate directly into end-to-end runtime reductions.

\subsection{Why SpMV Is Memory-Bound}
Each non-zero entry $A_{i,j}$ performs exactly two floating-point operations: one multiplication ($A_{i,j} \cdot x_j$) and one addition into the row accumulator. In 32-bit single precision using CSR storage, processing that single non-zero requires loading \texttt{val[k]} (4~bytes), \texttt{col\_idx[k]} (4~bytes), and the indirectly indexed vector element \texttt{x[col\_idx[k]]} (4~bytes, assuming cold loads), plus amortized loads of \texttt{row\_ptr} and writes to \texttt{y}. The resulting operational intensity is bounded by
\begin{equation}
  I_{\text{SpMV}} \approx \frac{2\;\text{FLOPs}}{12\;\text{bytes}} \approx 0.167\;\text{FLOP/byte}.
\end{equation}
By contrast, the NVIDIA Tesla T4 delivers approximately $8.1\;\text{TFLOP/s}$ of FP32 compute against $300\;\text{GB/s}$ of GDDR6 memory bandwidth, giving a hardware roofline ridge point of $\approx 27\;\text{FLOP/byte}$. Because $0.167 \ll 27$, SpMV is deeply memory-bound: performance is constrained by memory coalescing, cache reuse of $x$, warp load balance, and kernel launch overhead rather than arithmetic throughput~\cite{bell2009}.

\subsection{Compressed Sparse Row (CSR) Representation and Format Trade-Offs}
Following the mandatory CCP constraint, every implementation in this project operates exclusively on CSR arrays without converting to ELLPACK (ELL), Coordinate (COO), Block Sparse Row (BSR), or Hybrid (HYB) formats. CSR stores a sparse matrix using three contiguous 1D arrays:
\begin{itemize}[leftmargin=1.5em, itemsep=2pt]
  \item \texttt{row\_ptr} of length $M + 1$ (\texttt{int}): \texttt{row\_ptr[i]} marks the starting index of row $i$ in \texttt{col\_idx} and \texttt{val}; the number of stored entries in row $i$ is \texttt{row\_ptr[i+1] - row\_ptr[i]}, with \texttt{row\_ptr[M] = NNZ}.
  \item \texttt{col\_idx} of length $\text{NNZ}$ (\texttt{int}): 0-based column indices for each non-zero entry, grouped contiguously by row.
  \item \texttt{val} of length $\text{NNZ}$ (\texttt{float}): corresponding numerical values aligned with \texttt{col\_idx}.
\end{itemize}
Total CSR memory footprint is $8\,\text{NNZ} + 4(M + 1)$ bytes. Compared with dense storage ($4MN$ bytes), CSR eliminates wasted zero storage; compared with COO ($12\,\text{NNZ}$ bytes), CSR removes redundant row indices and enables direct $O(1)$ lookup of any row's slice; and compared with ELLPACK ($8 M \cdot \max_i \text{nnz}_i$ bytes), CSR avoids severe zero-padding blowup on irregular matrices such as \texttt{arc130}, where padding every row to length $124$ would expand storage by more than $12\times$.

% =========================================================================
% SECTION 2: DATASET ANALYSIS
% =========================================================================
\section{Dataset Analysis: Regular vs.\ Irregular Matrices}

Both assigned benchmark matrices are sourced from the Harwell--Boeing subset of the SuiteSparse Matrix Collection~\cite{davis2011} in Matrix Market (\texttt{.mtx}) coordinate format:
\begin{enumerate}[leftmargin=1.5em, itemsep=3pt]
  \item \textbf{\texttt{HB/abb313} (Regular Matrix):} An unsymmetric, overdetermined rectangular sparsity pattern from a 1974 Sudan surveying least-squares problem. Its header specifies \texttt{coordinate pattern general}, meaning no numerical values are stored; our reader (\texttt{mm\_reader.h}) assigns \texttt{1.0f} to every entry and converts 1-based indices to 0-based C++ indices.
  \item \textbf{\texttt{HB/arc130} (Irregular Matrix):} An unsymmetric square matrix from a 1974 laser materials simulation. Its header specifies \texttt{coordinate real general}. Notably, \texttt{arc130.mtx} contains 245 explicit \texttt{0.0} entries (19.1\% of the 1,282 stored coordinates) and non-zero magnitudes spanning from $7.17 \times 10^{-31}$ up to $1.052 \times 10^5$. To preserve exact Matrix Market structural fidelity, all 1,282 stored entries are retained in CSR.
\end{enumerate}

\subsection{Preprocessing Pipeline and Binary CSR Caching}
Rather than re-parsing ASCII \texttt{.mtx} files during benchmarking, \texttt{build\_csr.cpp} reads each matrix into a temporary COO structure (\texttt{mm\_reader.h}, supporting both \texttt{pattern} and \texttt{symmetric} banners), converts COO to CSR in $O(M + \text{NNZ})$ time via a row-count histogram and prefix sum (\texttt{coo\_to\_csr.h}), and serializes \texttt{M}, \texttt{N}, \texttt{nnz}, \texttt{row\_ptr}, \texttt{col\_idx}, and \texttt{val} into compact binary files (\texttt{abb313.bin} and \texttt{arc130.bin} via \texttt{csr\_io.h}). Every subsequent CPU and GPU executable loads these identical binary files directly.

\subsection{Row-Length Statistics and Structural Justification}
Table~\ref{tab:dataset-stats} summarizes the structural metrics computed by \texttt{row\_stats.cpp} alongside percentile breakdowns from the \texttt{.mtx} archives.

\begin{table}[H]
\centering
\caption{Structural and row-length statistics for the two SuiteSparse matrices evaluated in CSR format.}
\label{tab:dataset-stats}
\small
\begin{tabular}{@{}lrr@{}}
\toprule
\textbf{Property} & \textbf{\texttt{HB/abb313} (Regular)} & \textbf{\texttt{HB/arc130} (Irregular)} \\
\midrule
Matrix Market Banner & \texttt{coordinate pattern general} & \texttt{coordinate real general} \\
Dimensions ($M \times N$) & $313 \times 176$ & $130 \times 130$ \\
Stored Non-Zeros ($\text{NNZ}$) & $1{,}557$ & $1{,}282$ (incl.\ $245$ explicit zeros) \\
Density ($\text{NNZ} / (MN)$) & $2.83\%$ & $7.59\%$ \\
CSR Storage Footprint & $13.39\;\text{KB}$ & $10.53\;\text{KB}$ \\
SpMV Memory Traffic (Eq.~\ref{eq:bytes}) & $21{,}192\;\text{B}$ ($20.70\;\text{KB}$) & $16{,}428\;\text{B}$ ($16.04\;\text{KB}$) \\
Empty Rows & $0$ & $0$ \\
Min / Median / Max Row Length & $1$ / $5$ / $6$ & $1$ / $5$ / $124$ \\
Mean Row Length & $4.97$ & $9.86$ \\
Row-Length Std.\ Dev.\ ($\sigma$) & $0.85$ & $14.81$ \\
Skew Ratio ($\max / \text{mean}$) & $\mathbf{1.21}$ & $\mathbf{12.57}$ \\
Long Rows ($> 32$ entries) & $0$ ($0.0\%$ of NNZ) & $9$ ($498$ NNZ; $38.8\%$ of total NNZ) \\
Maximum $|y_{\text{ref}}|$ & $4.543$ & $68{,}246.69$ \\
\bottomrule
\end{tabular}
\end{table}

Figure~\ref{fig:row-dist} illustrates why these two matrices form an ideal contrast for GPU parallelization. In \texttt{abb313}, 286 of 313 rows ($91.4\%$) contain either 5 or 6 entries, yielding a skew ratio of $1.21$: threads inside a 32-thread CUDA warp finish within 1--2 loop iterations of one another. In \texttt{arc130}, 105 of 130 rows ($80.8\%$) also contain only 5 entries, yet 9 outlier rows exceed 32 entries—specifically rows 19 ($124$), 1--4 ($58$ each), 0 and 5 ($37$ each), 10 ($35$), and 17 ($33$)—accounting for $38.8\%$ of all non-zeros in just $6.9\%$ of rows. Under naive one-thread-per-row mapping, Warp~0 (covering rows 0--31) stalls while a single thread iterates 124 times on row~19 while its neighbors sit idle after 5 iterations, creating severe intra-warp divergence.

\begin{figure}[H]
\centering
\begin{tikzpicture}
\begin{axis}[
  name=leftplot,
  width=0.47\textwidth,
  height=5.2cm,
  ybar,
  bar width=11pt,
  title={\small\bfseries (a) \texttt{abb313} (Regular, Skew = 1.21)},
  xlabel={\footnotesize Row Length (NNZ per Row)},
  ylabel={\footnotesize Number of Rows},
  ymin=0, ymax=260,
  xtick={1,2,3,4,5,6},
  grid=major,
  grid style={dashed, gray!25},
  tick label style={font=\footnotesize},
  nodes near coords,
  every node near coord/.append style={font=\tiny, color=slateink},
]
\addplot[fill=umtnavy!80, draw=umtnavy] coordinates {
  (1,5) (2,4) (3,12) (4,6) (5,232) (6,54)
};
\end{axis}

\begin{axis}[
  at={(leftplot.east)},
  anchor=west,
  xshift=1.3cm,
  width=0.47\textwidth,
  height=5.2cm,
  ybar,
  bar width=14pt,
  title={\small\bfseries (b) \texttt{arc130} (Irregular, Skew = 12.57)},
  xlabel={\footnotesize Row-Length Bucket (NNZ per Row)},
  ylabel={\footnotesize Number of Rows},
  ymin=0, ymax=125,
  symbolic x coords={1--5, 12--17, 22, 33--37, 58, 124},
  xtick=data,
  x tick label style={font=\scriptsize, rotate=20, anchor=east},
  grid=major,
  grid style={dashed, gray!25},
  tick label style={font=\footnotesize},
  nodes near coords,
  every node near coord/.append style={font=\tiny, color=slateink},
]
\addplot[fill=accentteal!80, draw=accentteal] coordinates {
  (1--5, 106) (12--17, 10) (22, 5)
};
\addplot[fill=accentamber!85, draw=accentamber] coordinates {
  (33--37, 4) (58, 4) (124, 1)
};
\legend{\scriptsize Short ($\le 32$), \scriptsize Long ($> 32$)}
\end{axis}
\end{tikzpicture}
\caption{Exact row-length distributions extracted from \texttt{abb313.mtx} and \texttt{arc130.mtx}. While \texttt{abb313} clusters tightly around 5--6 entries per row, \texttt{arc130} exhibits a heavy tail of 9 long rows ($>32$ entries, highlighted in amber) culminating in row~19 with 124 non-zeros.}
\label{fig:row-dist}
\end{figure}

% =========================================================================
% SECTION 3: EXPERIMENTAL SETUP & METHODOLOGY
% =========================================================================
\section{Experimental Setup and Evaluation Methodology}

All experiments were executed in a single reproducible Google Colab session (\texttt{PDC\_CCP\_Group3\_Full.ipynb}) equipped with an NVIDIA Tesla T4 GPU. Table~\ref{tab:setup} documents the exact environment and benchmarking protocol.

\begin{table}[H]
\centering
\caption{Hardware, software toolchain, and mandatory CCP benchmarking protocol.}
\label{tab:setup}
\small
\begin{tabular}{@{}p{0.31\textwidth} p{0.64\textwidth}@{}}
\toprule
\textbf{Specification} & \textbf{Configuration} \\
\midrule
Execution Platform & Google Colab (Linux x86\_64 host + CUDA runtime) \\
GPU Device & NVIDIA Tesla T4 (Turing \texttt{sm\_75}, 40 SMs, 15,360\,MiB GDDR6, 300\,GB/s peak) \\
Compilation Flags & CPU: \texttt{g++ -O2}; GPU: \texttt{nvcc -O2 -arch=sm\_75} \\
Profiling \& Safety Tools & NVIDIA Nsight Systems (\texttt{nsys profile --stats=true}); \texttt{compute-sanitizer} \\
Storage Constraint & Strict CSR-only (\texttt{row\_ptr}, \texttt{col\_idx}, \texttt{val} untouched across all kernels) \\
Deterministic Input Vector & $x[i] = \sin(i)$ in FP32 (\texttt{sinf((float)i)}), identical across CPU and GPU \\
Timing Protocol & 5 untimed warm-up runs + average of 100 timed kernel launches via \texttt{cudaEvent} (excludes H2D/D2H \texttt{cudaMemcpy}); CPU timed with \texttt{std::chrono} \\
Stale-Output Protection & Device output \texttt{d\_y} garbage-filled via \texttt{cudaMemset(d\_y, 0x7F, ...)} ($\approx 3.4 \times 10^{38}$) before each kernel benchmark \\
\bottomrule
\end{tabular}
\end{table}

\subsection{Accuracy Verification and Performance Metrics}
Every GPU kernel downloads its computed vector $y_{\text{gpu}}$ and verifies every row $i \in \{0,\dots,M-1\}$ against the sequential CPU reference $y_{\text{ref}}$ using the combined absolute--relative tolerance:
\begin{equation}
  \left|y_{\text{gpu}}[i] - y_{\text{ref}}[i]\right| \le 10^{-5} + 10^{-5}\cdot \left|y_{\text{ref}}[i]\right|.
  \label{eq:accuracy}
\end{equation}
Following the CCP evaluation specification in \texttt{spmv\_common.h}, effective arithmetic throughput, minimum SpMV memory traffic, effective bandwidth, and hardware utilization are computed as:
\begin{align}
  \text{Effective GFLOP/s} &= \frac{2 \times \text{NNZ}}{t_{\text{avg}}\,(\text{s}) \times 10^9}, \\
  \text{Total Bytes} &= 12 \times \text{NNZ} + 4(M + 1) + 4M, \label{eq:bytes} \\
  \text{Effective Bandwidth (GB/s)} &= \frac{\text{Total Bytes}}{t_{\text{avg}}\,(\text{s}) \times 10^9}, \\
  \text{\% of T4 Peak} &= \frac{\text{Effective Bandwidth}}{300.0} \times 100.
\end{align}

% =========================================================================
% SECTION 4: IMPLEMENTATION DETAILS
% =========================================================================
\section{Implementation Details}

All five implementations share the same binary CSR loader (\texttt{csr\_io.h}), metric calculator (\texttt{spmv\_common.h}), and GPU benchmark harness (\texttt{gpu\_bench.cuh}).

\subsection{CPU Baseline (Sequential CSR)}
The reference solver (\texttt{spmv\_cpu.cpp}) traverses each row $i \in [0, M)$ sequentially and accumulates \texttt{sum += A.val[k] * x[A.col\_idx[k]]} for $k \in [\texttt{row\_ptr[i]}, \texttt{row\_ptr[i+1]})$. Compiled with \texttt{g++ -O2}, this baseline establishes both the ground-truth vector $y_{\text{ref}}$ and the single-core CPU latency benchmark.

\subsection{Naive GPU Kernel (1 Thread per Row)}
The baseline CUDA kernel (\texttt{spmv\_naive\_kernel.cuh}) assigns one thread per matrix row using a fixed block size of 256 threads (\texttt{grid = ceil(M/256)}). While simple, it suffers from three well-known GPU bottlenecks: (i) severe warp divergence when adjacent rows have vastly different lengths (e.g., 5 vs.\ 124 on \texttt{arc130}), (ii) uncoalesced memory transactions across threads scanning different slices of \texttt{col\_idx} and \texttt{val}, and (iii) acute SM under-utilization on small matrices (only 2 blocks on \texttt{abb313} and 1 block on \texttt{arc130} across 40 T4 SMs).

\subsection{Opt 1: Read-Only Cache (\texttt{\_\_ldg}), \texttt{\_\_restrict\_\_}, and SM-Aware Block Sizing}
Opt~1 (\texttt{spmv\_csr\_ldg\_kernel}) keeps the one-thread-per-row mapping but annotates all input pointers with \texttt{\_\_restrict\_\_} (eliminating pointer-aliasing hazards for the compiler) and routes all read-only accesses to \texttt{row\_ptr}, \texttt{col\_idx}, \texttt{val}, and \texttt{x} through \texttt{\_\_ldg()} to leverage the GPU's read-only texture/L1 data cache path. In addition, the host helper \texttt{pickBlock()} selects the largest block size in $\{256, 128, 64, 32\}$ that yields at least $\text{numSMs} = 40$ blocks (falling back to 32 threads/block), increasing grid size from 2 to 10 blocks on \texttt{abb313} and from 1 to 5 blocks on \texttt{arc130}.

\subsection{Opt 2: Vector CSR (Sub-Warp per Row + Warp Shuffle Reduction)}
Opt~2 (\texttt{spmv\_csr\_vector\_kernel}) replaces one-thread-per-row with a cooperative sub-warp of $\text{TPR} \in \{1,2,4,8,16,32\}$ threads per row, chosen automatically as the smallest power of two $\ge \text{mean\_row\_len}$ ($\text{TPR}=8$ for \texttt{abb313}, $\text{TPR}=16$ for \texttt{arc130}). Threads within each sub-warp stride across a row's non-zeros with step \texttt{TPR}, yielding coalesced contiguous loads of \texttt{val} and \texttt{col\_idx}. Partial sums are reduced entirely in registers via \texttt{\_\_shfl\_down\_sync(0xffffffff, sum, off)} with zero shared-memory overhead or block barriers. Importantly, out-of-bounds lanes are guarded with a \texttt{valid} predicate rather than an early \texttt{return}, ensuring every lane participates safely in the full-mask shuffle.

\begin{lstlisting}[caption={Core sub-warp Vector CSR kernel (Opt~2) in \texttt{spmv\_gpu\_optimized.cu}.}]
__global__ void spmv_csr_vector_kernel(int M, int tpr, int log2tpr,
    const int* __restrict__ row_ptr, const int* __restrict__ col_idx,
    const float* __restrict__ val, const float* __restrict__ x, float* __restrict__ y) {
    int t   = blockIdx.x * blockDim.x + threadIdx.x;
    int row = t >> log2tpr;
    int sub = t & (tpr - 1);
    bool valid = (row < M);
    float sum = 0.0f;
    if (valid) {
        int s = __ldg(&row_ptr[row]), e = __ldg(&row_ptr[row + 1]);
        for (int k = s + sub; k < e; k += tpr)
            sum += __ldg(&val[k]) * __ldg(&x[__ldg(&col_idx[k])]);
    }
    for (int off = tpr >> 1; off > 0; off >>= 1)
        sum += __shfl_down_sync(0xffffffff, sum, off);
    if (valid && sub == 0) y[row] = sum;
}
\end{lstlisting}

\subsection{Opt 3: Fused Adaptive Binning and Row-Length Sorting (Single Launch)}
Even with Opt~2, a single global \texttt{TPR} must compromise between short rows and extreme outliers: on \texttt{arc130}, $\text{TPR}=16$ wastes half its threads on length-5 rows while still needing 8 iterations for row~19 (length 124). Opt~3 (\texttt{spmv\_csr\_fused\_kernel}) resolves this strictly within CSR by keeping \texttt{row\_ptr}, \texttt{col\_idx}, and \texttt{val} completely untouched and constructing two lightweight row-index indirection arrays on the host:
\begin{itemize}[leftmargin=1.5em, itemsep=2pt]
  \item \textbf{Long bin ($\text{len} > 32$):} Sorted in descending row-length order (longest-first scheduling so the heaviest rows enter the GPU immediately) and assigned a full 32-thread warp per row.
  \item \textbf{Short bin ($\text{len} \le 32$):} Sorted by descending length so rows sharing a warp have nearly identical lengths, and assigned an adaptive sub-warp size computed solely from the short-bin mean length ($\text{TPR}=8$ on \texttt{arc130}).
\end{itemize}
Both tiers execute inside a \textbf{single fused kernel launch}: blocks $[0, \texttt{longBlocks})$ execute the 32-thread warp path while blocks $[\texttt{longBlocks}, \texttt{grid})$ execute the short-row sub-warp path. Because the branch condition \texttt{blockIdx.x < longBlocks} is block-uniform, it introduces zero warp divergence, and every row writes its final sum back to its original index \texttt{y[row]}. Figure~\ref{fig:arch-diagram} contrasts the thread mapping strategies across Naive, Opt~2, and Opt~3.

\begin{figure}[H]
\centering
\begin{tikzpicture}[
  box/.style={draw=codeborder, rounded corners=3pt, fill=codebg, align=left, font=\footnotesize, inner sep=6pt},
  hdr/.style={font=\footnotesize\bfseries\color{umtnavy}},
  arr/.style={-{Stealth[length=5pt]}, thick, color=umtnavy!75}
]
  \node[box, minimum width=0.29\textwidth, minimum height=2.65cm] (naive) at (0,0) {
    \textbf{\color{umtnavy}Naive \& Opt 1}\\[3pt]
    1 thread $\rightarrow$ 1 full row\\
    \texttt{arc130}: Warp 0 holds\\
    rows 0--31 (len 5 \& 124).\\[3pt]
    {\color{accentamber}\scriptsize Result: 31 idle lanes while\\row 19 runs 124 steps.}
  };

  \node[box, minimum width=0.31\textwidth, minimum height=2.65cm, right=0.55cm of naive] (opt2) {
    \textbf{\color{umtnavy}Opt 2: Vector CSR}\\[3pt]
    Uniform sub-warp (\texttt{TPR})\\
    per row + \texttt{\_\_shfl\_down\_sync}.\\
    \texttt{abb313}: \texttt{TPR=8} (40 blocks)\\
    \texttt{arc130}: \texttt{TPR=16} (65 blocks)\\[2pt]
    {\color{accentteal}\scriptsize Coalesced loads, no shared mem.}
  };

  \node[box, minimum width=0.33\textwidth, minimum height=2.65cm, right=0.55cm of opt2] (opt3) {
    \textbf{\color{umtnavy}Opt 3: Fused Adaptive Binning}\\[3pt]
    Single launch, block-uniform split:\\
    \textbullet\ \texttt{blockIdx < longBlocks}: 32 lanes/row\\
    \quad (9 long rows on \texttt{arc130}, sorted)\\
    \textbullet\ \texttt{blockIdx >= longBlocks}: \texttt{TPR} lanes\\
    \quad (121 short rows, \texttt{TPR=8}, sorted)\\[1pt]
    {\color{accentteal}\scriptsize CSR untouched; writes \texttt{y[row]}.}
  };

  \draw[arr] (naive.east) -- (opt2.west);
  \draw[arr] (opt2.east) -- (opt3.west);
\end{tikzpicture}
\caption{Evolution of CSR thread-to-row mapping strategies from one thread per row (Naive/Opt~1) to cooperative sub-warps (Opt~2) and block-uniform fused adaptive binning (Opt~3).}
\label{fig:arch-diagram}
\end{figure}

% =========================================================================
% SECTION 5: RESULTS & PERFORMANCE ANALYSIS
% =========================================================================
\section{Results and Performance Analysis}

\subsection{Standalone Tesla T4 Benchmark Results (\texttt{cudaEvent})}
Table~\ref{tab:bench-main} presents the standalone benchmark results from \texttt{spmv\_gpu\_optimized} compiled with \texttt{nvcc -O2 -arch=sm\_75} (5 warm-up runs, 100 timed launches). Every GPU implementation passes all row-wise accuracy checks against the CPU reference.

\begin{table}[H]
\centering
\caption{End-to-end SpMV performance on NVIDIA Tesla T4 (100 timed launches via \texttt{cudaEvent}, excluding memory copies). GPU speedup is reported relative to the Naive GPU baseline.}
\label{tab:bench-main}
\footnotesize
\setlength{\tabcolsep}{4.5pt}
\begin{tabular}{@{}lrrrrrrr@{}}
\toprule
\textbf{Implementation} & \textbf{Avg ($\mu$s)} & \textbf{GFLOP/s} & \textbf{BW (GB/s)} & \textbf{\% T4} & \textbf{vs.\ CPU} & \textbf{vs.\ Naive} & \textbf{Max Abs Err} \\
\midrule
\multicolumn{8}{@{}l}{\textbf{\textit{Matrix 1: \texttt{HB/abb313} (Regular --- $313 \times 176$, NNZ $= 1{,}557$, Total Traffic $= 20.70$\,KB)}}} \\
CPU Baseline (CSR) & 2.705 & 1.1512 & 7.8341 & 2.611\% & $1.00\times$ & --- & Reference \\
Naive GPU (1 thr/row) & 4.066 & 0.7658 & 5.2117 & 1.737\% & $0.67\times$ & $1.00\times$ & $0.000\text{e+00}$ (PASS) \\
Opt 1 (\texttt{\_\_ldg} + SM block) & 4.210 & 0.7397 & 5.0338 & 1.678\% & $0.64\times$ & $0.97\times$ & $0.000\text{e+00}$ (PASS) \\
\textbf{Opt 2 (Vector CSR, TPR=8)} & \textbf{3.215} & \textbf{0.9685} & \textbf{6.5909} & \textbf{2.197\%} & \textbf{0.84$\times$} & \textbf{1.26$\times$} & \textbf{$4.768\text{e-07}$ (PASS)} \\
Opt 3 (Fused Binning) & 3.932 & 0.7919 & 5.3894 & 1.797\% & $0.69\times$ & $1.03\times$ & $4.768\text{e-07}$ (PASS) \\
\midrule
\multicolumn{8}{@{}l}{\textbf{\textit{Matrix 2: \texttt{HB/arc130} (Irregular --- $130 \times 130$, NNZ $= 1{,}282$, Total Traffic $= 16.04$\,KB)}}} \\
CPU Baseline (CSR) & 2.215 & 1.1576 & 7.4172 & 2.472\% & $1.00\times$ & --- & Reference \\
Naive GPU (1 thr/row) & 9.268 & 0.2767 & 1.7726 & 0.591\% & $0.24\times$ & $1.00\times$ & $1.953\text{e-02}$ (PASS) \\
Opt 1 (\texttt{\_\_ldg} + SM block) & 9.462 & 0.2710 & 1.7363 & 0.579\% & $0.23\times$ & $0.98\times$ & $1.953\text{e-02}$ (PASS) \\
Opt 2 (Vector CSR, TPR=16) & 6.206 & 0.4131 & 2.6469 & 0.882\% & $0.36\times$ & $1.49\times$ & $1.172\text{e-02}$ (PASS) \\
\textbf{Opt 3 (Fused Binning)} & \textbf{5.161} & \textbf{0.4968} & \textbf{3.1831} & \textbf{1.061\%} & \textbf{0.43$\times$} & \textbf{1.80$\times$} & \textbf{$1.758\text{e-02}$ (PASS)} \\
\bottomrule
\end{tabular}
\end{table}

\begin{figure}[H]
\centering
\begin{tikzpicture}
\begin{axis}[
  name=timeplot,
  width=0.48\textwidth,
  height=5.6cm,
  ybar,
  bar width=10pt,
  title={\small\bfseries (a) Average Kernel Time ($\mu$s, Lower Is Better)},
  ylabel={\footnotesize Time ($\mu$s)},
  ymin=0, ymax=11.2,
  symbolic x coords={CPU, Naive, Opt 1, Opt 2, Opt 3},
  xtick=data,
  tick label style={font=\footnotesize},
  grid=major,
  grid style={dashed, gray!25},
  legend style={at={(0.03,0.97)}, anchor=north west, font=\scriptsize, draw=codeborder},
  nodes near coords,
  every node near coord/.append style={font=\tiny, rotate=90, anchor=west},
]
\addplot[fill=umtnavy!82, draw=umtnavy] coordinates {
  (CPU,2.71) (Naive,4.07) (Opt 1,4.21) (Opt 2,3.22) (Opt 3,3.93)
};
\addplot[fill=accentamber!85, draw=accentamber] coordinates {
  (CPU,2.22) (Naive,9.27) (Opt 1,9.46) (Opt 2,6.21) (Opt 3,5.16)
};
\legend{\texttt{abb313}, \texttt{arc130}}
\end{axis}

\begin{axis}[
  at={(timeplot.east)},
  anchor=west,
  xshift=1.25cm,
  width=0.48\textwidth,
  height=5.6cm,
  ybar,
  bar width=10pt,
  title={\small\bfseries (b) Effective Bandwidth (GB/s, Higher Is Better)},
  ylabel={\footnotesize Bandwidth (GB/s)},
  ymin=0, ymax=9.5,
  symbolic x coords={CPU, Naive, Opt 1, Opt 2, Opt 3},
  xtick=data,
  tick label style={font=\footnotesize},
  grid=major,
  grid style={dashed, gray!25},
  legend style={at={(0.97,0.97)}, anchor=north east, font=\scriptsize, draw=codeborder},
  nodes near coords,
  every node near coord/.append style={font=\tiny, rotate=90, anchor=west},
]
\addplot[fill=umtnavy!82, draw=umtnavy] coordinates {
  (CPU,7.83) (Naive,5.21) (Opt 1,5.03) (Opt 2,6.59) (Opt 3,5.39)
};
\addplot[fill=accentteal!80, draw=accentteal] coordinates {
  (CPU,7.42) (Naive,1.77) (Opt 1,1.74) (Opt 2,2.65) (Opt 3,3.18)
};
\legend{\texttt{abb313}, \texttt{arc130}}
\end{axis}
\end{tikzpicture}
\caption{Comparison of standalone \texttt{cudaEvent} execution time and effective memory bandwidth across CPU and GPU CSR kernels on Tesla T4.}
\label{fig:perf-charts}
\end{figure}

\subsection{Nsight Systems Profiling and Compute Sanitizer Verification}
To isolate pure on-GPU kernel execution from host launch overhead, we profiled \texttt{spmv\_gpu\_optimized} with NVIDIA Nsight Systems (\texttt{report1.nsys-rep} / \texttt{report1.sqlite}, capturing 105 launches per kernel per matrix). Table~\ref{tab:nsys} reports both pure hardware kernel durations and top CUDA Runtime API costs.

\begin{table}[H]
\centering
\caption{Nsight Systems (\texttt{report1.sqlite}) per-matrix pure on-GPU kernel durations (105 instances each) alongside top CUDA API call overhead.}
\label{tab:nsys}
\footnotesize
\begin{tabular}{@{}llrrrrr@{}}
\toprule
\textbf{Matrix} & \textbf{Kernel} & \textbf{Launch Grid / Block} & \textbf{Avg ($\mu$s)} & \textbf{Min ($\mu$s)} & \textbf{Max ($\mu$s)} & \textbf{GPU Speedup} \\
\midrule
\texttt{abb313} & Naive (\texttt{spmv\_csr\_naive}) & \texttt{grid=2, block=256} & 3.443 & 3.360 & 4.128 & $1.00\times$ \\
\texttt{abb313} & Opt 1 (\texttt{spmv\_csr\_ldg}) & \texttt{grid=10, block=32} & 3.245 & 3.200 & 3.712 & $1.06\times$ \\
\texttt{abb313} & \textbf{Opt 2 (\texttt{spmv\_csr\_vector})} & \textbf{\texttt{grid=40, block=64}} & \textbf{2.509} & \textbf{2.464} & \textbf{2.560} & \textbf{1.37$\times$} \\
\texttt{abb313} & Opt 3 (\texttt{spmv\_csr\_fused}) & \texttt{grid=40, block=64} & 2.802 & 2.783 & 2.880 & $1.23\times$ \\
\midrule
\texttt{arc130} & Naive (\texttt{spmv\_csr\_naive}) & \texttt{grid=1, block=256} & 8.551 & 8.511 & 8.768 & $1.00\times$ \\
\texttt{arc130} & Opt 1 (\texttt{spmv\_csr\_ldg}) & \texttt{grid=5, block=32} & 8.815 & 8.799 & 8.960 & $0.97\times$ \\
\texttt{arc130} & Opt 2 (\texttt{spmv\_csr\_vector}) & \texttt{grid=65, block=32} & 5.422 & 5.375 & 5.472 & $1.58\times$ \\
\texttt{arc130} & \textbf{Opt 3 (\texttt{spmv\_csr\_fused})} & \textbf{\texttt{grid=40, block=32}} & \textbf{4.288} & \textbf{4.224} & \textbf{4.480} & \textbf{1.99$\times$} \\
\bottomrule
\end{tabular}
\end{table}

From \texttt{cuda\_api\_sum}, \texttt{cudaMalloc} accounts for $94.7\%$ ($167.85\;\text{ms}$ across 13 calls) solely because the first allocation triggers one-time CUDA context initialization ($167.61\;\text{ms}$), whereas subsequent allocations complete in $6.55\,\mu\text{s}$ median. More importantly for steady-state execution, \texttt{cudaLaunchKernel} averages $8.13\,\mu\text{s}$ ($6.59\,\mu\text{s}$ median across 840 launches), exceeding the entire GPU kernel runtime on both matrices! Total GPU memory traffic across the run is tiny ($27\;\text{KB}$ H2D in $8.80\,\mu\text{s}$, $7\;\text{KB}$ D2H in $13.31\,\mu\text{s}$). Finally, running \texttt{compute-sanitizer ./spmv\_gpu\_optimized} verified zero out-of-bounds accesses, zero race conditions, and zero illegal instructions (\texttt{ERROR SUMMARY: 0 errors}) across all kernels and both matrices.

\subsection{Key Architectural Insights}

\textbf{1. Regular vs.\ Irregular Optimization Payoff.}
The two matrices reward different optimizations for structural reasons. On regular \texttt{abb313} (skew $1.21$, zero long rows), Opt~2 is fastest ($3.215\,\mu\text{s}$ \texttt{cudaEvent}; $2.509\,\mu\text{s}$ pure GPU, $1.37\times$ over Naive) because \texttt{TPR=8} expands the grid to all 40 T4 SMs while coalescing CSR reads. Opt~3 adds an unnecessary \texttt{shortRows[r]} indirection lookup when \texttt{nLong == 0}, costing $\approx 0.29\,\mu\text{s}$ on GPU. Conversely, on irregular \texttt{arc130} (skew $12.57$), Opt~1 fails to improve on Naive ($9.462\,\mu\text{s}$ vs.\ $9.268\,\mu\text{s}$) because caching alone cannot cure intra-warp divergence caused by row~19's 124 entries. Opt~2 cuts \texttt{arc130} runtime by $1.49\times$ ($1.58\times$ pure GPU), and Opt~3 pushes that further to $1.80\times$ via \texttt{cudaEvent} and $1.99\times$ ($4.288\,\mu\text{s}$) on pure GPU time by isolating the 9 long rows into dedicated 32-thread warps while running the 121 short rows with \texttt{TPR=8} in a single launch.

\textbf{2. Why GPU Trails CPU and Uses $< 2.2\%$ of Tesla T4 Peak Bandwidth.}
Both assigned matrices are extremely small: \texttt{abb313} transfers $20.70\;\text{KB}$ and \texttt{arc130} transfers $16.04\;\text{KB}$ per SpMV. These footprints fit completely inside the host CPU's 32--48\,KB L1 data cache, allowing sequential C++ to finish in $2.2$--$2.7\,\mu\text{s}$. On the Tesla T4, two effects bound throughput: (a) CUDA kernel launch and event-scheduling overhead ($\sim 0.7$--$1.1\,\mu\text{s}$ difference between \texttt{cudaEvent} and Nsight pure GPU time, plus $6.59\,\mu\text{s}$ median host \texttt{cudaLaunchKernel} latency), and (b) insufficient parallel work ($1{,}282$--$1{,}557$ non-zeros) to keep 40 Turing SMs occupied long enough to hide GDDR6 latency and saturate $300\;\text{GB/s}$. Notably, when host dispatch latency is stripped away in Nsight Systems, Opt~2 on \texttt{abb313} ($2.509\,\mu\text{s}$) already edges past the CPU baseline ($2.705\,\mu\text{s}$).

\textbf{3. Floating-Point Accuracy and Relative Error Analysis on \texttt{arc130}.}
On \texttt{abb313} (all values $1.0$, $\max |y_{\text{ref}}| = 4.543$), Naive and Opt~1 match CPU bit-for-bit ($0.000\text{e+00}$ error) and Opt~2/3 differ by at most $4.768 \times 10^{-7}$ due to warp-shuffle tree reduction order. On \texttt{arc130}, the raw maximum absolute errors appear larger ($1.953 \times 10^{-2}$ for Naive/Opt~1, $1.172 \times 10^{-2}$ for Opt~2, $1.758 \times 10^{-2}$ for Opt~3), yet every row passes Eq.~\ref{eq:accuracy}. Inspecting \texttt{arc130.mtx} explains why: non-zeros reach $1.052 \times 10^5$ and $\max |y_{\text{ref}}| = 68{,}246.69$, giving a permitted tolerance of $10^{-5} + 10^{-5}(68{,}246.69) \approx 0.6825$. The observed discrepancy corresponds to a relative error of only $\approx 2.86 \times 10^{-7}$—just 2--3 ULPs of IEEE~754 \texttt{float32} precision arising from CUDA fused multiply-add (\texttt{fmaf}) instruction generation and parallel floating-point re-association, over $35\times$ tighter than the required $10^{-5}$ threshold.

% =========================================================================
% SECTION 6: CONCLUSION & FUTURE WORK
% =========================================================================
\section{Conclusion and Future Work}

We implemented and systematically evaluated a complete CSR-only SpMV pipeline in CUDA C++ on an NVIDIA Tesla T4 GPU across regular (\texttt{abb313}) and irregular (\texttt{arc130}) SuiteSparse matrices. Our experiments demonstrate three clear conclusions: (1) load-balancing thread mapping matters far more than read-only cache hints once row-length skew is present; (2) Vector CSR (Opt~2) is optimal for regular low-skew matrices ($1.26\times$ \texttt{cudaEvent} / $1.37\times$ pure GPU speedup on \texttt{abb313}), whereas single-launch Fused Adaptive Binning with row sorting (Opt~3) delivers the strongest gains on skewed irregular matrices ($1.80\times$ \texttt{cudaEvent} / $1.99\times$ pure GPU speedup on \texttt{arc130}) without modifying the CSR structure; and (3) on kilobyte-scale matrices, CPU L1 cache locality and GPU kernel launch overhead prevent the GPU from outperforming the CPU or approaching peak GDDR6 bandwidth.

\subsection{Reproducibility and Future Scaling}
All C++/CUDA source files, the binary CSR builder, the full Google Colab notebook, and this LaTeX report are publicly archived at \url{${PROJECT_META.githubUrl}}. In future work, evaluating these exact CSR-only kernels on large-scale SuiteSparse matrices containing $10^6$--$10^8$ non-zeros (exceeding CPU L3 cache and amortizing launch overhead) would expose the full throughput gap between Opt~2, Opt~3, and merge-based CSR SpMV~\cite{merrill2016} toward the T4's $300\;\text{GB/s}$ memory roofline, alongside automated tuning of the long-row bin threshold and FP64 comparison.

% =========================================================================
% REFERENCES
% =========================================================================
\begin{thebibliography}{9}

\bibitem{bell2009}
N.~Bell and M.~Garland, ${'``'}Implementing sparse matrix--vector multiplication on throughput-oriented processors,'' in \textit{Proc.\ Conf.\ High Performance Computing Networking, Storage and Analysis (SC '09)}, Portland, OR, USA, Nov.\ 2009, pp.~1--11.

\bibitem{davis2011}
T.~A.~Davis and Y.~Hu, ${'``'}The University of Florida Sparse Matrix Collection,'' \textit{ACM Trans.\ Math.\ Softw.}, vol.~38, no.~1, pp.~1:1--1:25, Dec.\ 2011.

\bibitem{merrill2016}
D.~Merrill and M.~Garland, ${'``'}Merge-based parallel sparse matrix--vector multiplication,'' in \textit{Proc.\ Int.\ Conf.\ High Performance Computing, Networking, Storage and Analysis (SC '16)}, Salt Lake City, UT, USA, Nov.\ 2016, pp.~678--689.

\bibitem{nvidia_cuda}
NVIDIA Corporation, \textit{CUDA C++ Programming Guide}, v12.x, 2024. Available: \url{https://docs.nvidia.com/cuda/cuda-c-programming-guide/}.

\bibitem{nvidia_t4}
NVIDIA Corporation, \textit{NVIDIA Turing GPU Architecture Whitepaper (Tesla T4)}, 2018.

\end{thebibliography}

\end{document}
`;
}
