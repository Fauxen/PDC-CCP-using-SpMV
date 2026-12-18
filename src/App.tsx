/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { FileArchive } from 'lucide-react';
import { ReportPreview } from './components/ReportPreview';
import { OverleafTab } from './components/OverleafTab';
import { GithubRepoTab } from './components/GithubRepoTab';
import { DriveExplorerTab } from './components/DriveExplorerTab';
import { downloadOverleafZip } from './utils/bundleDownloader';

type ActiveTab = 'report' | 'overleaf' | 'github' | 'drive';

const NAV_TABS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'report', label: 'Report Preview' },
  { id: 'overleaf', label: 'Overleaf LaTeX' },
  { id: 'github', label: 'GitHub Repo' },
  { id: 'drive', label: 'Drive Explorer' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('report');
  const [isDownloadingOverleaf, setIsDownloadingOverleaf] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const handleDownloadOverleafZip = async () => {
    setIsDownloadingOverleaf(true);
    setDownloadError(null);
    try {
      await downloadOverleafZip();
    } catch (err: unknown) {
      setDownloadError(
        err instanceof Error ? err.message : 'Unable to build Overleaf ZIP.'
      );
    } finally {
      setIsDownloadingOverleaf(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-slate-900 flex flex-col">
      {/* 3-Zone Top Navigation Bar (Hidden in Print) */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#1B3B7B]" aria-hidden="true" />
            <span className="text-sm font-bold tracking-tight text-slate-950 whitespace-nowrap">
              PDC CCP · Group 3
            </span>
          </div>

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-4 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1B3B7B] text-[#1B3B7B]'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={handleDownloadOverleafZip}
            disabled={isDownloadingOverleaf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1B3B7B] rounded-md hover:bg-[#152f63] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileArchive className="w-3.5 h-3.5" aria-hidden="true" />
            {isDownloadingOverleaf ? 'Packaging…' : 'Download Overleaf ZIP'}
          </button>
        </div>

        {/* Mobile Tab Strip (cleanly scrollable, zero page overflow) */}
        <nav
          aria-label="Mobile sections"
          className="md:hidden border-t border-slate-100 px-3 flex items-center gap-1 overflow-x-auto"
        >
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`px-3 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1B3B7B] text-[#1B3B7B]'
                    : 'border-transparent text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {downloadError && (
        <div
          role="alert"
          className="no-print max-w-5xl mx-auto mt-4 px-4 py-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md"
        >
          {downloadError}
        </div>
      )}

      {activeTab === 'drive' ? (
        <div className="flex-1">
          <DriveExplorerTab />
        </div>
      ) : (
        <main className="flex-1">
          {activeTab === 'report' && <ReportPreview />}
          {activeTab === 'overleaf' && (
            <OverleafTab
              onDownloadOverleafZip={handleDownloadOverleafZip}
              isDownloadingOverleaf={isDownloadingOverleaf}
            />
          )}
          {activeTab === 'github' && <GithubRepoTab />}
        </main>
      )}
    </div>
  );
}
