import { useState } from 'react';
import { BENCHMARK_RESULTS, MATRIX_STATS } from '../data/reportData';

export function RowDistributionChart() {
  const abbBars = MATRIX_STATS.abb313.histogram;
  const arcBuckets = [
    { label: '1–5', count: 106, isLong: false },
    { label: '12–17', count: 10, isLong: false },
    { label: '22', count: 5, isLong: false },
    { label: '33–37', count: 4, isLong: true },
    { label: '58', count: 4, isLong: true },
    { label: '124', count: 1, isLong: true },
  ];

  const chartHeight = 148;
  const abbMax = 250;
  const arcMax = 115;

  return (
    <figure className="my-8 border border-slate-200 rounded-lg bg-slate-50/50 p-5 break-inside-avoid">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Regular: abb313 */}
        <div>
          <div className="flex items-baseline justify-between mb-3">
            <h4 className="text-sm font-semibold text-slate-900">
              HB/abb313 — Regular (Skew 1.21)
            </h4>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              313 rows · max 6
            </span>
          </div>
          <svg
            viewBox="0 0 340 198"
            className="w-full h-auto"
            role="img"
            aria-label="Row length histogram for HB/abb313 showing 232 rows of length 5 and 54 rows of length 6"
          >
            {/* Horizontal grid lines */}
            {[0, 50, 100, 150, 200, 250].map((tick) => {
              const y = 16 + chartHeight - (tick / abbMax) * chartHeight;
              return (
                <g key={tick}>
                  <line
                    x1="36"
                    y1={y}
                    x2="328"
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x="30"
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-500 text-[9.5px] font-mono"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            {/* Axes */}
            <line x1="36" y1="16" x2="36" y2="164" stroke="#94A3B8" strokeWidth="1" />
            <line x1="36" y1="164" x2="328" y2="164" stroke="#94A3B8" strokeWidth="1" />

            {abbBars.map((bar, i) => {
              const slotW = (328 - 44) / abbBars.length;
              const barW = 28;
              const x = 44 + i * slotW + (slotW - barW) / 2;
              const h = Math.max(2, (bar.count / abbMax) * chartHeight);
              const y = 164 - h;
              return (
                <g key={bar.len}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx="2"
                    fill="#1B3B7B"
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 4}
                    textAnchor="middle"
                    className="fill-slate-700 text-[10px] font-mono font-medium"
                  >
                    {bar.count}
                  </text>
                  <text
                    x={x + barW / 2}
                    y="178"
                    textAnchor="middle"
                    className="fill-slate-600 text-[10px] font-mono"
                  >
                    {bar.len}
                  </text>
                </g>
              );
            })}
            <text
              x="182"
              y="194"
              textAnchor="middle"
              className="fill-slate-500 text-[10px]"
            >
              Non-zeros per row (nnz/row)
            </text>
          </svg>
        </div>

        {/* Irregular: arc130 */}
        <div>
          <div className="flex items-baseline justify-between mb-3">
            <h4 className="text-sm font-semibold text-slate-900">
              HB/arc130 — Irregular (Skew 12.57)
            </h4>
            <span className="text-xs font-mono text-amber-800 tabular-nums">
              9 rows &gt; 32 (38.8% NNZ)
            </span>
          </div>
          <svg
            viewBox="0 0 340 198"
            className="w-full h-auto"
            role="img"
            aria-label="Row length histogram for HB/arc130 showing 106 short rows of length 1 to 5 and a heavy tail of 9 long rows up to length 124"
          >
            {[0, 25, 50, 75, 100].map((tick) => {
              const y = 16 + chartHeight - (tick / arcMax) * chartHeight;
              return (
                <g key={tick}>
                  <line
                    x1="36"
                    y1={y}
                    x2="328"
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x="30"
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-500 text-[9.5px] font-mono"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            <line x1="36" y1="16" x2="36" y2="164" stroke="#94A3B8" strokeWidth="1" />
            <line x1="36" y1="164" x2="328" y2="164" stroke="#94A3B8" strokeWidth="1" />

            {/* Threshold divider between <=32 and >32 */}
            <line
              x1="186"
              y1="20"
              x2="186"
              y2="164"
              stroke="#B45309"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text
              x="257"
              y="32"
              textAnchor="middle"
              className="fill-amber-800 text-[9.5px] font-medium"
            >
              Long-row bin (&gt; 32 NNZ)
            </text>

            {arcBuckets.map((bar, i) => {
              const slotW = (328 - 44) / arcBuckets.length;
              const barW = 28;
              const x = 44 + i * slotW + (slotW - barW) / 2;
              const h = Math.max(3, (bar.count / arcMax) * chartHeight);
              const y = 164 - h;
              return (
                <g key={bar.label}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx="2"
                    fill={bar.isLong ? '#B45309' : '#0F766E'}
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 4}
                    textAnchor="middle"
                    className="fill-slate-700 text-[10px] font-mono font-medium"
                  >
                    {bar.count}
                  </text>
                  <text
                    x={x + barW / 2}
                    y="178"
                    textAnchor="middle"
                    className="fill-slate-600 text-[9.5px] font-mono"
                  >
                    {bar.label}
                  </text>
                </g>
              );
            })}
            <text
              x="182"
              y="194"
              textAnchor="middle"
              className="fill-slate-500 text-[10px]"
            >
              Non-zeros per row bucket (nnz/row)
            </text>
          </svg>
        </div>
      </div>

      <figcaption className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
        <strong className="text-slate-900">Figure 1.</strong> Row-length distributions for{' '}
        <code className="font-mono text-[11px]">HB/abb313</code> (left) and{' '}
        <code className="font-mono text-[11px]">HB/arc130</code> (right).{' '}
        <code className="font-mono text-[11px]">abb313</code> is tightly concentrated at 5–6 NNZ/row
        (91.4% of rows), whereas <code className="font-mono text-[11px]">arc130</code> combines 105
        length-5 rows with 9 long rows exceeding 32 NNZ (amber, max 124) that carry 38.8% of total
        work.
      </figcaption>
    </figure>
  );
}

export function ArchitectureDiagram() {
  return (
    <figure className="my-8 border border-slate-200 rounded-lg bg-slate-50/50 p-5 break-inside-avoid">
      <svg
        viewBox="0 0 760 220"
        className="w-full h-auto"
        role="img"
        aria-label="Diagram comparing Naive GPU, Opt 2 Vector CSR, and Opt 3 Fused Adaptive Row Binning kernel architectures"
      >
        {/* Left: Naive & Opt 1 */}
        <rect
          x="10"
          y="16"
          width="224"
          height="188"
          rx="6"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        <rect x="10" y="16" width="224" height="30" rx="6" fill="#F1F5F9" />
        <rect x="10" y="38" width="224" height="8" fill="#F1F5F9" />
        <text x="122" y="36" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">
          Naive &amp; Opt 1 (1 Thread / Row)
        </text>

        {/* Thread lane bars showing divergence */}
        {[
          { label: 'T0 · r=18 (5)', w: 22, fill: '#94A3B8' },
          { label: 'T1 · r=19 (124)', w: 124, fill: '#B45309' },
          { label: 'T2 · r=20 (5)', w: 22, fill: '#94A3B8' },
          { label: 'T3 · r=21 (5)', w: 22, fill: '#94A3B8' },
        ].map((lane, idx) => (
          <g key={lane.label} transform={`translate(22, ${62 + idx * 24})`}>
            <text x="0" y="11" className="fill-slate-600 text-[9.5px] font-mono">
              {lane.label}
            </text>
            <rect x="86" y="2" width={lane.w * 0.88} height="11" rx="2" fill={lane.fill} />
            {lane.w < 40 && (
              <rect
                x={86 + lane.w * 0.88 + 2}
                y="2"
                width={(124 - lane.w) * 0.88 - 2}
                height="11"
                rx="2"
                fill="#FEF3C7"
                stroke="#F59E0B"
                strokeDasharray="2 2"
                strokeWidth="0.7"
              />
            )}
          </g>
        ))}
        <text x="122" y="175" textAnchor="middle" className="fill-amber-800 text-[10px] font-medium">
          31 warp lanes idle waiting on row 19
        </text>
        <text x="122" y="191" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
          Strided CSR reads · 1–10 blocks on 40 SMs
        </text>

        {/* Arrow 1 */}
        <path d="M 240 110 L 260 110" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="260,106 268,110 260,114" fill="#64748B" />

        {/* Middle: Opt 2 Vector CSR */}
        <rect
          x="268"
          y="16"
          width="224"
          height="188"
          rx="6"
          fill="#FFFFFF"
          stroke="#99F6E4"
          strokeWidth="1.4"
        />
        <rect x="268" y="16" width="224" height="30" rx="6" fill="#F0FDFA" />
        <rect x="268" y="38" width="224" height="8" fill="#F0FDFA" />
        <text x="380" y="36" textAnchor="middle" className="fill-teal-900 text-[12px] font-semibold">
          Opt 2: Vector CSR (Sub-Warp)
        </text>

        {/* Coalesced lanes */}
        <text x="282" y="68" className="fill-slate-600 text-[10px]">
          TPR = 8 (abb313) or 16 (arc130)
        </text>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((lane) => (
          <g key={lane} transform={`translate(${282 + lane * 24.5}, 78)`}>
            <rect width="20" height="22" rx="3" fill="#0F766E" />
            <text x="10" y="14" textAnchor="middle" className="fill-white text-[8.5px] font-mono">
              L{lane}
            </text>
          </g>
        ))}
        <text x="380" y="116" textAnchor="middle" className="fill-teal-800 text-[9.5px] font-mono">
          j = start + lane; j &lt; end; j += TPR
        </text>
        <rect
          x="292"
          y="126"
          width="176"
          height="26"
          rx="4"
          fill="#CCFBF1"
          stroke="#0F766E"
          strokeWidth="0.9"
        />
        <text x="380" y="142" textAnchor="middle" className="fill-teal-950 text-[10px] font-mono font-medium">
          __shfl_down_sync() Reduction
        </text>
        <text x="380" y="175" textAnchor="middle" className="fill-teal-800 text-[10px] font-medium">
          Coalesced loads · zero shared mem
        </text>
        <text x="380" y="191" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
          Best on abb313: 3.215 µs (2.509 µs nsys)
        </text>

        {/* Arrow 2 */}
        <path d="M 498 110 L 518 110" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="518,106 526,110 518,114" fill="#64748B" />

        {/* Right: Opt 3 Fused Adaptive Binning */}
        <rect
          x="526"
          y="16"
          width="224"
          height="188"
          rx="6"
          fill="#FFFFFF"
          stroke="#BFDBFE"
          strokeWidth="1.4"
        />
        <rect x="526" y="16" width="224" height="30" rx="6" fill="#EFF6FF" />
        <rect x="526" y="38" width="224" height="8" fill="#EFF6FF" />
        <text x="638" y="36" textAnchor="middle" className="fill-blue-950 text-[12px] font-semibold">
          Opt 3: Fused Adaptive Binning
        </text>

        {/* Long bin block */}
        <rect
          x="540"
          y="58"
          width="196"
          height="42"
          rx="4"
          fill="#FEF3C7"
          stroke="#B45309"
          strokeWidth="1"
        />
        <text x="638" y="75" textAnchor="middle" className="fill-amber-950 text-[10px] font-semibold">
          Long-Row Blocks (len &gt; 32)
        </text>
        <text x="638" y="91" textAnchor="middle" className="fill-amber-900 text-[9.5px] font-mono">
          1 full warp (32 lanes)/row · desc. sorted
        </text>

        {/* Short bin block */}
        <rect
          x="540"
          y="110"
          width="196"
          height="42"
          rx="4"
          fill="#DBEAFE"
          stroke="#1B3B7B"
          strokeWidth="1"
        />
        <text x="638" y="127" textAnchor="middle" className="fill-blue-950 text-[10px] font-semibold">
          Short-Row Blocks (len &le; 32)
        </text>
        <text x="638" y="143" textAnchor="middle" className="fill-blue-900 text-[9.5px] font-mono">
          Sub-warp TPR=8/row · desc. sorted
        </text>

        <text x="638" y="175" textAnchor="middle" className="fill-blue-950 text-[10px] font-medium">
          Single launch · CSR arrays untouched
        </text>
        <text x="638" y="191" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
          Best on arc130: 5.161 µs (4.288 µs nsys)
        </text>
      </svg>

      <figcaption className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
        <strong className="text-slate-900">Figure 2.</strong> Progression of CSR-only CUDA SpMV
        kernels: from warp-divergent scalar execution (Naive / Opt 1) to register-only sub-warp
        reductions (Opt 2) and single-launch block-uniform adaptive binning (Opt 3) using lightweight
        row-index lists without mutating <code className="font-mono text-[11px]">row_ptr</code>,{' '}
        <code className="font-mono text-[11px]">col_idx</code>, or{' '}
        <code className="font-mono text-[11px]">val</code>.
      </figcaption>
    </figure>
  );
}

export function PerformanceCharts() {
  const [timingSource, setTimingSource] = useState<'cudaEvent' | 'nsys'>('cudaEvent');

  const abbRows = BENCHMARK_RESULTS.abb313;
  const arcRows = BENCHMARK_RESULTS.arc130;

  const latencyRows =
    timingSource === 'cudaEvent'
      ? abbRows.map((r, i) => ({
          label: r.shortName,
          abb: r.avgUs,
          arc: arcRows[i].avgUs,
        }))
      : abbRows
          .filter((r) => r.nsysGpuAvgUs !== null)
          .map((r) => {
            const arcMatch = arcRows.find((a) => a.id === r.id)!;
            return {
              label: r.shortName,
              abb: r.nsysGpuAvgUs!,
              arc: arcMatch.nsysGpuAvgUs!,
            };
          });

  const maxLatency = 10.5;
  const maxBw = 8.5;
  const plotH = 160;

  return (
    <figure className="my-8 border border-slate-200 rounded-lg bg-slate-50/50 p-5 break-inside-avoid">
      {/* Header + Timing Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-200">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">
            Execution Latency &amp; Effective Memory Bandwidth (NVIDIA Tesla T4)
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Toggle between standalone <code className="font-mono">cudaEvent</code> wall time and
            pure GPU execution time from Nsight Systems.
          </p>
        </div>

        <div
          className="inline-flex rounded-md border border-slate-300 bg-white p-0.5 no-print"
          role="group"
          aria-label="Timing measurement source"
        >
          <button
            type="button"
            onClick={() => setTimingSource('cudaEvent')}
            aria-pressed={timingSource === 'cudaEvent'}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              timingSource === 'cudaEvent'
                ? 'bg-[#1B3B7B] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            cudaEvent (Wall)
          </button>
          <button
            type="button"
            onClick={() => setTimingSource('nsys')}
            aria-pressed={timingSource === 'nsys'}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              timingSource === 'nsys'
                ? 'bg-[#1B3B7B] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Nsight Systems (Pure GPU)
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mb-4 text-xs text-slate-700">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-xs bg-[#1B3B7B]" />
          HB/abb313 (Regular)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-xs bg-[#B45309]" />
          HB/arc130 (Irregular)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart A: Latency */}
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-2">
            (a) Average Execution Time (µs — lower is better)
          </p>
          <svg
            viewBox="0 0 380 218"
            className="w-full h-auto"
            role="img"
            aria-label={`Average execution time in microseconds using ${timingSource}`}
          >
            {[0, 2, 4, 6, 8, 10].map((tick) => {
              const y = 18 + plotH - (tick / maxLatency) * plotH;
              return (
                <g key={tick}>
                  <line x1="36" y1={y} x2="368" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                  <text
                    x="30"
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-500 text-[9.5px] font-mono"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            <line x1="36" y1="18" x2="36" y2="178" stroke="#94A3B8" strokeWidth="1" />
            <line x1="36" y1="178" x2="368" y2="178" stroke="#94A3B8" strokeWidth="1" />

            {latencyRows.map((row, idx) => {
              const groupW = (368 - 44) / latencyRows.length;
              const centerX = 44 + idx * groupW + groupW / 2;
              const barW = 20;
              const abbH = (row.abb / maxLatency) * plotH;
              const arcH = (row.arc / maxLatency) * plotH;
              return (
                <g key={row.label}>
                  <rect
                    x={centerX - barW - 2}
                    y={178 - abbH}
                    width={barW}
                    height={abbH}
                    rx="2"
                    fill="#1B3B7B"
                  />
                  <text
                    x={centerX - barW / 2 - 2}
                    y={174 - abbH}
                    textAnchor="middle"
                    className="fill-slate-700 text-[8.5px] font-mono"
                  >
                    {row.abb.toFixed(2)}
                  </text>

                  <rect
                    x={centerX + 2}
                    y={178 - arcH}
                    width={barW}
                    height={arcH}
                    rx="2"
                    fill="#B45309"
                  />
                  <text
                    x={centerX + barW / 2 + 2}
                    y={174 - arcH}
                    textAnchor="middle"
                    className="fill-slate-700 text-[8.5px] font-mono"
                  >
                    {row.arc.toFixed(2)}
                  </text>

                  <text
                    x={centerX}
                    y="194"
                    textAnchor="middle"
                    className="fill-slate-700 text-[9.5px] font-medium"
                  >
                    {row.label.replace(' Baseline', '')}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Chart B: Bandwidth */}
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-2">
            (b) Effective Memory Bandwidth (GB/s — higher is better)
          </p>
          <svg
            viewBox="0 0 380 218"
            className="w-full h-auto"
            role="img"
            aria-label="Effective memory bandwidth in GB per second for HB/abb313 and HB/arc130 across CPU and CUDA kernels"
          >
            {[0, 2, 4, 6, 8].map((tick) => {
              const y = 18 + plotH - (tick / maxBw) * plotH;
              return (
                <g key={tick}>
                  <line x1="36" y1={y} x2="368" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                  <text
                    x="30"
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-500 text-[9.5px] font-mono"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            <line x1="36" y1="18" x2="36" y2="178" stroke="#94A3B8" strokeWidth="1" />
            <line x1="36" y1="178" x2="368" y2="178" stroke="#94A3B8" strokeWidth="1" />

            {abbRows.map((row, idx) => {
              const arcRow = arcRows[idx];
              const groupW = (368 - 44) / abbRows.length;
              const centerX = 44 + idx * groupW + groupW / 2;
              const barW = 20;
              const abbH = (row.effectiveBwGBs / maxBw) * plotH;
              const arcH = (arcRow.effectiveBwGBs / maxBw) * plotH;
              return (
                <g key={row.id}>
                  <rect
                    x={centerX - barW - 2}
                    y={178 - abbH}
                    width={barW}
                    height={abbH}
                    rx="2"
                    fill="#1B3B7B"
                  />
                  <text
                    x={centerX - barW / 2 - 2}
                    y={174 - abbH}
                    textAnchor="middle"
                    className="fill-slate-700 text-[8.5px] font-mono"
                  >
                    {row.effectiveBwGBs.toFixed(2)}
                  </text>

                  <rect
                    x={centerX + 2}
                    y={178 - arcH}
                    width={barW}
                    height={arcH}
                    rx="2"
                    fill="#B45309"
                  />
                  <text
                    x={centerX + barW / 2 + 2}
                    y={174 - arcH}
                    textAnchor="middle"
                    className="fill-slate-700 text-[8.5px] font-mono"
                  >
                    {arcRow.effectiveBwGBs.toFixed(2)}
                  </text>

                  <text
                    x={centerX}
                    y="194"
                    textAnchor="middle"
                    className="fill-slate-700 text-[9.5px] font-medium"
                  >
                    {row.shortName.replace(' Baseline', '')}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <figcaption className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
        <strong className="text-slate-900">Figure 3.</strong> Tesla T4 SpMV performance across CPU
        and all four CUDA CSR kernels (5 warm-up + 100 timed runs).{' '}
        <strong className="text-slate-800">Opt 2 (Vector CSR)</strong> wins on regular{' '}
        <code className="font-mono text-[11px]">abb313</code> (3.215 µs wall / 2.509 µs pure GPU,
        beating CPU&apos;s 2.705 µs), while{' '}
        <strong className="text-slate-800">Opt 3 (Fused Binning)</strong> wins on irregular{' '}
        <code className="font-mono text-[11px]">arc130</code> (5.161 µs wall / 4.288 µs pure GPU —
        1.99&times; faster than Naive).
      </figcaption>
    </figure>
  );
}
