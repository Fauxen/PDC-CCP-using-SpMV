import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDriveListQuery,
  computeDirectoryStats,
  DRIVE_FOLDER_MIME,
  exportItemsToCsv,
  extractFolderIdFromInput,
  filterAndSortDriveItems,
  formatFileSize,
  getHumanFileType,
  getInitials,
  getMimeCategory,
} from './drive';
import type { DriveItem } from '../types/drive';

test('extractFolderIdFromInput parses standard Google Drive folder URLs', () => {
  assert.deepEqual(
    extractFolderIdFromInput(
      'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz?usp=sharing'
    ),
    { ok: true, folderId: '1AbCdEfGhIjKlMnOpQrStUvWxYz' }
  );

  assert.deepEqual(
    extractFolderIdFromInput(
      'https://drive.google.com/drive/u/0/folders/0B12345_abc-DEF/'
    ),
    { ok: true, folderId: '0B12345_abc-DEF' }
  );

  assert.deepEqual(
    extractFolderIdFromInput('https://drive.google.com/open?id=1XyZ987654321'),
    { ok: true, folderId: '1XyZ987654321' }
  );
});

test('extractFolderIdFromInput accepts raw IDs and root, rejects empty or invalid input', () => {
  assert.deepEqual(extractFolderIdFromInput('root'), {
    ok: true,
    folderId: 'root',
  });
  assert.deepEqual(extractFolderIdFromInput('  1AbC_987-xyz  '), {
    ok: true,
    folderId: '1AbC_987-xyz',
  });

  const empty = extractFolderIdFromInput('   ');
  assert.equal(empty.ok, false);

  const wrongHost = extractFolderIdFromInput('https://example.com/folders/123456');
  assert.equal(wrongHost.ok, false);

  const badChars = extractFolderIdFromInput('folder with spaces!');
  assert.equal(badChars.ok, false);
});

test('buildDriveListQuery generates safe Drive v3 queries and escapes quotes', () => {
  assert.equal(
    buildDriveListQuery({ section: 'my-drive', folderId: 'root' }),
    "'root' in parents and trashed = false"
  );

  assert.equal(
    buildDriveListQuery({ section: 'my-drive', folderId: '1FolderId99' }),
    "'1FolderId99' in parents and trashed = false"
  );

  assert.equal(
    buildDriveListQuery({ section: 'shared' }),
    'sharedWithMe = true and trashed = false'
  );

  assert.equal(
    buildDriveListQuery({ section: 'starred' }),
    'starred = true and trashed = false'
  );

  assert.equal(
    buildDriveListQuery({
      section: 'search',
      globalSearchTerm: "Q4's \"Budget\" \\ Final",
    }),
    "name contains 'Q4\\'s \"Budget\" \\\\ Final' and trashed = false"
  );
});

test('formatFileSize and MIME categorization format values cleanly', () => {
  assert.equal(formatFileSize(undefined), '—');
  assert.equal(formatFileSize('0'), '0 B');
  assert.equal(formatFileSize('512'), '512 B');
  assert.equal(formatFileSize('2048'), '2.0 KB');
  assert.equal(formatFileSize('5242880'), '5.0 MB');

  assert.equal(getMimeCategory(DRIVE_FOLDER_MIME), 'folders');
  assert.equal(getMimeCategory('application/vnd.google-apps.spreadsheet'), 'docs');
  assert.equal(getMimeCategory('image/png'), 'media');
  assert.equal(getMimeCategory('application/zip'), 'other');

  assert.equal(getHumanFileType(DRIVE_FOLDER_MIME), 'Folder');
  assert.equal(getHumanFileType('application/vnd.google-apps.document'), 'Google Doc');
  assert.equal(getHumanFileType('image/jpeg'), 'JPEG Image');
});

test('filterAndSortDriveItems pins folders first, filters categories, and sorts accurately', () => {
  const sample: DriveItem[] = [
    {
      id: 'f1',
      name: 'Budget.pdf',
      mimeType: 'application/pdf',
      size: '15000',
      modifiedTime: '2026-01-10T10:00:00Z',
    },
    {
      id: 'd1',
      name: 'Zebra Folder',
      mimeType: DRIVE_FOLDER_MIME,
      modifiedTime: '2026-01-01T10:00:00Z',
    },
    {
      id: 'f2',
      name: 'Alpha Photo.png',
      mimeType: 'image/png',
      size: '450000',
      modifiedTime: '2026-02-05T10:00:00Z',
    },
  ];

  const byName = filterAndSortDriveItems(sample, {
    searchQuery: '',
    category: 'all',
    sortField: 'name',
    sortDirection: 'asc',
  });
  assert.deepEqual(
    byName.map((i) => i.id),
    ['d1', 'f2', 'f1']
  );

  const mediaOnly = filterAndSortDriveItems(sample, {
    searchQuery: 'alpha',
    category: 'media',
    sortField: 'name',
    sortDirection: 'asc',
  });
  assert.deepEqual(
    mediaOnly.map((i) => i.id),
    ['f2']
  );

  const bySizeDesc = filterAndSortDriveItems(sample, {
    searchQuery: '',
    category: 'all',
    sortField: 'size',
    sortDirection: 'desc',
    foldersFirst: false,
  });
  assert.deepEqual(
    bySizeDesc.map((i) => i.id),
    ['f2', 'f1', 'd1']
  );
});

test('computeDirectoryStats and exportItemsToCsv produce accurate results', () => {
  const items: DriveItem[] = [
    { id: '1', name: 'Folder, "One"', mimeType: DRIVE_FOLDER_MIME },
    {
      id: '2',
      name: 'Notes.txt',
      mimeType: 'text/plain',
      size: '1200',
      modifiedTime: '2026-03-01T00:00:00Z',
      owners: [{ displayName: 'Alex Kim' }],
      webViewLink: 'https://drive.google.com/file/d/2/view',
    },
  ];

  const stats = computeDirectoryStats(items);
  assert.deepEqual(stats, {
    totalItems: 2,
    folderCount: 1,
    fileCount: 1,
    totalBytes: 1200,
  });

  const csv = exportItemsToCsv(items);
  assert.match(csv, /^Name,Type,Size \(Bytes\),Modified,Owner,ID,Link\n/);
  assert.match(csv, /"Folder, ""One""",Folder,,,,1,/);
  assert.match(csv, /Notes\.txt,Text File,1200,2026-03-01T00:00:00Z,Alex Kim,2,/);

  assert.equal(getInitials('Faizan Rizwan', 'f@example.com'), 'FR');
  assert.equal(getInitials(null, 'alex@example.com'), 'AL');
});
