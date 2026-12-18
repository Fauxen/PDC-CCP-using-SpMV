import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileImage,
  FileText,
  FolderOpen,
  Terminal,
} from 'lucide-react';
import { PROJECT_META } from '../data/reportData';
import {
  GITHUB_REPO_MANIFEST,
  type RepoFileEntry,
} from '../utils/githubRepoGenerator';
import {
  downloadGithubRepoZip,
  downloadTextFile,
  getGeneratedRepoFileContent,
} from '../utils/bundleDownloader';

const CATEGORY_ORDER: Array<{
  key: RepoFileEntry['category'];
  label: string;
}> = [
  { key: 'root', label: 'Repository Root' },
  { key: 'report', label: 'report/' },
  { key: 'src', label: 'src/ (C++ & CUDA)' },
  { key: 'notebooks', label: 'notebooks/' },
  { key: 'data', label: 'data/ (SuiteSparse)' },
];

const GIT_PUSH_COMMANDS = `unzip PDC-CCP-using-SpMV-github.zip -d PDC-CCP-using-SpMV
cd PDC-CCP-using-SpMV
git init
git add .
git commit -m "Add CSR-only CUDA SpMV implementation, profiling notebook, and UMT report"
git branch -M main
git remote add origin ${PROJECT_META.githubUrl}.git
git push -u origin main`;

