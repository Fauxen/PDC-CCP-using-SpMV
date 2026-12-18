import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ExternalLink,
  FolderOpen,
  Info,
  Loader2,
} from 'lucide-react';
import type { DriveItem, SortDirection, SortField } from '../types/drive';
import {
  formatFileSize,
  formatShortDate,
  getHumanFileType,
  isFolder,
} from '../utils/drive';
import { FileIcon } from './FileIcon';

interface DirectoryTableProps {
  items: DriveItem[];
  totalUnfilteredCount: number;
  selectedItemId: string | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasNextPage: boolean;
  hasActiveFilters: boolean;
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField) => void;
  onSelectItem: (item: DriveItem) => void;
  onOpenFolder: (folder: DriveItem) => void;
  onLoadMore: () => void;
  onClearFilters: () => void;
  onGoToMyDrive: () => void;
}

const SKELETON_ROWS = Array.from({ length: 8 }, (_, index) => index);

export const DirectoryTable: React.FC<DirectoryTableProps> = ({
  items,
  totalUnfilteredCount,
  selectedItemId,
  isLoading,
  isLoadingMore,
  hasNextPage,
  hasActiveFilters,
  sortField,
  sortDirection,
  onSortChange,
  onSelectItem,
  onOpenFolder,
  onLoadMore,
  onClearFilters,
  onGoToMyDrive,
}) => {
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return (
        <ArrowUpDown
          className="h-3.5 w-3.5 text-slate-400"
          aria-hidden="true"
        />
      );
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
    );
  };

  const getAriaSort = (
    field: SortField
  ): 'ascending' | 'descending' | 'none' => {
    if (sortField !== field) return 'none';
    return sortDirection === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
              <th scope="col" aria-sort={getAriaSort('name')} className="py-2.5 pl-4 pr-3">
                <button
                  type="button"
                  onClick={() => onSortChange('name')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  <span>Name</span>
                  {renderSortIcon('name')}
                </button>
              </th>
              <th scope="col" className="py-2.5 px-3 hidden sm:table-cell whitespace-nowrap">
                Type
              </th>
              <th scope="col" className="py-2.5 px-3 hidden md:table-cell whitespace-nowrap">
                Owner
              </th>
              <th
                scope="col"
                aria-sort={getAriaSort('modifiedTime')}
                className="py-2.5 px-3 text-right whitespace-nowrap"
              >
                <button
                  type="button"
                  onClick={() => onSortChange('modifiedTime')}
                  className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  <span>Modified</span>
                  {renderSortIcon('modifiedTime')}
                </button>
              </th>
              <th
                scope="col"
                aria-sort={getAriaSort('size')}
                className="py-2.5 px-3 text-right hidden sm:table-cell whitespace-nowrap"
              >
                <button
                  type="button"
                  onClick={() => onSortChange('size')}
                  className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  <span>Size</span>
                  {renderSortIcon('size')}
                </button>
              </th>
              <th scope="col" className="py-2.5 pl-2 pr-4 text-right whitespace-nowrap">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {isLoading ? (
              SKELETON_ROWS.map((rowIndex) => (
                <tr key={rowIndex} className="h-11">
                  <td className="py-2.5 pl-4 pr-3">
                    <div className="flex items-center gap-3">
                      <div className="h-4 w-4 rounded bg-slate-200 animate-pulse shrink-0" />
                      <div
                        className="h-3.5 rounded bg-slate-200 animate-pulse"
                        style={{ width: `${140 + ((rowIndex * 37) % 120)}px` }}
                      />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 hidden sm:table-cell">
                    <div className="h-3 w-20 rounded bg-slate-100 animate-pulse" />
                  </td>
                  <td className="py-2.5 px-3 hidden md:table-cell">
                    <div className="h-3 w-24 rounded bg-slate-100 animate-pulse" />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="h-3 w-20 rounded bg-slate-100 animate-pulse ml-auto" />
                  </td>
                  <td className="py-2.5 px-3 text-right hidden sm:table-cell">
                    <div className="h-3 w-12 rounded bg-slate-100 animate-pulse ml-auto" />
                  </td>
                  <td className="py-2.5 pl-2 pr-4 text-right">
                    <div className="h-3 w-10 rounded bg-slate-100 animate-pulse ml-auto" />
                  </td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <div className="max-w-sm mx-auto">
                    <FolderOpen
                      className="h-8 w-8 text-slate-300 mx-auto mb-3"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-slate-900">
                      {hasActiveFilters && totalUnfilteredCount > 0
                        ? 'No items match your current filter'
                        : 'This directory is empty'}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                      {hasActiveFilters && totalUnfilteredCount > 0
                        ? `There are ${totalUnfilteredCount} items in this folder, but none match your search or file type filter.`
                        : 'No files or subfolders were returned for this Google Drive location.'}
                    </p>
                    <div className="mt-5 flex items-center justify-center gap-3">
                      {hasActiveFilters && totalUnfilteredCount > 0 ? (
                        <button
                          type="button"
                          onClick={onClearFilters}
                          className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          Clear Filters
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onGoToMyDrive}
                          className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          Return to My Drive
                        </button>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const folder = isFolder(item);
                const selected = item.id === selectedItemId;
                const ownerLabel =
                  item.owners?.[0]?.displayName ||
                  item.owners?.[0]?.emailAddress ||
                  '—';

                return (
                  <tr
                    key={item.id}
                    className={`h-11 transition-colors ${
                      selected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 pl-4 pr-3 max-w-[260px] sm:max-w-[360px]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileIcon mimeType={item.mimeType} />
                        {folder ? (
                          <button
                            type="button"
                            onClick={() => onOpenFolder(item)}
                            className="text-left text-sm font-medium text-slate-900 hover:text-blue-700 truncate focus-visible:outline-none focus-visible:underline"
                            title={item.name}
                          >
                            {item.name}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectItem(item)}
                            className="text-left text-sm font-medium text-slate-800 hover:text-blue-700 truncate focus-visible:outline-none focus-visible:underline"
                            title={item.name}
                          >
                            {item.name}
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="py-2 px-3 text-xs text-slate-500 hidden sm:table-cell whitespace-nowrap">
                      {getHumanFileType(item.mimeType)}
                    </td>

                    <td className="py-2 px-3 text-xs text-slate-500 hidden md:table-cell max-w-[180px] truncate">
                      {ownerLabel}
                    </td>

                    <td className="py-2 px-3 text-xs text-slate-500 text-right tabular-nums whitespace-nowrap">
                      {formatShortDate(item.modifiedTime)}
                    </td>

                    <td className="py-2 px-3 text-xs text-slate-500 text-right tabular-nums hidden sm:table-cell whitespace-nowrap">
                      {folder ? '—' : formatFileSize(item.size)}
                    </td>

                    <td className="py-2 pl-2 pr-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectItem(item)}
                          aria-label={`Inspect '${item.name}'`}
                          className={`p-1.5 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                            selected
                              ? 'text-blue-700 bg-blue-100/80'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Info className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {item.webViewLink && (
                          <a
                            href={item.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open '${item.name}' in Google Drive`}
                            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {hasNextPage && !isLoading && (
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/60 flex items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Showing the first {totalUnfilteredCount} items in this view.
          </p>
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {isLoadingMore && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            <span>{isLoadingMore ? 'Loading...' : 'Load More Items'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
