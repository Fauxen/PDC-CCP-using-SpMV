export interface MatrixDatasetStats {
  id: 'abb313' | 'arc130';
  suiteSparseName: string;
  classification: 'Regular' | 'Irregular';
  domain: string;
  banner: string;
  rows: number;
  cols: number;
  nnz: number;
  densityPct: number;
  csrMemoryKB: number;
  spmvTotalBytes: number;
  spmvTotalKB: number;
  emptyRows: number;
  minLen: number;
  p25: number;
  median: number;
  p75: number;
  p90: number;
  p95: number;
  p99: number;
  meanLen: number;
  maxLen: number;
  stdDev: number;
  skewRatio: number;
  explicitZeros: number;
  maxAbsVal: number;
  maxAbsYRef: number;
  longRowsGt32: number;
  longRowsNnz: number;
  longRowsDetails: Array<{ row: number; nnz: number }>;
  histogram: Array<{ len: number; count: number }>;
}

export interface KernelBenchmarkRow {
  id: 'cpu' | 'naive' | 'opt1' | 'opt2' | 'opt3';
  shortName: string;
  label: string;
  launchConfig: string;
  avgMs: number;
  avgUs: number;
  gflops: number;
  effectiveBwGBs: number;
  pctT4Peak: number;
  speedupVsCpu: number;
  speedupVsNaive: number | null;
  maxAbsErr: string | null;
  passed: boolean | null;
  nsysGpuAvgUs: number | null;
  nsysGpuMinUs: number | null;
  nsysGpuMaxUs: number | null;
}

export interface NsysApiRow {
  name: string;
  timePct: number;
  totalTimeNs: number;
  calls: number;
  avgUs: number;
  medUs: number;
  maxUs: number;
}

export const PROJECT_META = {
  title:
    'GPU-Accelerated Sparse Matrix–Vector Multiplication in CUDA Using CSR-Only Optimizations',
  shortTitle: 'CSR-Only SpMV Optimization in CUDA',
  course: 'Parallel and Distributed Computing (CC-425)',
  assignment: 'Complex Computing Problem (CCP)',
  university: 'University of Management and Technology (UMT)',
  department: 'Department of Artificial Intelligence & Data Science',
  group: 'Group 3',
  members: ['F2023376385', 'F2022376003'],
  githubUrl: 'https://github.com/Fauxen/PDC-CCP-using-SpMV',
  githubSlug: 'Fauxen/PDC-CCP-using-SpMV',
  logoPath: '/assets/aistudio/Umt_logo_a2bbbb69.png',
  gpu: 'NVIDIA Tesla T4',
  gpuArch: 'Turing (sm_75)',
  gpuSms: 40,
  gpuVramMiB: 15360,
  gpuPeakBwGBs: 300,
  warmupRuns: 5,
  timedRuns: 100,
  compilerFlags: 'nvcc -O2 -arch=sm_75',
  cpuCompilerFlags: 'g++ -O2',
  sanitizerErrors: 0,
};

