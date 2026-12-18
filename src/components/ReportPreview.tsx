import { ExternalLink, Printer } from 'lucide-react';
import {
  BENCHMARK_RESULTS,
  MATRIX_STATS,
  NSYS_API_SUMMARY,
  PROJECT_META,
} from '../data/reportData';
import {
  ArchitectureDiagram,
  PerformanceCharts,
  RowDistributionChart,
} from './ReportCharts';

const OPT2_CODE_SNIPPET = `template <int TPR>
__global__ void spmv_csr_vector_kernel(
    int num_rows, const int* __restrict__ row_ptr,
    const int* __restrict__ col_idx, const float* __restrict__ val,
    const float* __restrict__ x, float* __restrict__ y) {
  int tid  = blockIdx.x * blockDim.x + threadIdx.x;
  int row  = tid / TPR;
  int lane = tid & (TPR - 1);
  if (row >= num_rows) return;

  int start = __ldg(&row_ptr[row]), end = __ldg(&row_ptr[row + 1]);
  float sum = 0.0f;
  for (int j = start + lane; j < end; j += TPR)
    sum += __ldg(&val[j]) * __ldg(&x[__ldg(&col_idx[j])]);

  for (int off = TPR / 2; off > 0; off >>= 1)
    sum += __shfl_down_sync(0xffffffff, sum, off, TPR);

  if (lane == 0) y[row] = sum;
}`;

