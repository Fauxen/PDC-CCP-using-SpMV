# Overleaf Report Handoff Guide — SpMV in CUDA (CSR Format)

Use this document to brief an AI assistant to write a **6–8 page academic LaTeX report** for Overleaf based on our completed CUDA SpMV project.

---

## 1. Course & Team Context
* **Course:** Parallel and Distributed Computing (CC-425) — Complex Computing Problem (CCP)
* **Group:** Group 3 (2 Members: `F2023376385`, `F2022376003`)
* **Platform:** Google Colab with an **NVIDIA Tesla T4 GPU** (40 SMs, 15 GB VRAM, 300 GB/s peak memory bandwidth)
* **Core Task:** Implement and optimize Sparse Matrix-Vector Multiplication ($y = A \cdot x$) in CUDA C++ using **CSR (Compressed Sparse Row) format only**.
* **Deliverable:** A 6–8 page Overleaf PDF report (plus live demo and individual viva).

---

## 2. Matrices Used (SuiteSparse Matrix Collection)
We evaluated all implementations on two assigned `.mtx` matrices:
1. **`abb313` (Regular Matrix):** Rectangular (`pattern general` — no stored values, loader assigns `1.0f` to every entry). Row lengths are very uniform with a low skew ratio.
2. **`arc130` (Irregular Matrix):** Square (`real general` — includes some explicit `0.0` entries as stored in the `.mtx` file, plus large magnitude values). Row lengths vary widely with a high skew ratio, causing severe load imbalance and warp divergence on a naive 1-thread-per-row GPU kernel.

*(Note to AI: Ask the user to paste their exact Phase 1 stats and Phase 2/3 benchmark outputs from `PDC_CCP_Group3.ipynb` before filling in the LaTeX tables.)*

---

## 3. Mandatory CCP Rules & Formulas to Document
The report must explicitly state and follow these project rules:
* **CSR-Only Constraint:** All kernels operate strictly on `row_ptr` ($M+1$ ints), `col_idx` ($\text{NNZ}$ ints), and `val` ($\text{NNZ}$ floats). No conversion to ELL, COO, BSR, or HYB is permitted.
* **Deterministic Input Vector:** Vector $x$ (length $N$) is generated identically for CPU and all GPU versions using $x[i] = \sin(i)$.
* **Accuracy Verification:** Every GPU kernel is verified row-by-row against the sequential CPU reference $y_{\text{ref}}$ using the combined tolerance:
  $$|y_{\text{gpu}}[i] - y_{\text{ref}}[i]| \le 10^{-5} + 10^{-5} \cdot |y_{\text{ref}}[i]|$$
* **Timing Protocol:** 5 untimed warm-up runs followed by the average of 100 timed launches using `cudaEvent`, strictly excluding host-to-device and device-to-host memory copy times.
* **Performance Formulas:**
  * $\text{Effective GFLOP/s} = \frac{2 \times \text{NNZ}}{\text{time (s)} \times 10^9}$
  * $\text{Total Bytes} = 12 \times \text{NNZ} + 4(M + 1) + 4M$
  * $\text{Effective Bandwidth (GB/s)} = \frac{\text{Total Bytes}}{\text{time (s)} \times 10^9}$
  * $\text{\% of T4 Peak} = \frac{\text{Effective Bandwidth}}{300} \times 100$

---

