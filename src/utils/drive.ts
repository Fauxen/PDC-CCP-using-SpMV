import type {
  DirectoryStats,
  DriveItem,
  ItemCategory,
  RootSection,
  SortDirection,
  SortField,
} from '../types/drive';

export const DRIVE_FOLDER_MIME = 'application/vnd.google-apps.folder';

export function isFolder(item: Pick<DriveItem, 'mimeType'>): boolean {
  return item.mimeType === DRIVE_FOLDER_MIME;
}

export type FolderIdParseResult =
  | { ok: true; folderId: string }
  | { ok: false; error: string };

/**
 * Extracts a Google Drive folder ID from either a full Drive URL or a raw folder ID.
 * Supports:
 * - https://drive.google.com/drive/folders/<ID>
 * - https://drive.google.com/drive/u/0/folders/<ID>?usp=sharing
 * - https://drive.google.com/drive/mobile/folders/<ID>
 * - https://drive.google.com/open?id=<ID>
 * - Raw folder IDs (alphanumeric, hyphens, underscores) or "root"
 */
export function extractFolderIdFromInput(rawInput: string): FolderIdParseResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'Enter a Google Drive folder URL or folder ID.',
    };
  }

  if (trimmed.toLowerCase() === 'root') {
    return { ok: true, folderId: 'root' };
  }

  // Handle URLs
  if (/^https?:\/\//i.test(trimmed) || trimmed.includes('drive.google.com')) {
    const normalized = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;

    try {
      const url = new URL(normalized);
      const hostname = url.hostname.toLowerCase();
      if (hostname !== 'drive.google.com' && !hostname.endsWith('.google.com')) {
        return {
          ok: false,
          error: 'Please enter a valid Google Drive link (drive.google.com).',
        };
      }

      // Match /folders/<id>
      const folderMatch = url.pathname.match(/\/folders\/([a-zA-Z0-9_-]+)/);
      if (folderMatch?.[1]) {
        return { ok: true, folderId: folderMatch[1] };
      }

      // Match ?id=<id> (e.g., /open?id=...)
      const queryId = url.searchParams.get('id');
      if (queryId && /^[a-zA-Z0-9_-]{5,}$/.test(queryId)) {
        return { ok: true, folderId: queryId };
      }

      return {
        ok: false,
        error:
          'Could not find a folder ID in that link. Copy the URL of a Google Drive folder.',
      };
    } catch {
      return {
        ok: false,
        error: 'That URL is not valid. Paste a Google Drive folder link or ID.',
      };
    }
  }

  // Handle raw folder IDs
  if (/^[a-zA-Z0-9_-]{5,128}$/.test(trimmed)) {
    return { ok: true, folderId: trimmed };
  }

  return {
    ok: false,
    error:
      'Invalid folder ID format. IDs contain only letters, numbers, hyphens, and underscores.',
  };
}

export function escapeDriveQueryLiteral(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export interface BuildQueryParams {
  section: RootSection;
  folderId?: string;
  globalSearchTerm?: string;
}

export function buildDriveListQuery(params: BuildQueryParams): string {
  const { section, folderId, globalSearchTerm } = params;

  if (section === 'search') {
    const clean = (globalSearchTerm ?? '').trim();
    if (!clean) {
      return 'trashed = false';
    }
    const escaped = escapeDriveQueryLiteral(clean);
    return `name contains '${escaped}' and trashed = false`;
  }

  if (section === 'shared') {
    if (folderId && folderId !== 'shared') {
      const escapedId = escapeDriveQueryLiteral(folderId);
      return `'${escapedId}' in parents and trashed = false`;
    }
    return 'sharedWithMe = true and trashed = false';
  }

  if (section === 'starred') {
    if (folderId && folderId !== 'starred') {
      const escapedId = escapeDriveQueryLiteral(folderId);
      return `'${escapedId}' in parents and trashed = false`;
    }
    return 'starred = true and trashed = false';
  }

  if (section === 'recent') {
    if (folderId && folderId !== 'recent') {
      const escapedId = escapeDriveQueryLiteral(folderId);
      return `'${escapedId}' in parents and trashed = false`;
    }
    return 'trashed = false';
  }

  // Default: My Drive root or specific folder ID
  const targetFolderId = folderId || 'root';
  const escapedId = escapeDriveQueryLiteral(targetFolderId);
  return `'${escapedId}' in parents and trashed = false`;
}

export function getMimeCategory(mimeType: string): Exclude<ItemCategory, 'all'> {
  if (mimeType === DRIVE_FOLDER_MIME) {
    return 'folders';
  }

  if (
    mimeType.startsWith('application/vnd.google-apps.document') ||
    mimeType.startsWith('application/vnd.google-apps.spreadsheet') ||
    mimeType.startsWith('application/vnd.google-apps.presentation') ||
    mimeType.startsWith('application/vnd.google-apps.form') ||
    mimeType === 'application/pdf' ||
    mimeType.includes('wordprocessingml') ||
    mimeType.includes('spreadsheetml') ||
    mimeType.includes('presentationml') ||
    mimeType === 'application/msword' ||
    mimeType === 'application/vnd.ms-excel' ||
    mimeType === 'application/vnd.ms-powerpoint' ||
    mimeType.startsWith('text/')
  ) {
    return 'docs';
  }

  if (
    mimeType.startsWith('image/') ||
    mimeType.startsWith('video/') ||
    mimeType.startsWith('audio/')
  ) {
    return 'media';
  }

  return 'other';
}

export function getHumanFileType(mimeType: string): string {
  switch (mimeType) {
    case DRIVE_FOLDER_MIME:
      return 'Folder';
    case 'application/vnd.google-apps.document':
      return 'Google Doc';
    case 'application/vnd.google-apps.spreadsheet':
      return 'Google Sheet';
    case 'application/vnd.google-apps.presentation':
      return 'Google Slides';
    case 'application/vnd.google-apps.form':
      return 'Google Form';
    case 'application/vnd.google-apps.drawing':
      return 'Google Drawing';
    case 'application/vnd.google-apps.shortcut':
      return 'Shortcut';
    case 'application/pdf':
      return 'PDF';
    case 'application/json':
      return 'JSON';
    case 'application/zip':
    case 'application/x-zip-compressed':
      return 'ZIP Archive';
    case 'text/csv':
      return 'CSV';
    case 'text/plain':
      return 'Text File';
    case 'text/markdown':
      return 'Markdown';
    default:
      break;
  }

  if (mimeType.startsWith('image/')) {
    return `${mimeType.slice(6).toUpperCase()} Image`;
  }
  if (mimeType.startsWith('video/')) {
    return 'Video';
  }
  if (mimeType.startsWith('audio/')) {
    return 'Audio';
  }
  if (mimeType.includes('wordprocessingml') || mimeType === 'application/msword') {
    return 'Word Doc';
  }
  if (mimeType.includes('spreadsheetml') || mimeType === 'application/vnd.ms-excel') {
    return 'Excel Sheet';
  }
  if (mimeType.includes('presentationml') || mimeType === 'application/vnd.ms-powerpoint') {
    return 'PowerPoint';
  }

  return 'File';
}

export function formatFileSize(sizeBytes?: string | number | null): string {
  if (sizeBytes === undefined || sizeBytes === null || sizeBytes === '') {
    return '—';
  }
  const bytes = typeof sizeBytes === 'string' ? Number(sizeBytes) : sizeBytes;
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '—';
  }
  if (bytes === 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, exponent);
  const formatted = exponent === 0 ? value.toFixed(0) : value.toFixed(value >= 100 ? 0 : 1);
  return `${formatted} ${units[exponent]}`;
}

