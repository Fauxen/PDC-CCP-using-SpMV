import JSZip from 'jszip';
import { generateLatexReport } from './latexGenerator';
import {
  generateGitignore,
  generateGithubReadme,
  generateMakefile,
  GITHUB_REPO_MANIFEST,
} from './githubRepoGenerator';

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(blob, filename);
}

export function getGeneratedRepoFileContent(path: string): string | null {
  switch (path) {
    case 'README.md':
      return generateGithubReadme();
    case 'Makefile':
      return generateMakefile();
    case '.gitignore':
      return generateGitignore();
    case 'report/main.tex':
      return generateLatexReport();
    default:
      return null;
  }
}

export async function downloadOverleafZip(): Promise<void> {
  const zip = new JSZip();
  zip.file('main.tex', generateLatexReport());

  const logoRes = await fetch('/github_repo/report/umt_logo.png');
  if (!logoRes.ok) {
    throw new Error('Could not load official UMT logo asset.');
  }
  const logoBuffer = await logoRes.arrayBuffer();
  zip.file('umt_logo.png', logoBuffer);

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerBlobDownload(blob, 'PDC-CCP-Group3-Overleaf.zip');
}

export async function downloadGithubRepoZip(): Promise<void> {
  const zip = new JSZip();

  for (const entry of GITHUB_REPO_MANIFEST) {
    if (entry.kind === 'generated') {
      const content = getGeneratedRepoFileContent(entry.path);
      if (content !== null) {
        zip.file(entry.path, content);
      }
    } else if (entry.assetUrl) {
      const res = await fetch(entry.assetUrl);
      if (!res.ok) {
        throw new Error(`Failed to fetch repository asset: ${entry.path}`);
      }
      const buffer = await res.arrayBuffer();
      zip.file(entry.path, buffer);
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerBlobDownload(blob, 'PDC-CCP-using-SpMV-github.zip');
}