export function GithubRepoTab() {
  const [selectedPath, setSelectedPath] = useState<string>('README.md');
  const [fileContent, setFileContent] = useState<string>('');
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [copiedFile, setCopiedFile] = useState(false);
  const [copiedGit, setCopiedGit] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const selectedEntry = useMemo(
    () =>
      GITHUB_REPO_MANIFEST.find((item) => item.path === selectedPath) ??
      GITHUB_REPO_MANIFEST[0],
    [selectedPath]
  );

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);

    if (selectedEntry.kind === 'generated') {
      setFileContent(getGeneratedRepoFileContent(selectedEntry.path) ?? '');
      setIsLoadingFile(false);
      return;
    }

    if (selectedEntry.kind === 'binary-asset') {
      setFileContent('');
      setIsLoadingFile(false);
      return;
    }

    if (selectedEntry.assetUrl) {
      setIsLoadingFile(true);
      fetch(selectedEntry.assetUrl)
        .then(async (res) => {
          if (!res.ok) {
            throw new Error(`Could not load ${selectedEntry.path}`);
          }
          return res.text();
        })
        .then((text) => {
          if (!cancelled) {
            setFileContent(text);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setLoadError(
              err instanceof Error ? err.message : 'Unable to preview file.'
            );
          }
        })
        .finally(() => {
          if (!cancelled) {
            setIsLoadingFile(false);
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [selectedEntry]);

  const handleCopyFile = async () => {
    if (!fileContent) return;
    try {
      await navigator.clipboard.writeText(fileContent);
      setCopiedFile(true);
      window.setTimeout(() => setCopiedFile(false), 2000);
    } catch {
      setCopiedFile(false);
    }
  };

  const handleCopyGit = async () => {
    try {
      await navigator.clipboard.writeText(GIT_PUSH_COMMANDS);
      setCopiedGit(true);
      window.setTimeout(() => setCopiedGit(false), 2000);
    } catch {
      setCopiedGit(false);
    }
  };

  const handleDownloadRepoZip = async () => {
    setIsZipping(true);
    setZipError(null);
    try {
      await downloadGithubRepoZip();
    } catch (err: unknown) {
      setZipError(
        err instanceof Error ? err.message : 'Failed to package GitHub ZIP.'
      );
    } finally {
      setIsZipping(false);
    }
  };

  const isImageAsset = selectedEntry.path.endsWith('.png');

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Repository Header Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-xl font-bold text-slate-900">
              GitHub Repository Bundle — {PROJECT_META.githubSlug}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              All {GITHUB_REPO_MANIFEST.length} files structured cleanly for pushing directly to{' '}
              <a
                href={PROJECT_META.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-[#1B3B7B] underline underline-offset-2 hover:text-[#0F766E]"
              >
                {PROJECT_META.githubUrl}
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              , including <code className="font-mono text-xs">README.md</code>,{' '}
              <code className="font-mono text-xs">Makefile</code>,{' '}
              <code className="font-mono text-xs">.gitignore</code>, all 12 C++/CUDA source files,
              the Colab notebook, SuiteSparse archives, and the Overleaf report folder.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadRepoZip}
            disabled={isZipping}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B3B7B] rounded-md hover:bg-[#152f63] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
          >
            <Archive className="w-4 h-4" aria-hidden="true" />
            {isZipping ? 'Packaging 20 Files…' : 'Download GitHub Repo ZIP'}
          </button>
        </div>

        {zipError && (
          <p className="mt-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
            {zipError}
          </p>
        )}

        {/* Copyable Git Push Commands */}
        <div className="mt-5 pt-5 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
              <Terminal className="w-3.5 h-3.5 text-[#1B3B7B]" aria-hidden="true" />
              Push to GitHub in One Paste
            </span>
            <button
              type="button"
              onClick={handleCopyGit}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
            >
              {copiedGit ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Copied Commands
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Commands
                </>
              )}
            </button>
          </div>
          <pre className="p-3.5 bg-slate-950 text-slate-100 font-mono text-xs rounded-md overflow-x-auto leading-relaxed">
            <code>{GIT_PUSH_COMMANDS}</code>
          </pre>
        </div>
      </div>

      {/* File Tree + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Grouped File Tree */}
        <aside
          aria-label="Repository file tree"
          className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden"
        >
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <FolderOpen className="w-4 h-4 text-[#1B3B7B]" aria-hidden="true" />
              PDC-CCP-using-SpMV/
            </span>
            <span className="font-mono font-normal text-slate-500">
              {GITHUB_REPO_MANIFEST.length} files
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {CATEGORY_ORDER.map((group) => {
              const items = GITHUB_REPO_MANIFEST.filter(
                (entry) => entry.category === group.key
              );
              return (
                <div key={group.key} className="py-2">
                  <div className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {group.label}
                  </div>
                  <ul>
                    {items.map((entry) => {
                      const active = entry.path === selectedEntry.path;
                      const displayName = entry.path.includes('/')
                        ? entry.path.split('/').slice(1).join('/')
                        : entry.path;
                      return (
                        <li key={entry.path}>
                          <button
                            type="button"
                            onClick={() => setSelectedPath(entry.path)}
                            aria-current={active ? 'true' : undefined}
                            className={`w-full text-left px-4 py-1.5 text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#1B3B7B]/10 text-[#1B3B7B] font-semibold'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {entry.path.endsWith('.png') ? (
                              <FileImage className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            ) : entry.kind === 'binary-asset' ? (
                              <Archive className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            ) : entry.path.endsWith('.md') || entry.path.endsWith('.tex') ? (
                              <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            ) : (
                              <FileCode2 className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                            )}
                            <span className="truncate">{displayName}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right: File Preview */}
        <section
          aria-label="Selected repository file preview"
          className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden"
        >
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-mono font-semibold text-slate-900">
                {selectedEntry.path}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{selectedEntry.description}</p>
            </div>
            <div className="flex items-center gap-2">
              {selectedEntry.kind !== 'binary-asset' && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyFile}
                    disabled={!fileContent}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    {copiedFile ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        selectedEntry.path.split('/').pop() ?? 'file.txt',
                        fileContent
                      )
                    }
                    disabled={!fileContent}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Download
                  </button>
                </>
              )}
              {selectedEntry.kind === 'binary-asset' && selectedEntry.assetUrl && (
                <a
                  href={selectedEntry.assetUrl}
                  download={selectedEntry.path.split('/').pop()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download Asset
                </a>
              )}
            </div>
          </div>

          {isImageAsset && selectedEntry.assetUrl ? (
            <div className="p-10 flex flex-col items-center justify-center bg-slate-50/50">
              <img
                src={selectedEntry.assetUrl}
                alt="Official University of Management and Technology logo included in report/umt_logo.png"
                referrerPolicy="no-referrer"
                className="max-h-64 w-auto object-contain"
              />
              <p className="text-xs text-slate-500 mt-4 font-mono">
                report/umt_logo.png · Included automatically in both Overleaf and GitHub ZIPs
              </p>
            </div>
          ) : selectedEntry.kind === 'binary-asset' ? (
            <div className="p-10 text-center text-sm text-slate-600">
              <Archive className="w-8 h-8 text-slate-400 mx-auto mb-3" aria-hidden="true" />
              <p className="font-medium text-slate-800">{selectedEntry.path}</p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Compressed SuiteSparse Matrix Market archive included verbatim inside the GitHub
                repository ZIP and extracted automatically by{' '}
                <code className="font-mono">make data</code>.
              </p>
            </div>
          ) : isLoadingFile ? (
            <div className="p-8 text-xs text-slate-500">Loading file contents…</div>
          ) : loadError ? (
            <div className="p-8 text-xs text-red-700">{loadError}</div>
          ) : (
            <pre className="p-5 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto max-h-[540px] overflow-y-auto">
              <code>{fileContent}</code>
            </pre>
          )}
        </section>
      </div>
    </div>
  );
}