export function formatDateTime(isoString?: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(isoString?: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export interface FilterSortOptions {
  searchQuery: string;
  category: ItemCategory;
  sortField: SortField;
  sortDirection: SortDirection;
  foldersFirst?: boolean;
}

export function filterAndSortDriveItems(
  items: DriveItem[],
  options: FilterSortOptions
): DriveItem[] {
  const {
    searchQuery,
    category,
    sortField,
    sortDirection,
    foldersFirst = true,
  } = options;
  const query = searchQuery.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (category !== 'all' && getMimeCategory(item.mimeType) !== category) {
      return false;
    }
    if (!query) {
      return true;
    }
    const nameMatch = item.name.toLowerCase().includes(query);
    const typeMatch = getHumanFileType(item.mimeType).toLowerCase().includes(query);
    const ownerMatch =
      item.owners?.some(
        (owner) =>
          owner.displayName?.toLowerCase().includes(query) ||
          owner.emailAddress?.toLowerCase().includes(query)
      ) ?? false;
    return nameMatch || typeMatch || ownerMatch;
  });

  const multiplier = sortDirection === 'asc' ? 1 : -1;

  return [...filtered].sort((a, b) => {
    if (foldersFirst) {
      const aIsFolder = isFolder(a);
      const bIsFolder = isFolder(b);
      if (aIsFolder !== bIsFolder) {
        return aIsFolder ? -1 : 1;
      }
    }

    if (sortField === 'name') {
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) * multiplier;
    }

    if (sortField === 'modifiedTime') {
      const aTime = a.modifiedTime ? Date.parse(a.modifiedTime) : 0;
      const bTime = b.modifiedTime ? Date.parse(b.modifiedTime) : 0;
      return (aTime - bTime) * multiplier;
    }

    // size
    const aSize = a.size ? Number(a.size) : -1;
    const bSize = b.size ? Number(b.size) : -1;
    if (aSize === bSize) {
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    }
    return (aSize - bSize) * multiplier;
  });
}

export function computeDirectoryStats(items: DriveItem[]): DirectoryStats {
  let folderCount = 0;
  let fileCount = 0;
  let totalBytes = 0;

  for (const item of items) {
    if (isFolder(item)) {
      folderCount += 1;
    } else {
      fileCount += 1;
      if (item.size) {
        const parsed = Number(item.size);
        if (Number.isFinite(parsed) && parsed > 0) {
          totalBytes += parsed;
        }
      }
    }
  }

  return {
    totalItems: items.length,
    folderCount,
    fileCount,
    totalBytes,
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportItemsToCsv(items: DriveItem[]): string {
  const header = ['Name', 'Type', 'Size (Bytes)', 'Modified', 'Owner', 'ID', 'Link'];
  const rows = items.map((item) => {
    const owner = item.owners?.[0]?.displayName || item.owners?.[0]?.emailAddress || '';
    return [
      item.name,
      getHumanFileType(item.mimeType),
      item.size ?? '',
      item.modifiedTime ?? '',
      owner,
      item.id,
      item.webViewLink ?? '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [header.join(','), ...rows].join('\n');
}

export function getInitials(displayName?: string | null, email?: string | null): string {
  const source = (displayName || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
