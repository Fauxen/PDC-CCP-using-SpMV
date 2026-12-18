import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FolderOpen,
  Pin,
  PinOff,
  X,
} from 'lucide-react';
import type { DriveItem } from '../types/drive';
import {
  formatDateTime,
  formatFileSize,
  getHumanFileType,
  isFolder,
} from '../utils/drive';
import { FileIcon } from './FileIcon';

interface InspectorPanelProps {
  item: DriveItem;
  isPinned: boolean;
  onClose: () => void;
  onOpenFolder: (folder: DriveItem) => void;
  onTogglePin: (folder: DriveItem) => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  item,
  isPinned,
  onClose,
  onOpenFolder,
  onTogglePin,
}) => {
  const [copiedField, setCopiedField] = useState<'id' | 'link' | null>(null);
  const folder = isFolder(item);

  useEffect(() => {
    setCopiedField(null);
  }, [item.id]);

  const handleCopy = async (value: string, field: 'id' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const ownerNames =
    item.owners
      ?.map((owner) => owner.displayName || owner.emailAddress)
      .filter(Boolean)
      .join(', ') || '—';

  return (
    <aside
      aria-label={`Details for ${item.name}`}
      className="w-full lg:w-80 xl:w-96 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="mt-0.5">
            <FileIcon mimeType={item.mimeType} className="h-5 w-5 shrink-0" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 break-words leading-snug">
              {item.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {getHumanFileType(item.mimeType)}
              {item.starred ? ' · Starred' : ''}
              {item.shared ? ' · Shared' : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close details panel"
          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap gap-2">
        {folder && (
          <button
            type="button"
            onClick={() => onOpenFolder(item)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Open Directory
          </button>
        )}

        {folder && (
          <button
            type="button"
            onClick={() => onTogglePin(item)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {isPinned ? (
              <>
                <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                Unpin
              </>
            ) : (
              <>
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                Pin Folder
              </>
            )}
          </button>
        )}

        {item.webViewLink && (
          <a
            href={item.webViewLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Open in Drive
          </a>
        )}
      </div>

      {/* Metadata Fields */}
      <div className="px-5 py-5 overflow-y-auto flex-1">
        <h3 className="text-xs font-semibold text-slate-900 mb-3">
          Metadata
        </h3>

        <dl className="space-y-4 text-xs">
          <div>
            <dt className="text-slate-500">Item ID</dt>
            <dd className="mt-1 flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5">
              <span className="font-mono text-slate-800 truncate" title={item.id}>
                {item.id}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(item.id, 'id')}
                aria-label={`Copy ID for ${item.name}`}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1"
              >
                {copiedField === 'id' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </dd>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-slate-500">Type</dt>
              <dd className="mt-0.5 text-slate-900 font-medium">
                {getHumanFileType(item.mimeType)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Size</dt>
              <dd className="mt-0.5 text-slate-900 font-medium tabular-nums">
                {folder ? 'Directory' : formatFileSize(item.size)}
              </dd>
            </div>
          </div>

          <div>
            <dt className="text-slate-500">MIME Type</dt>
            <dd className="mt-0.5 font-mono text-slate-700 break-all">
              {item.mimeType}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">Last Modified</dt>
            <dd className="mt-0.5 text-slate-900 tabular-nums">
              {formatDateTime(item.modifiedTime)}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">Created</dt>
            <dd className="mt-0.5 text-slate-900 tabular-nums">
              {formatDateTime(item.createdTime)}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">Owner</dt>
            <dd className="mt-0.5 text-slate-900 break-words">{ownerNames}</dd>
          </div>

          <div>
            <dt className="text-slate-500">Sharing</dt>
            <dd className="mt-0.5 text-slate-900">
              {item.shared ? 'Shared with others' : 'Private'}
            </dd>
          </div>

          {item.description && (
            <div>
              <dt className="text-slate-500">Description</dt>
              <dd className="mt-0.5 text-slate-700 leading-relaxed whitespace-pre-wrap">
                {item.description}
              </dd>
            </div>
          )}

          {item.webViewLink && (
            <div>
              <dt className="text-slate-500">Drive Link</dt>
              <dd className="mt-1 flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5">
                <span
                  className="font-mono text-slate-700 truncate"
                  title={item.webViewLink}
                >
                  {item.webViewLink}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(item.webViewLink!, 'link')}
                  aria-label={`Copy Drive link for ${item.name}`}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1"
                >
                  {copiedField === 'link' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </aside>
  );
};
