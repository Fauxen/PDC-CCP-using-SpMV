import type { BreadcrumbNode, DriveItem, RootSection } from '../types/drive';
import { buildDriveListQuery, DRIVE_FOLDER_MIME } from '../utils/drive';

const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';

const FILE_FIELDS =
  'id,name,mimeType,size,modifiedTime,createdTime,webViewLink,iconLink,parents,owners(displayName,emailAddress),shared,starred,description';

export class DriveApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'DriveApiError';
    this.status = status;
  }
}

async function parseDriveError(response: Response): Promise<DriveApiError> {
  let detail = '';
  try {
    const body = await response.json();
    detail = body?.error?.message || '';
  } catch {
    // Ignore non-JSON error bodies
  }

  if (response.status === 401) {
    return new DriveApiError(
      'Your Google Drive session expired. Please sign in again to continue.',
      401
    );
  }
  if (response.status === 403) {
    return new DriveApiError(
      detail || 'Permission denied for this Google Drive directory or resource.',
      403
    );
  }
  if (response.status === 404) {
    return new DriveApiError(
      'Directory not found. Double-check the folder URL or ID and confirm your account has access.',
      404
    );
  }

  return new DriveApiError(
    detail || `Google Drive request failed (${response.status}).`,
    response.status
  );
}

export interface ListDirectoryResult {
  files: DriveItem[];
  nextPageToken?: string;
}

export async function fetchDirectoryItems(
  accessToken: string,
  params: {
    section: RootSection;
    folderId?: string;
    globalSearchTerm?: string;
    pageToken?: string;
    pageSize?: number;
  }
): Promise<ListDirectoryResult> {
  const query = buildDriveListQuery({
    section: params.section,
    folderId: params.folderId,
    globalSearchTerm: params.globalSearchTerm,
  });

  const searchParams = new URLSearchParams({
    q: query,
    fields: `nextPageToken,files(${FILE_FIELDS})`,
    pageSize: String(params.pageSize ?? 100),
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
    orderBy:
      params.section === 'recent'
        ? 'modifiedTime desc'
        : 'folder,name_natural',
  });

  if (params.pageToken) {
    searchParams.set('pageToken', params.pageToken);
  }

  const response = await fetch(
    `${DRIVE_API_BASE}/files?${searchParams.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw await parseDriveError(response);
  }

  const data = await response.json();
  return {
    files: Array.isArray(data.files) ? (data.files as DriveItem[]) : [],
    nextPageToken: data.nextPageToken,
  };
}

export async function fetchItemMetadata(
  accessToken: string,
  fileId: string
): Promise<DriveItem> {
  const searchParams = new URLSearchParams({
    fields: FILE_FIELDS,
    supportsAllDrives: 'true',
  });

  const response = await fetch(
    `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?${searchParams.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw await parseDriveError(response);
  }

  return (await response.json()) as DriveItem;
}

/**
 * Resolves a folder by ID, validates that it is a Google Drive folder,
 * and builds an ancestor breadcrumb chain up to 4 levels deep.
 */
export async function resolveFolderAndBreadcrumbs(
  accessToken: string,
  folderId: string
): Promise<{ folder: DriveItem; breadcrumbs: BreadcrumbNode[] }> {
  if (folderId === 'root') {
    return {
      folder: {
        id: 'root',
        name: 'My Drive',
        mimeType: DRIVE_FOLDER_MIME,
      },
      breadcrumbs: [{ id: 'root', name: 'My Drive' }],
    };
  }

  const folder = await fetchItemMetadata(accessToken, folderId);
  if (folder.mimeType !== DRIVE_FOLDER_MIME) {
    throw new DriveApiError(
      `"${folder.name}" is a file, not a folder. Please enter a Google Drive folder link or ID.`,
      400
    );
  }

  const trail: BreadcrumbNode[] = [{ id: folder.id, name: folder.name }];
  let currentParentId = folder.parents?.[0];
  let depth = 0;

  while (currentParentId && depth < 4) {
    try {
      const parent = await fetchItemMetadata(accessToken, currentParentId);
      trail.unshift({ id: parent.id, name: parent.name });
      currentParentId = parent.parents?.[0];
      depth += 1;
    } catch {
      // Stop walking up if parent is inaccessible or outside user's tree
      break;
    }
  }

  return { folder, breadcrumbs: trail };
}