export const MATRIX_STATS: Record<'abb313' | 'arc130', MatrixDatasetStats> = {
  abb313: {
    id: 'abb313',
    suiteSparseName: 'HB/abb313',
    classification: 'Regular',
    domain: 'Sudan surveying least-squares problem (Abbas, 1974)',
    banner: '%%MatrixMarket matrix coordinate pattern general',
    rows: 313,
    cols: 176,
    nnz: 1557,
    densityPct: 2.83,
    csrMemoryKB: 13.39,
    spmvTotalBytes: 21192,
    spmvTotalKB: 20.7,
    emptyRows: 0,
    minLen: 1,
    p25: 5,
    median: 5,
    p75: 5,
    p90: 6,
    p95: 6,
    p99: 6,
    meanLen: 4.97,
    maxLen: 6,
    stdDev: 0.85,
    skewRatio: 1.21,
    explicitZeros: 0,
    maxAbsVal: 1.0,
    maxAbsYRef: 4.5433,
    longRowsGt32: 0,
    longRowsNnz: 0,
    longRowsDetails: [],
    histogram: [
      { len: 1, count: 5 },
      { len: 2, count: 4 },
      { len: 3, count: 12 },
      { len: 4, count: 6 },
      { len: 5, count: 232 },
      { len: 6, count: 54 },
    ],
  },
  arc130: {
    id: 'arc130',
    suiteSparseName: 'HB/arc130',
    classification: 'Irregular',
    domain: 'Laser materials simulation problem (Curtis, 1974)',
    banner: '%%MatrixMarket matrix coordinate real general',
    rows: 130,
    cols: 130,
    nnz: 1282,
    densityPct: 7.59,
    csrMemoryKB: 10.53,
    spmvTotalBytes: 16428,
    spmvTotalKB: 16.04,
    emptyRows: 0,
    minLen: 1,
    p25: 5,
    median: 5,
    p75: 5,
    p90: 22,
    p95: 37,
    p99: 58,
    meanLen: 9.86,
    maxLen: 124,
    stdDev: 14.81,
    skewRatio: 12.57,
    explicitZeros: 245,
    maxAbsVal: 105155.625,
    maxAbsYRef: 68246.69,
    longRowsGt32: 9,
    longRowsNnz: 498,
    longRowsDetails: [
      { row: 19, nnz: 124 },
      { row: 1, nnz: 58 },
      { row: 2, nnz: 58 },
      { row: 3, nnz: 58 },
      { row: 4, nnz: 58 },
      { row: 0, nnz: 37 },
      { row: 5, nnz: 37 },
      { row: 10, nnz: 35 },
      { row: 17, nnz: 33 },
    ],
    histogram: [
      { len: 1, count: 1 },
      { len: 5, count: 105 },
      { len: 12, count: 1 },
      { len: 13, count: 2 },
      { len: 14, count: 1 },
      { len: 15, count: 2 },
      { len: 16, count: 2 },
      { len: 17, count: 2 },
      { len: 22, count: 5 },
      { len: 33, count: 1 },
      { len: 35, count: 1 },
      { len: 37, count: 2 },
      { len: 58, count: 4 },
      { len: 124, count: 1 },
    ],
  },
};

export const BENCHMARK_RESULTS: Record<
  'abb313' | 'arc130',
  KernelBenchmarkRow[]
