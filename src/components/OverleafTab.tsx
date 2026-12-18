import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileArchive, FileCode2 } from 'lucide-react';
import { generateLatexReport } from '../utils/latexGenerator';
import { downloadTextFile } from '../utils/bundleDownloader';
import { PROJECT_META } from '../data/reportData';

interface OverleafTabProps {
  onDownloadOverleafZip: () => void;
  isDownloadingOverleaf: boolean;
}

export function OverleafTab({
  onDownloadOverleafZip,
  isDownloadingOverleaf,
}: OverleafTabProps) {
  const latexSource = useMemo(() => generateLatexReport(), []);
  const [copied, setCopied] = useState(false);

  const lineCount = useMemo(() => latexSource.split('\n').length, [latexSource]);
  const sizeKB = useMemo(
    () => (new Blob([latexSource]).size / 1024).toFixed(1),
    [latexSource]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(latexSource);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header & Primary Export Actions */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-xl font-bold text-slate-900">
              Single-Column Overleaf LaTeX Package
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Ready to upload directly to Overleaf and compile with{' '}
              <strong className="text-slate-800">pdfLaTeX</strong>. Uses a clean single-column A4
              layout (<code className="font-mono text-xs">11pt,a4paper</code>), official UMT seal (
              <code className="font-mono text-xs">umt_logo.png</code>), prominent clickable link to{' '}
              <code className="font-mono text-xs">{PROJECT_META.githubSlug}</code>, and native{' '}
              <code className="font-mono text-xs">pgfplots</code> /{' '}
              <code className="font-mono text-xs">tikz</code> vector figures with zero missing image
              dependencies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy main.tex
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile('main.tex', latexSource)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download main.tex
            </button>
            <button
              type="button"
              onClick={onDownloadOverleafZip}
              disabled={isDownloadingOverleaf}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B3B7B] rounded-md hover:bg-[#152f63] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <FileArchive className="w-3.5 h-3.5" aria-hidden="true" />
              {isDownloadingOverleaf ? 'Building ZIP…' : 'Download Overleaf ZIP'}
            </button>
          </div>
        </div>

        {/* Compact 3-Step Upload Guide */}
        <ol className="mt-5 pt-5 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
          <li>
            <span className="font-semibold text-slate-900 block mb-0.5">
              1. Download the Overleaf ZIP
            </span>
            Contains both <code className="font-mono">main.tex</code> and{' '}
            <code className="font-mono">umt_logo.png</code> in the root folder.
          </li>
          <li>
            <span className="font-semibold text-slate-900 block mb-0.5">
              2. Upload to Overleaf
            </span>
            In Overleaf, select <em>New Project → Upload Project</em> and choose{' '}
            <code className="font-mono">PDC-CCP-Group3-Overleaf.zip</code>.
          </li>
          <li>
            <span className="font-semibold text-slate-900 block mb-0.5">
              3. Compile with pdfLaTeX
            </span>
            Click <em>Recompile</em>—all tables, charts, and architecture diagrams render directly
            to vector PDF.
          </li>
        </ol>
      </div>

      {/* Source Viewer */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-2 font-mono font-medium text-slate-800">
            <FileCode2 className="w-4 h-4 text-[#1B3B7B]" aria-hidden="true" />
            <span>main.tex</span>
          </div>
          <div className="font-mono tabular-nums text-slate-500">
            {lineCount} lines · {sizeKB} KB · Single-column A4
          </div>
        </div>
        <pre className="p-5 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto max-h-[640px] overflow-y-auto">
          <code>{latexSource}</code>
        </pre>
      </div>
    </div>
  );
}
