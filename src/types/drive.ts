export interface DriveOwner {
  displayName?: string;
  emailAddress?: string;
}

export interface DriveItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  createdTime?: string;
  webViewLink?: string;
  iconLink?: string;
  parents?: string[];
  owners?: DriveOwner[];
  shared?: boolean;
  starred?: boolean;
  description?: string;
}

export type RootSection = 'my-drive' | 'shared' | 'starred' | 'recent' | 'search';

export type ItemCategory = 'all' | 'folders' | 'docs' | 'media' | 'other';

export type SortField = 'name' | 'modifiedTime' | 'size';

export type SortDirection = 'asc' | 'desc';

export interface BreadcrumbNode {
  id: string;
  name: string;
}

export interface PinnedDirectory {
  id: string;
  name: string;
  pinnedAt: string;
}

export interface DirectoryStats {
  totalItems: number;
  folderCount: number;
  fileCount: number;
  totalBytes: number;
}
