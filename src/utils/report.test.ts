import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BENCHMARK_RESULTS,
  computeEffectiveBandwidthGBs,
  computeEffectiveGflops,
  computePctPeakBandwidth,
  computeSpeedup,
  computeTotalBytes,
  MATRIX_STATS,
  PROJECT_META,
} from '../data/reportData';
import { generateLatexReport } from './latexGenerator';
import {
  generateGitignore,
  generateGithubReadme,
  generateMakefile,
  GITHUB_REPO_MANIFEST,
} from './githubRepoGenerator';

test('reportData SpMV metric formulas match C++ spmv_common.h outputs', () => {
  const abb = MATRIX_STATS.abb313;
  assert.equal(computeTotalBytes(abb.rows, abb.nnz), 21192);

  const abbOpt2 = BENCHMARK_RESULTS.abb313.find((r) => r.id === 'opt2')!;
  const gflops = computeEffectiveGflops(abb.nnz, abbOpt2.avgMs);
  const bw = computeEffectiveBandwidthGBs(abb.rows, abb.nnz, abbOpt2.avgMs);
  const pct = computePctPeakBandwidth(bw, 300);

  assert.ok(Math.abs(gflops - abbOpt2.gflops) < 2e-4);
  assert.ok(Math.abs(bw - abbOpt2.effectiveBwGBs) < 2e-3);
  assert.ok(Math.abs(pct - abbOpt2.pctT4Peak) < 2e-3);

  const arc = MATRIX_STATS.arc130;
  assert.equal(computeTotalBytes(arc.rows, arc.nnz), 16428);

  const arcNaive = BENCHMARK_RESULTS.arc130.find((r) => r.id === 'naive')!;
  const arcOpt3 = BENCHMARK_RESULTS.arc130.find((r) => r.id === 'opt3')!;
  assert.ok(Math.abs(computeSpeedup(arcNaive.avgMs, arcOpt3.avgMs) - 1.8) < 0.01);
});

test('generateLatexReport produces valid single-column Overleaf LaTeX with all required assets and metrics', () => {
  const tex = generateLatexReport();

  assert.match(tex, /\\documentclass\[11pt,a4paper\]\{article\}/);
  assert.doesNotMatch(tex, /twocolumn/i);
  assert.doesNotMatch(tex, /INSERT VALUE/i);
  assert.ok(tex.includes('\\begin{document}'));
  assert.ok(tex.includes('\\end{document}'));
  assert.ok(tex.includes('umt_logo.png'));
  assert.ok(tex.includes(PROJECT_META.githubUrl));
  assert.ok(tex.includes('F2023376385'));
  assert.ok(tex.includes('F2022376003'));
  // Exact benchmark numbers
  assert.ok(tex.includes('3.215'));
  assert.ok(tex.includes('5.161'));
  assert.ok(tex.includes('12.57'));
  assert.ok(tex.includes('2.509'));
  assert.ok(tex.includes('4.288'));
  assert.ok(tex.includes('68{,}246.69'));
});

test('GitHub repository generators include target repo URL, sm_75 flags, and all 12 source files', () => {
  const readme = generateGithubReadme();
  const makefile = generateMakefile();
  const gitignore = generateGitignore();

  assert.ok(readme.includes('https://github.com/Fauxen/PDC-CCP-using-SpMV'));
  assert.ok(readme.includes('HB/abb313'));
  assert.ok(readme.includes('HB/arc130'));
  assert.ok(makefile.includes('-arch=sm_75'));
  assert.ok(makefile.includes('spmv_gpu_optimized'));
  assert.ok(gitignore.includes('*.nsys-rep'));
  assert.ok(gitignore.includes('*.bin'));

  const srcCount = GITHUB_REPO_MANIFEST.filter((f) => f.category === 'src').length;
  assert.equal(srcCount, 12);
});