export function ReportPreview() {
  const abb = MATRIX_STATS.abb313;
  const arc = MATRIX_STATS.arc130;

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 print:p-0">
      {/* Subtle utility bar above manuscript (hidden on print) */}
      <div className="max-w-4xl mx-auto mb-5 flex flex-wrap items-center justify-between gap-3 no-print">
        <p className="text-xs text-slate-500">
          Single-Column Academic Manuscript Preview · A4 Layout · Exact Tesla T4 &amp; Nsight Systems Results
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          Print / Save PDF
        </button>
      </div>

      {/* Single-Column Academic Paper Sheet */}
      <article className="print-paper max-w-4xl mx-auto bg-white border border-slate-200/90 shadow-xs rounded-sm px-6 py-10 sm:px-14 sm:py-14 text-slate-900">
        {/* Institutional Header with Official UMT Logo */}
        <header className="text-center pb-8 border-b-2 border-[#1B3B7B]">
          <div className="flex flex-col items-center">
            <img
              src={PROJECT_META.logoPath}
              alt="Official seal of the University of Management and Technology (UMT)"
              referrerPolicy="no-referrer"
              className="h-24 w-auto object-contain mb-4"
            />
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#1B3B7B]">
              {PROJECT_META.university}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {PROJECT_META.department} · {PROJECT_META.course} — {PROJECT_META.assignment}
            </p>
          </div>

          <h1 className="font-editorial text-2xl sm:text-[1.85rem] font-bold text-slate-950 leading-snug tracking-tight mt-6 max-w-3xl mx-auto">
            {PROJECT_META.title}
          </h1>

          <div className="mt-5 text-sm text-slate-700 space-y-1">
            <p className="font-medium text-slate-900">
              {PROJECT_META.group} · Student IDs:{' '}
              <span className="font-mono text-[13px]">{PROJECT_META.members.join(', ')}</span>
            </p>
          </div>

          {/* Prominent, Clear GitHub Repository Link */}
          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-2 rounded border border-slate-200 bg-slate-50 text-sm">
            <span className="font-semibold text-slate-700">GitHub Repository:</span>
            <a
              href={PROJECT_META.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[13px] font-medium text-[#1B3B7B] underline decoration-[#1B3B7B]/40 underline-offset-2 hover:text-[#0F766E] hover:decoration-[#0F766E]"
            >
              {PROJECT_META.githubUrl}
              <ExternalLink className="w-3.5 h-3.5 shrink-0 no-print" aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* Abstract */}
        <section aria-labelledby="sec-abstract" className="mt-8 bg-slate-50/70 border-l-3 border-[#1B3B7B] px-5 py-4">
          <h2
            id="sec-abstract"
            className="text-xs font-bold uppercase tracking-[0.1em] text-[#1B3B7B] mb-2"
          >
            Abstract
          </h2>
          <p className="font-editorial text-[15px] leading-relaxed text-slate-800">
            Sparse Matrix–Vector Multiplication (SpMV, <em>y</em> = <em>A</em> · <em>x</em>) is a
            core computational kernel across scientific computing, graph analytics, and engineering
            simulations, yet its low arithmetic intensity (≤ 1/6 FLOP/byte in FP32) renders it
            strictly memory-bandwidth bound on modern GPUs. This report presents a complete
            Compressed Sparse Row (CSR)-only CUDA optimization study evaluated on an NVIDIA Tesla T4
            GPU (Turing <code className="font-mono text-[13px]">sm_75</code>, 40 SMs, 300 GB/s peak
            bandwidth) across two structurally contrasting SuiteSparse matrices: regular{' '}
            <code className="font-mono text-[13px]">HB/abb313</code> (313 × 176, 1,557 NNZ, skew
            ratio 1.21) and highly irregular <code className="font-mono text-[13px]">HB/arc130</code>{' '}
            (130 × 130, 1,282 NNZ, skew ratio 12.57, max row length 124). Starting from a
            verified sequential CPU baseline and a 1-thread-per-row Naive GPU kernel, we implement
            three progressive optimizations that keep the CSR arrays untouched: (1){' '}
            <code className="font-mono text-[13px]">__ldg()</code> read-only caching with SM-aware
            block sizing, (2) sub-warp Vector CSR with register-only{' '}
            <code className="font-mono text-[13px]">__shfl_down_sync</code> reductions, and (3)
            single-launch fused adaptive row binning with descending row sorting. On regular{' '}
            <code className="font-mono text-[13px]">abb313</code>, Vector CSR achieves the best
            GPU latency at <strong>3.215 µs</strong> wall time (<strong>1.26×</strong> vs. Naive)
            and <strong>2.509 µs</strong> pure GPU time under Nsight Systems (<strong>1.37×</strong>{' '}
            vs. Naive, surpassing the 2.705 µs CPU baseline). On skewed{' '}
            <code className="font-mono text-[13px]">arc130</code>, Fused Adaptive Binning achieves{' '}
            <strong>5.161 µs</strong> wall time (<strong>1.80×</strong> vs. Naive) and{' '}
            <strong>4.288 µs</strong> pure GPU time (<strong>1.99×</strong> vs. Naive). All kernels
            pass row-wise numerical accuracy verification and report{' '}
            <strong>0 errors</strong> under NVIDIA Compute Sanitizer.
          </p>
        </section>

        {/* Main Single-Column Body */}
        <div className="font-editorial text-[15.5px] leading-[1.72] text-slate-800 space-y-9 mt-10">
          {/* Section 1 */}
          <section aria-labelledby="sec-1">
            <h2
              id="sec-1"
              className="font-sans text-lg font-bold text-[#1B3B7B] pb-1.5 border-b border-slate-200 mb-3.5"
            >
              1. Introduction
            </h2>
            <p className="mb-3.5">
              Sparse Matrix–Vector Multiplication (<code className="font-mono text-[13.5px]">y = A · x</code>)
              lies at the inner loop of Krylov subspace solvers, finite-element analysis, power-grid
              modeling, and graph propagation algorithms. Because most real-world sparse matrices
              contain fewer than 10% non-zero entries, dense storage wastes memory capacity and
              bandwidth. The <strong>Compressed Sparse Row (CSR)</strong> format stores an{' '}
              <em>M × N</em> matrix with <em>NNZ</em> entries in three contiguous arrays:{' '}
              <code className="font-mono text-[13.5px]">row_ptr</code> (length <em>M + 1</em>),{' '}
              <code className="font-mono text-[13.5px]">col_idx</code> (length <em>NNZ</em>), and{' '}
              <code className="font-mono text-[13.5px]">val</code> (length <em>NNZ</em>).
            </p>
            <p className="mb-3.5">
              Despite its compactness, mapping CSR SpMV efficiently onto a SIMT GPU is non-trivial.
              Each non-zero performs exactly two floating-point operations (one multiply and one add)
              while loading <code className="font-mono text-[13.5px]">val[j]</code> (4 B),{' '}
              <code className="font-mono text-[13.5px]">col_idx[j]</code> (4 B), and an indirect
              element <code className="font-mono text-[13.5px]">x[col_idx[j]]</code> (4 B), yielding
              an arithmetic intensity bounded above by 2 / 12 ≈ <strong>0.167 FLOP/byte</strong>.
              Performance is therefore governed by memory coalescing, L1/L2 cache reuse, SM
              occupancy, and warp-level load balance across irregular row lengths.
            </p>
            <p>
              Under the strict <strong>CSR-only constraint</strong> of this project—prohibiting
              format conversions to ELL, COO, BSR, or HYB—this study contributes: (i) an exact
              structural characterization of regular{' '}
              <code className="font-mono text-[13.5px]">HB/abb313</code> and irregular{' '}
              <code className="font-mono text-[13.5px]">HB/arc130</code>; (ii) three progressive
              CUDA CSR kernels targeting cache locality, coalesced sub-warp reductions, and skewed
              row load balance; (iii) combined standalone{' '}
              <code className="font-mono text-[13.5px]">cudaEvent</code> and Nsight Systems
              profiling separating kernel runtime from launch latency; and (iv) a transparent
              roofline explanation of why CPU L1 cache outperforms GPU wall time at sub-25 KB
              working-set sizes.
            </p>
          </section>

          {/* Section 2 */}
          <section aria-labelledby="sec-2">
            <h2
              id="sec-2"
              className="font-sans text-lg font-bold text-[#1B3B7B] pb-1.5 border-b border-slate-200 mb-3.5"
            >
              2. Matrix Characterization &amp; CSR Preprocessing
            </h2>
            <p className="mb-3.5">
              Both benchmark matrices are sourced from the SuiteSparse Matrix Collection (Harwell–Boeing
              group) in Matrix Market coordinate format (<code className="font-mono text-[13.5px]">.mtx</code>)
              and parsed by <code className="font-mono text-[13.5px]">mm_reader.h</code> into an
              intermediate COO structure before conversion to CSR via an{' '}
              <em>O(M + NNZ)</em> two-pass histogram and prefix-sum algorithm (
              <code className="font-mono text-[13.5px]">coo_to_csr.h</code>). To eliminate repeated
              ASCII parsing across runs, <code className="font-mono text-[13.5px]">build_csr.cpp</code>{' '}
              serializes the CSR arrays into binary <code className="font-mono text-[13.5px]">.bin</code>{' '}
              files via <code className="font-mono text-[13.5px]">csr_io.h</code>.
            </p>
            <p className="mb-4">
              Two structural nuances directly impact correctness and timing. First,{' '}
              <code className="font-mono text-[13.5px]">HB/abb313</code> uses the{' '}
              <code className="font-mono text-[13.5px]">pattern general</code> header without numeric
              values, so the parser assigns unit weight <code className="font-mono text-[13.5px]">1.0f</code>{' '}
              to each entry. Second, <code className="font-mono text-[13.5px]">HB/arc130</code> is a{' '}
              <code className="font-mono text-[13.5px]">real general</code> matrix containing{' '}
              <strong>245 explicit zero entries</strong> preserved as stored in its 1,282 NNZ count,
              alongside large magnitudes up to{' '}
              <code className="font-mono text-[13.5px]">1.05 × 10⁵</code> that produce output
              magnitudes up to <code className="font-mono text-[13.5px]">|y_ref| = 68,246.69</code>.
            </p>

            {/* Table 1: Matrix Structural Comparison */}
            <div className="my-6 overflow-x-auto font-sans break-inside-avoid">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Table 1. Structural and Memory Characteristics of the Evaluated SuiteSparse Matrices
              </p>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-t-2 border-b border-slate-900 text-left text-xs uppercase tracking-wider text-slate-700">
                    <th className="py-2.5 pr-4 font-semibold">Property</th>
                    <th className="py-2.5 px-4 font-semibold text-right">HB/abb313 (Regular)</th>
                    <th className="py-2.5 pl-4 font-semibold text-right">HB/arc130 (Irregular)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums text-[13.5px]">
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">Application Domain</td>
                    <td className="py-2 px-4 text-right text-slate-800">Sudan Survey (1974)</td>
                    <td className="py-2 pl-4 text-right text-slate-800">Laser Materials (1974)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">Matrix Market Header</td>
                    <td className="py-2 px-4 text-right font-mono text-xs">pattern general</td>
                    <td className="py-2 pl-4 text-right font-mono text-xs">real general</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">Dimensions (M × N)</td>
                    <td className="py-2 px-4 text-right font-medium">{abb.rows} × {abb.cols}</td>
                    <td className="py-2 pl-4 text-right font-medium">{arc.rows} × {arc.cols}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">Stored Non-Zeros (NNZ)</td>
                    <td className="py-2 px-4 text-right">{abb.nnz.toLocaleString()} (0 explicit zeros)</td>
                    <td className="py-2 pl-4 text-right">{arc.nnz.toLocaleString()} (245 explicit zeros)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">Density / Empty Rows</td>
                    <td className="py-2 px-4 text-right">{abb.densityPct.toFixed(2)}% / {abb.emptyRows}</td>
                    <td className="py-2 pl-4 text-right">{arc.densityPct.toFixed(2)}% / {arc.emptyRows}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">CSR Storage / SpMV Traffic</td>
                    <td className="py-2 px-4 text-right">{abb.csrMemoryKB.toFixed(2)} KB / {abb.spmvTotalBytes.toLocaleString()} B</td>
                    <td className="py-2 pl-4 text-right">{arc.csrMemoryKB.toFixed(2)} KB / {arc.spmvTotalBytes.toLocaleString()} B</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">Row Length (Min / Median / Mean / Max)</td>
                    <td className="py-2 px-4 text-right">{abb.minLen} / {abb.median} / {abb.meanLen.toFixed(2)} / {abb.maxLen}</td>
                    <td className="py-2 pl-4 text-right">{arc.minLen} / {arc.median} / {arc.meanLen.toFixed(2)} / {arc.maxLen}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 text-slate-700">Std. Dev. / Skew Ratio (Max / Mean)</td>
                    <td className="py-2 px-4 text-right">{abb.stdDev.toFixed(2)} / <strong>{abb.skewRatio.toFixed(2)}</strong></td>
                    <td className="py-2 pl-4 text-right">{arc.stdDev.toFixed(2)} / <strong className="text-amber-800">{arc.skewRatio.toFixed(2)}</strong></td>
                  </tr>
                  <tr className="border-b-2 border-slate-900">
                    <td className="py-2 pr-4 text-slate-700">Long Rows (&gt; 32 NNZ)</td>
                    <td className="py-2 px-4 text-right">0 (0.0% NNZ)</td>
                    <td className="py-2 pl-4 text-right font-medium text-amber-800">9 rows (498 NNZ · 38.8%)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <RowDistributionChart />
          </section>

          {/* Section 3 */}
          <section aria-labelledby="sec-3">
            <h2
              id="sec-3"
              className="font-sans text-lg font-bold text-[#1B3B7B] pb-1.5 border-b border-slate-200 mb-3.5"
            >
              3. GPU Optimization Methodology (CSR-Only)
            </h2>
            <p className="mb-4">
              Every GPU implementation operates directly on the unmodified CSR arrays resident in
              device memory (<code className="font-mono text-[13.5px]">d_row_ptr</code>,{' '}
              <code className="font-mono text-[13.5px]">d_col_idx</code>,{' '}
              <code className="font-mono text-[13.5px]">d_val</code>). Each optimization stage
              targets a distinct hardware bottleneck exposed by the preceding version.
            </p>

            <div className="space-y-4">
              <div>
                <h3 className="font-sans text-[15px] font-semibold text-slate-900 mb-1">
                  3.1 Naive GPU Baseline (1 Thread per Row)
                </h3>
                <p>
                  Implemented in <code className="font-mono text-[13.5px]">spmv_naive_kernel.cuh</code>{' '}
                  with fixed <code className="font-mono text-[13.5px]">block=256</code>. Each thread
                  iterates serially across its assigned row. This suffers from three structural flaws:
                  (i) adjacent threads access non-contiguous CSR addresses, defeating memory
                  coalescing; (ii) on <code className="font-mono text-[13.5px]">arc130</code>, the
                  thread assigned to row 19 (124 NNZ) forces its 31 warp peers (length 5) to stall
                  for 119 iterations; and (iii) launching only 1–2 blocks leaves 38–39 of the Tesla
                  T4&apos;s 40 SMs completely idle.
                </p>
              </div>

              <div>
                <h3 className="font-sans text-[15px] font-semibold text-slate-900 mb-1">
                  3.2 Optimization 1 — Read-Only Cache (<code className="font-mono text-[13.5px]">__ldg</code>) &amp; SM-Aware Block Sizing
                </h3>
                <p>
                  <code className="font-mono text-[13.5px]">spmv_csr_ldg_kernel</code> qualifies all
                  input pointers with <code className="font-mono text-[13.5px]">__restrict__</code>,
                  routes reads through the non-coherent texture/read-only path via{' '}
                  <code className="font-mono text-[13.5px]">__ldg()</code>, and shrinks the thread
                  block size to 32 threads so more blocks spread across the T4&apos;s 40 SMs
                  (<code className="font-mono text-[13.5px]">grid=10</code> on{' '}
                  <code className="font-mono text-[13.5px]">abb313</code>,{' '}
                  <code className="font-mono text-[13.5px]">grid=5</code> on{' '}
                  <code className="font-mono text-[13.5px]">arc130</code>). While pure GPU time on
                  regular <code className="font-mono text-[13.5px]">abb313</code> improves slightly
                  (3.443 → 3.245 µs), scalar 1-thread-per-row execution remains fundamentally
                  vulnerable to row-19 warp divergence on{' '}
                  <code className="font-mono text-[13.5px]">arc130</code>.
                </p>
              </div>

              <div>
                <h3 className="font-sans text-[15px] font-semibold text-slate-900 mb-1">
                  3.3 Optimization 2 — Sub-Warp Vector CSR with Warp-Shuffle Reduction
                </h3>
                <p className="mb-3">
                  <code className="font-mono text-[13.5px]">spmv_csr_vector_kernel&lt;TPR&gt;</code>{' '}
                  assigns a cooperative sub-warp of <code className="font-mono text-[13.5px]">TPR</code>{' '}
                  threads per row (automatically selected from mean row length:{' '}
                  <code className="font-mono text-[13.5px]">TPR=8</code> for{' '}
                  <code className="font-mono text-[13.5px]">abb313</code> yielding{' '}
                  <code className="font-mono text-[13.5px]">grid=40, block=64</code>;{' '}
                  <code className="font-mono text-[13.5px]">TPR=16</code> for{' '}
                  <code className="font-mono text-[13.5px]">arc130</code> yielding{' '}
                  <code className="font-mono text-[13.5px]">grid=65, block=32</code>). Lanes stride
                  through <code className="font-mono text-[13.5px]">col_idx</code> and{' '}
                  <code className="font-mono text-[13.5px]">val</code> consecutively for full memory
                  coalescing, then perform a register-only tree reduction via{' '}
                  <code className="font-mono text-[13.5px]">__shfl_down_sync</code> with zero shared
                  memory or <code className="font-mono text-[13.5px]">__syncthreads()</code> overhead.
                </p>

                <pre className="font-mono text-[12px] leading-relaxed bg-slate-900 text-slate-100 rounded-md p-4 overflow-x-auto my-3 border border-slate-800">
                  <code>{OPT2_CODE_SNIPPET}</code>
                </pre>
              </div>

              <div>
                <h3 className="font-sans text-[15px] font-semibold text-slate-900 mb-1">
                  3.4 Optimization 3 — Fused Adaptive Row Binning &amp; Descending Row Sorting
                </h3>
                <p>
                  To eliminate the remaining divergence on skewed matrices without paying a second
                  kernel-launch penalty, <code className="font-mono text-[13.5px]">spmv_csr_fused_kernel</code>{' '}
                  partitions row indices on the host into a <em>short-row bin</em> (
                  <code className="font-mono text-[13.5px]">len ≤ 32</code>, handled at{' '}
                  <code className="font-mono text-[13.5px]">TPR=8</code>) and a{' '}
                  <em>long-row bin</em> (<code className="font-mono text-[13.5px]">len &gt; 32</code>,
                  handled with a full 32-thread warp per row), sorting each bin by descending row
                  length so equal-length rows share warps and the longest rows launch first. Because
                  dispatch branches on <code className="font-mono text-[13.5px]">blockIdx.x &lt; long_blocks</code>,
                  all threads within a block follow identical control flow while the underlying CSR
                  storage remains strictly unchanged.
                </p>
              </div>
            </div>

            <ArchitectureDiagram />
          </section>

          {/* Section 4 */}
          <section aria-labelledby="sec-4">
            <h2
              id="sec-4"
              className="font-sans text-lg font-bold text-[#1B3B7B] pb-1.5 border-b border-slate-200 mb-3.5"
            >
              4. Experimental Setup &amp; Verification
            </h2>
            <p className="mb-4">
              All experiments were executed in Google Colab on an{' '}
              <strong>NVIDIA Tesla T4</strong> GPU (Turing architecture,{' '}
              <code className="font-mono text-[13.5px]">sm_75</code>, 40 SMs, 15,360 MiB GDDR6, 300
              GB/s peak bandwidth). Host code was compiled with{' '}
              <code className="font-mono text-[13.5px]">g++ -O2</code> and device code with{' '}
              <code className="font-mono text-[13.5px]">nvcc -O2 -arch=sm_75</code>. Input vector{' '}
              <code className="font-mono text-[13.5px]">x[i] = sin(i)</code> is deterministically
              generated in FP32. Each GPU kernel runs <strong>5 warm-up iterations</strong> followed
              by <strong>100 timed launches</strong> bracketed by{' '}
              <code className="font-mono text-[13.5px]">cudaEventRecord</code> (strictly excluding
              H2D/D2H transfers).
            </p>

            {/* Metric Formula Callout */}
            <div className="my-5 px-5 py-4 bg-slate-50 border border-slate-200 rounded-md font-mono text-xs sm:text-[13px] text-slate-800 space-y-1.5">
              <div>
                <span className="text-slate-500">TotalBytes =</span> 12 × NNZ + 4 × (M + 1) + 4 × M
              </div>
              <div>
                <span className="text-slate-500">Effective GFLOP/s =</span> (2 × NNZ) / (t_avg × 10⁹)
              </div>
              <div>
                <span className="text-slate-500">Effective BW (GB/s) =</span> TotalBytes / (t_avg × 10⁹)
                <span className="text-slate-500 ml-3">% Peak =</span> (Effective BW / 300) × 100
              </div>
            </div>

            <p className="mb-3">
              <strong>Numerical Verification &amp; Floating-Point Error Analysis.</strong> Every GPU
              output vector is checked element-by-element against the sequential CPU reference using{' '}
              <code className="font-mono text-[13.5px]">
                |y_gpu[i] − y_ref[i]| ≤ 10⁻⁵ + 10⁻⁵ · |y_ref[i]|
              </code>
              . On <code className="font-mono text-[13.5px]">abb313</code> (where{' '}
              <code className="font-mono text-[13.5px]">max |y_ref| = 4.5433</code>), Naive and Opt 1
              achieve bit-exact <code className="font-mono text-[13.5px]">0.000e+00</code> error and
              Opt 2/3 observe <code className="font-mono text-[13.5px]">4.768e-07</code>. On{' '}
              <code className="font-mono text-[13.5px]">arc130</code>, where values reach{' '}
              <code className="font-mono text-[13.5px]">1.05 × 10⁵</code> and{' '}
              <code className="font-mono text-[13.5px]">max |y_ref| = 68,246.69</code>, the allowed
              tolerance at the peak element is <code className="font-mono text-[13.5px]">0.6825</code>.
              Thus the observed maximum absolute errors (
              <code className="font-mono text-[13.5px]">1.953e-02</code> Naive/Opt 1,{' '}
              <code className="font-mono text-[13.5px]">1.172e-02</code> Opt 2,{' '}
              <code className="font-mono text-[13.5px]">1.758e-02</code> Opt 3) correspond to a
              relative error of only <strong>~2.86 × 10⁻⁷</strong> (2–3 FP32 ULPs from CUDA
              fused multiply-add and non-associative parallel warp reduction)—well within IEEE-754
              single-precision bounds. Furthermore,{' '}
              <code className="font-mono text-[13.5px]">compute-sanitizer ./spmv_gpu_optimized</code>{' '}
              completed with <strong>ERROR SUMMARY: 0 errors</strong> across all kernels.
            </p>
          </section>

          {/* Section 5 */}
          <section aria-labelledby="sec-5">
            <h2
              id="sec-5"
              className="font-sans text-lg font-bold text-[#1B3B7B] pb-1.5 border-b border-slate-200 mb-3.5"
            >
              5. Performance Results &amp; Profiling Analysis
            </h2>

            {/* Table 2: abb313 */}
            <div className="my-6 overflow-x-auto font-sans break-inside-avoid">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Table 2. Benchmark Results on Regular Matrix HB/abb313 (313 × 176, 1,557 NNZ, 21,192 B Traffic)
              </p>
              <table className="w-full text-xs sm:text-[13px] border-collapse">
                <thead>
                  <tr className="border-t-2 border-b border-slate-900 text-left text-[11px] uppercase tracking-wider text-slate-700">
                    <th className="py-2 pr-3 font-semibold">Kernel</th>
                    <th className="py-2 px-2 font-semibold text-right">Wall (µs)</th>
                    <th className="py-2 px-2 font-semibold text-right">nsys (µs)</th>
                    <th className="py-2 px-2 font-semibold text-right">GFLOP/s</th>
                    <th className="py-2 px-2 font-semibold text-right">BW (GB/s)</th>
                    <th className="py-2 px-2 font-semibold text-right">% T4</th>
                    <th className="py-2 px-2 font-semibold text-right">vs Naive</th>
                    <th className="py-2 pl-2 font-semibold text-right">Max Err</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums">
                  {BENCHMARK_RESULTS.abb313.map((row, idx) => {
                    const isWinner = row.id === 'opt2';
                    const isLast = idx === BENCHMARK_RESULTS.abb313.length - 1;
                    return (
                      <tr
                        key={row.id}
                        className={`${isWinner ? 'bg-teal-50/70 font-semibold text-slate-950' : ''} ${
                          isLast ? 'border-b-2 border-slate-900' : ''
                        }`}
                      >
                        <td className="py-2 pr-3">
                          <div>{row.shortName}</div>
                          <div className="text-[11px] font-mono font-normal text-slate-500">
                            {row.launchConfig}
                          </div>
                        </td>
                        <td className="py-2 px-2 text-right">{row.avgUs.toFixed(3)}</td>
                        <td className="py-2 px-2 text-right">
                          {row.nsysGpuAvgUs !== null ? row.nsysGpuAvgUs.toFixed(3) : '—'}
                        </td>
                        <td className="py-2 px-2 text-right">{row.gflops.toFixed(4)}</td>
                        <td className="py-2 px-2 text-right">{row.effectiveBwGBs.toFixed(4)}</td>
                        <td className="py-2 px-2 text-right">{row.pctT4Peak.toFixed(2)}%</td>
                        <td className="py-2 px-2 text-right">
                          {row.speedupVsNaive !== null ? `${row.speedupVsNaive.toFixed(2)}×` : '—'}
                        </td>
                        <td className="py-2 pl-2 text-right font-mono text-[11.5px]">
                          {row.maxAbsErr ?? 'Ref'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table 3: arc130 */}
            <div className="my-6 overflow-x-auto font-sans break-inside-avoid">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Table 3. Benchmark Results on Irregular Matrix HB/arc130 (130 × 130, 1,282 NNZ, 16,428 B Traffic)
              </p>
              <table className="w-full text-xs sm:text-[13px] border-collapse">
                <thead>
                  <tr className="border-t-2 border-b border-slate-900 text-left text-[11px] uppercase tracking-wider text-slate-700">
                    <th className="py-2 pr-3 font-semibold">Kernel</th>
                    <th className="py-2 px-2 font-semibold text-right">Wall (µs)</th>
                    <th className="py-2 px-2 font-semibold text-right">nsys (µs)</th>
                    <th className="py-2 px-2 font-semibold text-right">GFLOP/s</th>
                    <th className="py-2 px-2 font-semibold text-right">BW (GB/s)</th>
                    <th className="py-2 px-2 font-semibold text-right">% T4</th>
                    <th className="py-2 px-2 font-semibold text-right">vs Naive</th>
                    <th className="py-2 pl-2 font-semibold text-right">Max Err</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums">
                  {BENCHMARK_RESULTS.arc130.map((row, idx) => {
                    const isWinner = row.id === 'opt3';
                    const isLast = idx === BENCHMARK_RESULTS.arc130.length - 1;
                    return (
                      <tr
                        key={row.id}
                        className={`${isWinner ? 'bg-blue-50/70 font-semibold text-slate-950' : ''} ${
                          isLast ? 'border-b-2 border-slate-900' : ''
                        }`}
                      >
                        <td className="py-2 pr-3">
                          <div>{row.shortName}</div>
                          <div className="text-[11px] font-mono font-normal text-slate-500">
                            {row.launchConfig}
                          </div>
                        </td>
                        <td className="py-2 px-2 text-right">{row.avgUs.toFixed(3)}</td>
                        <td className="py-2 px-2 text-right">
                          {row.nsysGpuAvgUs !== null ? row.nsysGpuAvgUs.toFixed(3) : '—'}
                        </td>
                        <td className="py-2 px-2 text-right">{row.gflops.toFixed(4)}</td>
                        <td className="py-2 px-2 text-right">{row.effectiveBwGBs.toFixed(4)}</td>
                        <td className="py-2 px-2 text-right">{row.pctT4Peak.toFixed(2)}%</td>
                        <td className="py-2 px-2 text-right">
                          {row.speedupVsNaive !== null ? `${row.speedupVsNaive.toFixed(2)}×` : '—'}
                        </td>
                        <td className="py-2 pl-2 text-right font-mono text-[11.5px]">
                          {row.maxAbsErr ?? 'Ref'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <PerformanceCharts />

            {/* Analysis Subsections */}
            <div className="space-y-4 mt-6">
              <div>
                <h3 className="font-sans text-[15px] font-semibold text-slate-900 mb-1">
                  5.1 Why Different Kernels Win on Regular vs. Irregular Matrices
                </h3>
                <p>
                  On regular <code className="font-mono text-[13.5px]">HB/abb313</code>, zero rows
                  exceed the 32-NNZ threshold (<code className="font-mono text-[13.5px]">long=0</code>).
                  Opt 2 (Vector CSR, <code className="font-mono text-[13.5px]">TPR=8, grid=40</code>)
                  immediately saturates all 40 SMs with direct contiguous row indexing, reaching{' '}
                  <strong>3.215 µs</strong> wall time (<strong>1.26×</strong> over Naive) and{' '}
                  <strong>2.509 µs</strong> pure GPU time (<strong>1.37×</strong> over Naive). Opt 3
                  incurs an extra indirect index lookup (<code className="font-mono text-[13.5px]">short_rows[r]</code>)
                  and <code className="font-mono text-[13.5px]">blockIdx.x</code> branch check with
                  no long rows to rescue, adding ~0.29 µs of pure GPU overhead (2.802 µs).
                </p>
                <p className="mt-2.5">
                  On irregular <code className="font-mono text-[13.5px]">HB/arc130</code>, the
                  opposite occurs: Naive GPU stalls at <strong>9.268 µs</strong> (8.551 µs pure GPU)
                  because row 19 (124 NNZ) executes serially on a single lane. Opt 2 cuts this to
                  6.206 µs (1.49×) via 16-lane sub-warps, and <strong>Opt 3 (Fused Binning)</strong>{' '}
                  delivers a further leap to <strong>5.161 µs</strong> wall time (
                  <strong>1.80×</strong> over Naive) and <strong>4.288 µs</strong> pure GPU time (
                  <strong>1.99×</strong> over Naive) by isolating the 9 long rows onto dedicated
                  32-lane warps while compacting the 121 short rows at{' '}
                  <code className="font-mono text-[13.5px]">TPR=8</code>.
                </p>
              </div>

              <div>
                <h3 className="font-sans text-[15px] font-semibold text-slate-900 mb-1">
                  5.2 Nsight Systems Profiling &amp; Why CPU Wall Time Leads at 20 KB Scale
                </h3>
                <p className="mb-4">
                  Both matrices fit comfortably inside a single CPU core&apos;s 32 KB L1 data cache
                  (13.39 KB and 10.53 KB CSR footprints), allowing sequential CPU execution to finish
                  in 2.2–2.7 µs with zero PCIe/driver dispatch overhead. By contrast, Nsight Systems
                  (<code className="font-mono text-[13.5px]">report1.sqlite</code>, 840 total kernel
                  launches) reveals that <code className="font-mono text-[13.5px]">cudaLaunchKernel</code>{' '}
                  has a median host-side dispatch cost of <strong>6.59 µs</strong> (mean 8.13 µs) and
                  initial CUDA context creation inside{' '}
                  <code className="font-mono text-[13.5px]">cudaMalloc</code> consumes 167.61 ms.
                  Consequently, even back-to-back GPU kernels exhibit a ~0.7–1.0 µs launch-gap floor
                  between <code className="font-mono text-[13.5px]">cudaEvent</code> wall time and
                  pure GPU execution time, and achieve 0.59%–2.20% of the T4&apos;s 300 GB/s DRAM
                  roofline because the working sets are too small to saturate DRAM channels. Notably,
                  once launch overhead is isolated by Nsight Systems,{' '}
                  <strong>Opt 2 on abb313 executes in 2.509 µs—faster than the 2.705 µs CPU baseline</strong>.
                </p>

                {/* Table 4: Nsight Systems CUDA API Breakdown */}
                <div className="my-5 overflow-x-auto font-sans break-inside-avoid">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Table 4. Nsight Systems CUDA Runtime API Breakdown (Full Benchmark Run, report1.sqlite)
                  </p>
                  <table className="w-full text-xs sm:text-[13px] border-collapse">
                    <thead>
                      <tr className="border-t-2 border-b border-slate-900 text-left text-[11px] uppercase tracking-wider text-slate-700">
                        <th className="py-2 pr-3 font-semibold">CUDA Runtime API Call</th>
                        <th className="py-2 px-2 font-semibold text-right">Time (%)</th>
                        <th className="py-2 px-2 font-semibold text-right">Calls</th>
                        <th className="py-2 px-2 font-semibold text-right">Avg (µs)</th>
                        <th className="py-2 px-2 font-semibold text-right">Median (µs)</th>
                        <th className="py-2 pl-2 font-semibold text-right">Max (µs)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 tabular-nums">
                      {NSYS_API_SUMMARY.map((api, idx) => (
                        <tr
                          key={api.name}
                          className={idx === NSYS_API_SUMMARY.length - 1 ? 'border-b-2 border-slate-900' : ''}
                        >
                          <td className="py-1.5 pr-3 font-mono text-xs text-slate-800">{api.name}</td>
                          <td className="py-1.5 px-2 text-right">{api.timePct.toFixed(1)}%</td>
                          <td className="py-1.5 px-2 text-right">{api.calls}</td>
                          <td className="py-1.5 px-2 text-right">{api.avgUs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                          <td className="py-1.5 px-2 text-right">{api.medUs.toFixed(2)}</td>
                          <td className="py-1.5 pl-2 text-right">{api.maxUs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* Section 6 */}
          <section aria-labelledby="sec-6">
            <h2
              id="sec-6"
              className="font-sans text-lg font-bold text-[#1B3B7B] pb-1.5 border-b border-slate-200 mb-3.5"
            >
              6. Conclusion &amp; Future Work
            </h2>
            <p className="mb-3.5">
              This project demonstrated that substantial GPU speedups are achievable strictly within
              the standard CSR data layout by aligning thread granularity with row-length statistics.
              On regular <code className="font-mono text-[13.5px]">HB/abb313</code>, Vector CSR (Opt 2)
              reduced pure GPU latency by <strong>1.37×</strong> over Naive (3.443 → 2.509 µs), while
              on skewed <code className="font-mono text-[13.5px]">HB/arc130</code>, Fused Adaptive
              Binning (Opt 3) nearly doubled pure GPU speed at <strong>1.99×</strong> (8.551 → 4.288 µs)
              with zero sanitizer faults. Equally important, Nsight Systems confirmed that sub-25 KB
              matrices are latency-bound by CUDA kernel launch overhead rather than memory bandwidth,
              explaining why CPU L1 execution remains faster in end-to-end wall time at small scale.
            </p>
            <p>
              <strong>Future Work:</strong> (i) scale evaluation to million-NNZ SuiteSparse matrices
              (e.g., <code className="font-mono text-[13.5px]">circuit5M</code>,{' '}
              <code className="font-mono text-[13.5px]">webbase-1M</code>) where DRAM bandwidth
              dominates launch latency; (ii) fuse multi-iteration Krylov SpMV kernels via CUDA Graphs
              to amortize dispatch overhead; and (iii) benchmark Merge-Based CSR SpMV and cuSPARSE{' '}
              <code className="font-mono text-[13.5px]">cusparseSpMV</code> as upper-bound baselines.
            </p>
          </section>

          {/* References */}
          <section aria-labelledby="sec-refs" className="pt-2">
            <h2
              id="sec-refs"
              className="font-sans text-lg font-bold text-[#1B3B7B] pb-1.5 border-b border-slate-200 mb-3.5"
            >
              References
            </h2>
            <ol className="list-decimal pl-5 space-y-2 text-[14px] leading-relaxed text-slate-700">
              <li>
                N. Bell and M. Garland, &ldquo;Implementing Sparse Matrix-Vector Multiplication on
                Throughput-Oriented Processors,&rdquo; in <em>Proc. ACM/IEEE SC09</em>, 2009, pp. 1–11.
              </li>
              <li>
                J. L. Greathouse and M. Daga, &ldquo;Efficient Sparse Matrix-Vector Multiplication on
                GPUs Using the CSR Storage Format,&rdquo; in <em>Proc. IEEE/ACM SC14</em>, 2014, pp. 769–780.
              </li>
              <li>
                D. Merrill and M. Garland, &ldquo;Merge-Based Parallel Sparse Matrix-Vector
                Multiplication,&rdquo; in <em>Proc. IEEE/ACM SC16</em>, 2016, pp. 678–689.
              </li>
              <li>
                T. A. Davis and Y. Hu, &ldquo;The University of Florida Sparse Matrix Collection,&rdquo;{' '}
                <em>ACM Trans. Math. Softw.</em>, vol. 38, no. 1, pp. 1:1–1:25, 2011.
              </li>
              <li>
                NVIDIA Corporation, <em>CUDA C++ Programming Guide &amp; Turing Tuning Guide (sm_75)</em>,
                2024.
              </li>
            </ol>
          </section>
        </div>

        {/* Clean Manuscript Footer */}
        <footer className="mt-12 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-sans">
          <span>
            {PROJECT_META.university} · {PROJECT_META.course} · {PROJECT_META.group}
          </span>
          <a
            href={PROJECT_META.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[#1B3B7B] hover:underline"
          >
            {PROJECT_META.githubUrl}
          </a>
        </footer>
      </article>
    </div>
  );
}