> = {
  abb313: [
    {
      id: 'cpu',
      shortName: 'CPU Baseline',
      label: 'CPU Baseline (Sequential CSR)',
      launchConfig: '1 CPU thread (-O2)',
      avgMs: 0.002705,
      avgUs: 2.705,
      gflops: 1.151167,
      effectiveBwGBs: 7.8341,
      pctT4Peak: 2.6114,
      speedupVsCpu: 1.0,
      speedupVsNaive: null,
      maxAbsErr: null,
      passed: null,
      nsysGpuAvgUs: null,
      nsysGpuMinUs: null,
      nsysGpuMaxUs: null,
    },
    {
      id: 'naive',
      shortName: 'Naive GPU',
      label: 'Naive GPU (1 thread/row)',
      launchConfig: 'grid=2, block=256',
      avgMs: 0.004066,
      avgUs: 4.066,
      gflops: 0.765818,
      effectiveBwGBs: 5.2117,
      pctT4Peak: 1.7372,
      speedupVsCpu: 0.67,
      speedupVsNaive: 1.0,
      maxAbsErr: '0.000e+00',
      passed: true,
      nsysGpuAvgUs: 3.443,
      nsysGpuMinUs: 3.36,
      nsysGpuMaxUs: 4.128,
    },
    {
      id: 'opt1',
      shortName: 'Opt 1 (__ldg)',
      label: 'Opt 1: __ldg + __restrict__ + SM-aware block',
      launchConfig: 'grid=10, block=32',
      avgMs: 0.00421,
      avgUs: 4.21,
      gflops: 0.739682,
      effectiveBwGBs: 5.0338,
      pctT4Peak: 1.6779,
      speedupVsCpu: 0.64,
      speedupVsNaive: 0.97,
      maxAbsErr: '0.000e+00',
      passed: true,
      nsysGpuAvgUs: 3.245,
      nsysGpuMinUs: 3.2,
      nsysGpuMaxUs: 3.712,
    },
    {
      id: 'opt2',
      shortName: 'Opt 2 (Vector)',
      label: 'Opt 2: Vector CSR (sub-warp/row + shuffle)',
      launchConfig: 'TPR=8, grid=40, block=64',
      avgMs: 0.003215,
      avgUs: 3.215,
      gflops: 0.968476,
      effectiveBwGBs: 6.5909,
      pctT4Peak: 2.197,
      speedupVsCpu: 0.84,
      speedupVsNaive: 1.26,
      maxAbsErr: '4.768e-07',
      passed: true,
      nsysGpuAvgUs: 2.509,
      nsysGpuMinUs: 2.464,
      nsysGpuMaxUs: 2.56,
    },
    {
      id: 'opt3',
      shortName: 'Opt 3 (Fused)',
      label: 'Opt 3: Fused adaptive binning + row sorting',
      launchConfig: 'short=313 (TPR=8), long=0, grid=40, block=64',
      avgMs: 0.003932,
      avgUs: 3.932,
      gflops: 0.791931,
      effectiveBwGBs: 5.3894,
      pctT4Peak: 1.7965,
      speedupVsCpu: 0.69,
      speedupVsNaive: 1.03,
      maxAbsErr: '4.768e-07',
      passed: true,
      nsysGpuAvgUs: 2.802,
      nsysGpuMinUs: 2.783,
      nsysGpuMaxUs: 2.88,
    },
  ],
  arc130: [
    {
      id: 'cpu',
      shortName: 'CPU Baseline',
      label: 'CPU Baseline (Sequential CSR)',
      launchConfig: '1 CPU thread (-O2)',
      avgMs: 0.002215,
      avgUs: 2.215,
      gflops: 1.157635,
      effectiveBwGBs: 7.4172,
      pctT4Peak: 2.4724,
      speedupVsCpu: 1.0,
      speedupVsNaive: null,
      maxAbsErr: null,
      passed: null,
      nsysGpuAvgUs: null,
      nsysGpuMinUs: null,
      nsysGpuMaxUs: null,
    },
    {
      id: 'naive',
      shortName: 'Naive GPU',
      label: 'Naive GPU (1 thread/row)',
      launchConfig: 'grid=1, block=256',
      avgMs: 0.009268,
      avgUs: 9.268,
      gflops: 0.276656,
      effectiveBwGBs: 1.7726,
      pctT4Peak: 0.5909,
      speedupVsCpu: 0.24,
      speedupVsNaive: 1.0,
      maxAbsErr: '1.953e-02',
      passed: true,
      nsysGpuAvgUs: 8.551,
      nsysGpuMinUs: 8.511,
      nsysGpuMaxUs: 8.768,
    },
    {
      id: 'opt1',
      shortName: 'Opt 1 (__ldg)',
      label: 'Opt 1: __ldg + __restrict__ + SM-aware block',
      launchConfig: 'grid=5, block=32',
      avgMs: 0.009462,
      avgUs: 9.462,
      gflops: 0.270986,
      effectiveBwGBs: 1.7363,
      pctT4Peak: 0.5788,
      speedupVsCpu: 0.23,
      speedupVsNaive: 0.98,
      maxAbsErr: '1.953e-02',
      passed: true,
      nsysGpuAvgUs: 8.815,
      nsysGpuMinUs: 8.799,
      nsysGpuMaxUs: 8.96,
    },
    {
      id: 'opt2',
      shortName: 'Opt 2 (Vector)',
      label: 'Opt 2: Vector CSR (sub-warp/row + shuffle)',
      launchConfig: 'TPR=16, grid=65, block=32',
      avgMs: 0.006206,
      avgUs: 6.206,
      gflops: 0.413122,
      effectiveBwGBs: 2.6469,
      pctT4Peak: 0.8823,
      speedupVsCpu: 0.36,
      speedupVsNaive: 1.49,
      maxAbsErr: '1.172e-02',
      passed: true,
      nsysGpuAvgUs: 5.422,
      nsysGpuMinUs: 5.375,
      nsysGpuMaxUs: 5.472,
    },
    {
      id: 'opt3',
      shortName: 'Opt 3 (Fused)',
      label: 'Opt 3: Fused adaptive binning + row sorting',
      launchConfig: 'short=121 (TPR=8), long=9, grid=40, block=32',
      avgMs: 0.005161,
      avgUs: 5.161,
      gflops: 0.496807,
      effectiveBwGBs: 3.1831,
      pctT4Peak: 1.061,
      speedupVsCpu: 0.43,
      speedupVsNaive: 1.8,
      maxAbsErr: '1.758e-02',
      passed: true,
      nsysGpuAvgUs: 4.288,
      nsysGpuMinUs: 4.224,
      nsysGpuMaxUs: 4.48,
    },
  ],
};

