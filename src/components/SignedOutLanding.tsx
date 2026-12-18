import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderSearch,
  Lock,
} from 'lucide-react';
import { GoogleSignInButton } from './GoogleSignInButton';
import { extractFolderIdFromInput } from '../utils/drive';

interface SignedOutLandingProps {
  onSignIn: (initialFolderId?: string) => void;
  isSigningIn: boolean;
  notice: string | null;
}

export const SignedOutLanding: React.FC<SignedOutLandingProps> = ({
  onSignIn,
  isSigningIn,
  notice,
}) => {
  const [folderInput, setFolderInput] = useState('');
  const [folderValidationError, setFolderValidationError] = useState<string | null>(
    null
  );
  const [parsedFolderId, setParsedFolderId] = useState<string | null>(null);
  const [showSecurityDetails, setShowSecurityDetails] = useState(false);

  const handleFolderInputChange = (value: string) => {
    setFolderInput(value);
    if (!value.trim()) {
      setFolderValidationError(null);
      setParsedFolderId(null);
      return;
    }

    const parsed = extractFolderIdFromInput(value);
    if (parsed.ok) {
      setFolderValidationError(null);
      setParsedFolderId(parsed.folderId);
    } else {
      setParsedFolderId(null);
      setFolderValidationError(parsed.error);
    }
  };

  const handleConnectClick = () => {
    if (folderInput.trim()) {
      const parsed = extractFolderIdFromInput(folderInput);
      if (!parsed.ok) {
        setFolderValidationError(parsed.error);
        return;
      }
      onSignIn(parsed.folderId);
      return;
    }
    onSignIn();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Drive Directory Explorer
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#setup-steps"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Setup Guide
            </a>
            <a
              href="#supported-links"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Folder Links
            </a>
            <a
              href="#access-scope"
              onClick={() => setShowSecurityDetails(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Read-Only Access
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="#connect-panel"
              className="px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 border border-slate-300 bg-white rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Connect Account
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-12 items-stretch">
          {/* Primary Connect Column */}
          <section
            id="connect-panel"
            aria-labelledby="connect-heading"
            className="lg:col-span-7 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8 lg:p-10"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 mb-3">
                Google Drive Integration · Read-only metadata access
              </p>

              <h1
                id="connect-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight text-balance max-w-xl"
              >
                Connect your Google Drive to inspect any directory
              </h1>

              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                Sign in with your Google account to browse folders, jump straight
                to a specific directory by URL or Folder ID, filter items by type,
                and export clean folder listings.
              </p>

              {/* Optional Pre-Sign-In Target Folder Input */}
              <div id="supported-links" className="mt-8 pt-6 border-t border-slate-200">
                <label
                  htmlFor="initial-folder-input"
                  className="block text-sm font-medium text-slate-800"
                >
                  Optional: Start in a specific directory
                </label>
                <p className="mt-1 text-xs text-slate-500">
                  Paste a Google Drive folder URL (for example{' '}
                  <span className="font-mono text-slate-700">
                    drive.google.com/drive/folders/1AbC...
                  </span>
                  ) or raw folder ID. Leave blank to open My Drive.
                </p>

                <div className="mt-3 relative">
                  <FolderSearch
                    className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="initial-folder-input"
                    type="text"
                    value={folderInput}
                    onChange={(e) => handleFolderInputChange(e.target.value)}
                    placeholder="https://drive.google.com/drive/folders/... or Folder ID"
                    aria-invalid={Boolean(folderValidationError)}
                    aria-describedby="folder-input-feedback"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      folderValidationError
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                        : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
                    }`}
                  />
                </div>

                <div
                  id="folder-input-feedback"
                  className="mt-2 min-h-[20px] text-xs"
                  aria-live="polite"
                >
                  {folderValidationError ? (
                    <span className="flex items-start gap-1.5 text-red-700 leading-relaxed">
                      <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{folderValidationError}</span>
                    </span>
                  ) : parsedFolderId ? (
                    <span className="flex items-start gap-1.5 text-emerald-700 leading-relaxed">
                      <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>
                        Ready to open folder ID{' '}
                        <span className="font-mono font-medium break-all">
                          {parsedFolderId}
                        </span>{' '}
                        after sign-in.
                      </span>
                    </span>
                  ) : (
                    <span className="text-slate-500">
                      You can also switch folders or paste links anytime after signing in.
                    </span>
                  )}
                </div>
              </div>

              {/* Primary Sign-In Action */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <GoogleSignInButton
                  onClick={handleConnectClick}
                  isLoading={isSigningIn}
                />
                <span className="text-xs text-slate-500">
                  Opens Google sign-in in a secure pop-up window.
                </span>
              </div>

              {notice && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle
                    className="h-4 w-4 text-red-600 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{notice}</span>
                </div>
              )}
            </div>

            {/* Expandable Security & Scope Transparency Disclosure */}
            <div id="access-scope" className="mt-8 pt-5 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowSecurityDetails((prev) => !prev)}
                aria-expanded={showSecurityDetails}
                className="w-full flex items-center justify-between text-left text-sm font-medium text-slate-700 hover:text-slate-900 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
              >
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  How read-only Google Drive access works
                </span>
                {showSecurityDetails ? (
                  <ChevronUp className="h-4 w-4 text-slate-500" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                )}
              </button>

              {showSecurityDetails && (
                <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs border-t border-slate-100 pt-4">
                  <div>
                    <dt className="text-slate-500">Requested Service</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      Google Drive API v3
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Permission Scope</dt>
                    <dd className="mt-0.5 font-mono text-slate-900 break-all">
                      drive.metadata.readonly
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">What is readable</dt>
                    <dd className="mt-0.5 text-slate-700">
                      File & folder names, IDs, types, sizes, owners, timestamps, and Drive links.
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">What stays protected</dt>
                    <dd className="mt-0.5 text-slate-700">
                      Cannot edit, create, upload, delete files, or download private file contents. Tokens live in memory only.
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          </section>

          {/* Guided Setup Walkthrough Column */}
          <aside
            id="setup-steps"
            aria-labelledby="guide-heading"
            className="lg:col-span-5 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <div>
              <h2
                id="guide-heading"
                className="text-lg font-semibold text-slate-900"
              >
                Guided setup in three steps
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Your Google Drive integration is configured and ready. Follow
                these steps to list files from any folder.
              </p>

              <ol className="mt-7 space-y-6">
                <li className="border-t border-slate-100 pt-5 first:border-t-0 first:pt-0">
                  <p className="text-sm font-semibold text-slate-900">
                    01. Connect your Google account
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Click <strong className="font-medium text-slate-900">Sign in with Google</strong>{' '}
                    and approve read-only Drive metadata permission. Your access token
                    remains strictly in memory and clears when you sign out or reload.
                  </p>
                </li>

                <li className="border-t border-slate-100 pt-5">
                  <p className="text-sm font-semibold text-slate-900">
                    02. Open a specific directory
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Navigate through My Drive, Shared with me, or Starred folders—or
                    paste any Google Drive folder link or ID into the directory bar
                    to jump directly into that folder.
                  </p>
                </li>

                <li className="border-t border-slate-100 pt-5">
                  <p className="text-sm font-semibold text-slate-900">
                    03. Inspect metadata and export
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Filter by folders, documents, or media, sort by name, date, or
                    size, pin frequently checked directories, and copy or export the
                    folder listing as CSV or JSON.
                  </p>
                </li>
              </ol>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-200 text-xs text-slate-500 space-y-1.5">
              <p className="font-medium text-slate-700">Where to find a Folder ID</p>
              <p className="leading-relaxed">
                Open any folder in Google Drive and copy the address bar URL. The
                string after{' '}
                <span className="font-mono text-slate-700">/folders/</span> is the
                directory ID.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