## 4. Implementations to Explain in the Report
Our notebook (`PDC_CCP_Group3.ipynb`) implements five versions across both matrices:
1. **CPU Baseline (CSR):** Standard sequential nested loop over `row_ptr`, `col_idx`, and `val`, timed with `std::chrono`.
2. **Naive GPU (1 Thread per Row):** Each GPU thread loops over one full row of `A`. Suffers from warp divergence on irregular rows and uncoalesced reads of `x[col_idx[k]]`.
3. **Opt 1 — `__ldg` + `__restrict__` + SM-Aware Block Sizing:** Routes read-only CSR and vector `x` accesses through the read-only cache (`__ldg`) and uses smaller block sizes so work spreads across more of the T4's 40 SMs.
4. **Opt 2 — Vector CSR (Sub-Warp per Row + Warp Shuffle):** Assigns a power-of-two sub-warp (`TPR` threads per row, chosen from mean row length) to cooperatively read contiguous CSR entries and reduce partial sums via `__shfl_down_sync` without shared memory.
5. **Opt 3 — Fused Adaptive Binning + Row Sorting:** Separates rows into short ($\le 32$ entries) and long ($> 32$ entries) index lists, sorts both by length so neighbouring threads/warps do similar work, and executes both tiers in a **single fused kernel launch** (block-uniform dispatch: full 32-thread warps for long rows, sub-warps for short rows). Original CSR arrays remain untouched and outputs are written back to their original row indices.

---

## 5. Key Discussion Points for the Analysis Section
Make sure the report clearly explains these architectural insights:
* **Why SpMV is Memory-Bound:** Only 2 FLOPs per non-zero versus ~12 bytes of memory traffic (`val`, `col_idx`, `x[col_idx]`), so performance is limited by memory bandwidth and latency rather than arithmetic throughput.
* **Regular vs. Irregular Impact:** Explain why `arc130` (irregular, high skew) sees a much larger speedup from Opt 2 (sub-warp shuffle) and Opt 3 (fused binning + sorting) than `abb313` (regular, low skew), whereas Opt 1 (`__ldg`) alone cannot fix warp divergence.
* **Why GPU Trails CPU & Achieves Low % of T4 Peak:** Both assigned matrices are very small (a few KB in CSR), so they fit entirely inside CPU L1 cache and finish in microseconds. On the T4 GPU, kernel launch overhead (~3–4 $\mu\text{s}$) dominates execution time and there is insufficient parallelism to saturate 40 SMs or 300 GB/s of memory bandwidth.
* **Floating-Point Accuracy Note:** On `arc130`, large matrix entries produce large `y_ref` values, so floating-point addition reordering (from warp shuffle reductions) and FMA differences create a slightly higher absolute difference that still comfortably passes the relative $10^{-5}$ tolerance.

---

## 6. Suggested 6–8 Page Report Structure
1. **Title Page / Header & Abstract** (~0.5 page)
2. **Introduction & CSR Storage Format** (~1 page) — SpMV definition, memory-bound nature, why CSR is used over dense/COO/ELL.
3. **Dataset Analysis: Regular vs. Irregular** (~1 page) — `.mtx` banner handling (`pattern`, `real`, `general`), binary CSR caching, row-length statistics table, and regular vs. irregular justification.
4. **Experimental Setup & Methodology** (~0.75 page) — Colab T4 specs, timing protocol, accuracy formula, GFLOP/s & bandwidth equations.
5. **Implementation Details** (~1.5–2 pages) — CPU baseline, Naive GPU, and Opt 1–3 with concise explanations and short key code snippets.
6. **Results & Performance Analysis** (~1.5–2 pages) — Comparison tables, figure placeholders (row-length distribution, runtime/speedup, bandwidth/GFLOP/s, kernel mapping), and discussion of the key insights above.
7. **Conclusion & Future Work** (~0.5 page) — Summary of findings and how these optimizations scale on much larger matrices (millions of non-zeros).

---

## 7. Instructions for the Report-Writing AI
* Generate a single, clean, ready-to-compile **`main.tex`** file for **Overleaf** using standard packages (`geometry`, `amsmath`, `booktabs`, `graphicx`, `listings`, `xcolor`, `hyperref`, `float`).
* Keep the tone clear, technical, and natural (student engineering report style—avoid overly robotic phrasing).
* Use clean `booktabs` tables and `\begin{figure}` placeholders (with descriptive captions) where charts/screenshots will be dropped in.
* Before filling in numerical tables, ask me to paste the exact console outputs from our Colab notebook (or leave clearly marked `[INSERT VALUE]` placeholders).