export const NSYS_API_SUMMARY: NsysApiRow[] = [
  {
    name: 'cudaMalloc',
    timePct: 94.7,
    totalTimeNs: 167853818,
    calls: 13,
    avgUs: 12911.8,
    medUs: 6.55,
    maxUs: 167610.8,
  },
  {
    name: 'cudaLaunchKernel',
    timePct: 3.9,
    totalTimeNs: 6828886,
    calls: 840,
    avgUs: 8.13,
    medUs: 6.59,
    maxUs: 458.48,
  },
  {
    name: 'cudaDeviceSynchronize',
    timePct: 0.4,
    totalTimeNs: 788854,
    calls: 8,
    avgUs: 98.61,
    medUs: 8.99,
    maxUs: 705.53,
  },
  {
    name: 'cudaMemcpy',
    timePct: 0.3,
    totalTimeNs: 443143,
    calls: 19,
    avgUs: 23.32,
    medUs: 18.79,
    maxUs: 126.44,
  },
  {
    name: 'cudaEventSynchronize',
    timePct: 0.2,
    totalTimeNs: 396052,
    calls: 8,
    avgUs: 49.51,
    medUs: 6.19,
    maxUs: 219.7,
  },
  {
    name: 'cudaFree',
    timePct: 0.2,
    totalTimeNs: 345418,
    calls: 13,
    avgUs: 26.57,
    medUs: 5.83,
    maxUs: 143.22,
  },
];

export function computeTotalBytes(rows: number, nnz: number): number {
  return 12 * nnz + 4 * (rows + 1) + 4 * rows;
}

export function computeEffectiveGflops(nnz: number, avgMs: number): number {
  if (avgMs <= 0) return 0;
  return (2 * nnz) / (avgMs * 1e-3 * 1e9);
}

export function computeEffectiveBandwidthGBs(
  rows: number,
  nnz: number,
  avgMs: number
): number {
  if (avgMs <= 0) return 0;
  const totalBytes = computeTotalBytes(rows, nnz);
  return totalBytes / (avgMs * 1e-3 * 1e9);
}

export function computePctPeakBandwidth(
  effectiveBwGBs: number,
  peakBwGBs = 300
): number {
  if (peakBwGBs <= 0) return 0;
  return (effectiveBwGBs / peakBwGBs) * 100;
}

export function computeSpeedup(baselineMs: number, candidateMs: number): number {
  if (candidateMs <= 0) return 0;
  return baselineMs / candidateMs;
}
