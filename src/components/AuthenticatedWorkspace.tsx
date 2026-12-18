import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Folder,
  FolderSearch,
  HardDrive,
  LogOut,
  Menu,
  Pin,
  PinOff,
  RefreshCw,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react';
import type {
  BreadcrumbNode,
  DriveItem,
  ItemCategory,
  PinnedDirectory,
  RootSection,
  SortDirection,
  SortField,
} from '../types/drive';
import {
  DriveApiError,
  fetchDirectoryItems,
  resolveFolderAndBreadcrumbs,
} from '../services/driveApi';
import {
  computeDirectoryStats,
  exportItemsToCsv,
  extractFolderIdFromInput,
  filterAndSortDriveItems,
  formatFileSize,
  getInitials,
} from '../utils/drive';
import { DirectoryTable } from './DirectoryTable';
import { InspectorPanel } from './InspectorPanel';

const PINNED_STORAGE_KEY = 'drive_explorer_pinned_folders_v1';

interface AuthenticatedWorkspaceProps {
  user: User;
  token: string;
  initialFolderId?: string | null;
  onLogout: () => void;
  onSessionExpired: (message: string) => void;
}

const SECTION_LABELS: Record<RootSection, string> = {
  'my-drive': 'My Drive',
  shared: 'Shared with me',
  starred: 'Starred',
  recent: 'Recent',
  search: 'Drive Search',
};

const CATEGORY_TABS: Array<{ id: ItemCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'folders', label: 'Folders' },
  { id: 'docs', label: 'Docs & PDFs' },
  { id: 'media', label: 'Media' },
  { id: 'other', label: 'Other' },
];

function loadPinnedFolders(): PinnedDirectory[] {
  try {
    const raw = window.localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is PinnedDirectory =>
        Boolean(entry && typeof entry.id === 'string' && typeof entry.name === 'string')
    );
  } catch {
    return [];
  }
}

export const AuthenticatedWorkspace: React.FC<AuthenticatedWorkspaceProps> = ({
  user,
  token,
  initialFolderId,
  onLogout,
  onSessionExpired,
}) => {
  const [section, setSection] = useState<RootSection>('my-drive');
  const [currentFolderId, setCurrentFolderId] = useState<string>(
    initialFolderId || 'root'
  );
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbNode[]>([
    { id: 'root', name: 'My Drive' },
  ]);

  const [items, setItems] = useState<DriveItem[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  const [folderJumpInput, setFolderJumpInput] = useState(initialFolderId || '');
  const [folderJumpError, setFolderJumpError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [searchScope, setSearchScope] = useState<'folder' | 'all-drive'>('folder');
  const [activeGlobalSearch, setActiveGlobalSearch] = useState('');
  const [category, setCategory] = useState<ItemCategory>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const [selectedItem, setSelectedItem] = useState<DriveItem | null>(null);
  const [pinnedFolders, setPinnedFolders] = useState<PinnedDirectory[]>(() =>
    loadPinnedFolders()
  );
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PINNED_STORAGE_KEY,
        JSON.stringify(pinnedFolders)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [pinnedFolders]);

  const showTransientNotice = (text: string) => {
    setCopiedNotice(text);
    window.setTimeout(() => {
      setCopiedNotice((current) => (current === text ? null : current));
    }, 2000);
  };

  const loadDirectory = useCallback(
    async (opts: {
      targetSection: RootSection;
      targetFolderId?: string;
      globalTerm?: string;
      resolveMetadata?: boolean;
      appendPageToken?: string;
    }) => {
      const {
        targetSection,
        targetFolderId,
        globalTerm,
        resolveMetadata = false,
        appendPageToken,
      } = opts;

      if (appendPageToken) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
        setErrorMessage(null);
        setErrorStatus(null);
      }

      try {
        if (resolveMetadata && targetFolderId) {
          const resolved = await resolveFolderAndBreadcrumbs(token, targetFolderId);
          setBreadcrumbs(resolved.breadcrumbs);
        }

        const result = await fetchDirectoryItems(token, {
          section: targetSection,
          folderId: targetFolderId,
          globalSearchTerm: globalTerm,
          pageToken: appendPageToken,
        });

        setItems((prev) =>
          appendPageToken ? [...prev, ...result.files] : result.files
        );
        setNextPageToken(result.nextPageToken);
      } catch (err) {
        if (err instanceof DriveApiError) {
          setErrorMessage(err.message);
          setErrorStatus(err.status);
          if (err.status === 401) {
            onSessionExpired(err.message);
          }
        } else {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Unable to load Google Drive items. Please try again.'
          );
          setErrorStatus(null);
        }
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [token, onSessionExpired]
  );

  // Initial load after sign-in
  useEffect(() => {
    if (initialFolderId && initialFolderId !== 'root') {
      setSection('my-drive');
      setCurrentFolderId(initialFolderId);
      loadDirectory({
        targetSection: 'my-drive',
        targetFolderId: initialFolderId,
        resolveMetadata: true,
      });
    } else {
      setSection('my-drive');
      setCurrentFolderId('root');
      setBreadcrumbs([{ id: 'root', name: 'My Drive' }]);
      loadDirectory({
        targetSection: 'my-drive',
        targetFolderId: 'root',
      });
    }
  }, [initialFolderId, loadDirectory]);

  const handleNavigateSection = (nextSection: Exclude<RootSection, 'search'>) => {
    setIsMobileSidebarOpen(false);
    setSelectedItem(null);
    setFolderJumpError(null);
    setSearchInput('');
    setSearchScope('folder');
    setActiveGlobalSearch('');
    setCategory('all');
    setSection(nextSection);

    const rootId = nextSection === 'my-drive' ? 'root' : nextSection;
    setCurrentFolderId(rootId);
    setBreadcrumbs([{ id: rootId, name: SECTION_LABELS[nextSection] }]);
    loadDirectory({
      targetSection: nextSection,
      targetFolderId: nextSection === 'my-drive' ? 'root' : undefined,
    });
  };

  const handleOpenFolder = (folder: DriveItem) => {
    setSelectedItem(null);
    setFolderJumpError(null);
    setSearchInput('');
    setSearchScope('folder');
    setActiveGlobalSearch('');
    setCategory('all');
    setCurrentFolderId(folder.id);

    const nextSection: RootSection =
      section === 'search' ? 'my-drive' : section;
    setSection(nextSection);

    setBreadcrumbs((prev) => {
      const existingIndex = prev.findIndex((node) => node.id === folder.id);
      if (existingIndex >= 0) {
        return prev.slice(0, existingIndex + 1);
      }
      return [...prev, { id: folder.id, name: folder.name }];
    });

    loadDirectory({
      targetSection: nextSection,
      targetFolderId: folder.id,
    });
  };

  const handleBreadcrumbClick = (node: BreadcrumbNode, index: number) => {
    setSelectedItem(null);
    setSearchInput('');
    setCategory('all');

    if (
      index === 0 &&
      (node.id === 'shared' || node.id === 'starred' || node.id === 'recent')
    ) {
      handleNavigateSection(node.id);
      return;
    }

    const nextBreadcrumbs = breadcrumbs.slice(0, index + 1);
    setBreadcrumbs(nextBreadcrumbs);
    setCurrentFolderId(node.id);
    const targetSection: RootSection =
      section === 'search' ? 'my-drive' : section;
    setSection(targetSection);

    loadDirectory({
      targetSection,
      targetFolderId: node.id,
    });
  };

  const handleOpenByFolderId = (targetId: string, knownName?: string) => {
    setIsMobileSidebarOpen(false);
    setSelectedItem(null);
    setFolderJumpError(null);
    setSearchInput('');
    setSearchScope('folder');
    setActiveGlobalSearch('');
    setCategory('all');
    setSection('my-drive');
    setCurrentFolderId(targetId);

    if (knownName) {
      setBreadcrumbs([{ id: targetId, name: knownName }]);
    }

    loadDirectory({
      targetSection: 'my-drive',
      targetFolderId: targetId,
      resolveMetadata: true,
    });
  };

  const handleFolderJumpSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = extractFolderIdFromInput(folderJumpInput);
    if (!parsed.ok) {
      setFolderJumpError(parsed.error);
      return;
    }
    setFolderJumpError(null);
    handleOpenByFolderId(parsed.folderId);
  };

  const handleGlobalSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (searchScope !== 'all-drive') return;
    const clean = searchInput.trim();
    if (!clean) {
      handleNavigateSection('my-drive');
      return;
    }
    setSelectedItem(null);
    setSection('search');
    setActiveGlobalSearch(clean);
    setBreadcrumbs([{ id: 'search', name: `Search: "${clean}"` }]);
    loadDirectory({
      targetSection: 'search',
      globalTerm: clean,
    });
  };

  const handleRefresh = () => {
    loadDirectory({
      targetSection: section,
      targetFolderId:
        section === 'search'
          ? undefined
          : currentFolderId === 'shared' ||
              currentFolderId === 'starred' ||
              currentFolderId === 'recent'
            ? undefined
            : currentFolderId,
      globalTerm: section === 'search' ? activeGlobalSearch : undefined,
    });
  };

  const handleLoadMore = () => {
    if (!nextPageToken) return;
    loadDirectory({
      targetSection: section,
      targetFolderId:
        section === 'search'
          ? undefined
          : currentFolderId === 'shared' ||
              currentFolderId === 'starred' ||
              currentFolderId === 'recent'
            ? undefined
            : currentFolderId,
      globalTerm: section === 'search' ? activeGlobalSearch : undefined,
      appendPageToken: nextPageToken,
    });
  };

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'modifiedTime' ? 'desc' : 'asc');
    }
  };

  const isFolderPinned = (id: string) =>
    pinnedFolders.some((folder) => folder.id === id);

  const togglePinById = (id: string, name: string) => {
    if (id === 'root' || id === 'shared' || id === 'starred' || id === 'recent' || id === 'search') {
      return;
    }
    setPinnedFolders((prev) => {
      if (prev.some((folder) => folder.id === id)) {
        return prev.filter((folder) => folder.id !== id);
      }
      return [{ id, name, pinnedAt: new Date().toISOString() }, ...prev];
    });
  };

  const visibleItems = useMemo(
    () =>
      filterAndSortDriveItems(items, {
        searchQuery: searchScope === 'folder' ? searchInput : '',
        category,
        sortField,
        sortDirection,
        foldersFirst: true,
      }),
    [items, searchScope, searchInput, category, sortField, sortDirection]
  );

  const stats = useMemo(() => computeDirectoryStats(visibleItems), [visibleItems]);

  const currentBreadcrumb = breadcrumbs[breadcrumbs.length - 1];
  const canPinCurrentFolder =
    section !== 'search' &&
    currentFolderId !== 'root' &&
    currentFolderId !== 'shared' &&
    currentFolderId !== 'starred' &&
    currentFolderId !== 'recent';

  const handleCopyJson = async () => {
    const payload = visibleItems.map((item) => ({
      id: item.id,
      name: item.name,
      mimeType: item.mimeType,
      sizeBytes: item.size ? Number(item.size) : null,
      modifiedTime: item.modifiedTime ?? null,
      webViewLink: item.webViewLink ?? null,
    }));
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      showTransientNotice('Copied JSON');
    } catch {
      showTransientNotice('Clipboard blocked');
    }
  };

  const handleExportCsv = () => {
    const csv = exportItemsToCsv(visibleItems);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const safeName = (currentBreadcrumb?.name || 'drive-directory')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-');
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${safeName}-listing.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showTransientNotice('Exported CSV');
  };

  const handleCopyCurrentFolderId = async () => {
    try {
      await navigator.clipboard.writeText(currentFolderId);
      showTransientNotice('Folder ID copied');
    } catch {
      // Ignore clipboard failure
    }
  };

  const navItems: Array<{
    id: Exclude<RootSection, 'search'>;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'my-drive',
      label: 'My Drive',
      icon: <HardDrive className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'shared',
      label: 'Shared with me',
      icon: <Users className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'starred',
      label: 'Starred',
      icon: <Star className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'recent',
      label: 'Recent',
      icon: <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-slate-200">
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between gap-2">
        <span
          className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Drive Directory Explorer
        </span>
        <button
          type="button"
          onClick={() => setIsMobileSidebarOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <nav aria-label="Drive locations" className="space-y-1">
          {navItems.map((nav) => {
            const active = section === nav.id && breadcrumbs.length === 1;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => handleNavigateSection(nav.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {nav.icon}
                <span>{nav.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Pinned Directories */}
        <div className="pt-4 border-t border-slate-200">
          <p className="px-3 text-xs font-medium text-slate-500 mb-2">
            Pinned Directories
          </p>
          {pinnedFolders.length === 0 ? (
            <p className="px-3 text-xs text-slate-400 leading-relaxed">
              Pin any folder to return to it in one click.
            </p>
          ) : (
            <ul className="space-y-1">
              {pinnedFolders.map((pinned) => {
                const isCurrent = currentFolderId === pinned.id;
                return (
                  <li
                    key={pinned.id}
                    className="flex items-center justify-between gap-1 group"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenByFolderId(pinned.id, pinned.name)}
                      className={`flex-1 min-w-0 flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isCurrent
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Folder
                        className="h-3.5 w-3.5 text-amber-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{pinned.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePinById(pinned.id, pinned.name)}
                      aria-label={`Unpin '${pinned.name}'`}
                      className="p-1.5 rounded text-slate-400 hover:text-slate-700 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Connected Account Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-3 min-w-0">
          {user.photoURL && !avatarError ? (
            <img
              src={user.photoURL}
              alt={user.displayName || user.email || 'Google account avatar'}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="h-9 w-9 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="h-9 w-9 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {getInitials(user.displayName, user.email)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {user.displayName || 'Google Account'}
            </p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>Read-only metadata</span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-50 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumbs on left, 1-2 primary actions on right */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center min-w-0 overflow-hidden">
              <ol className="flex items-center gap-1 text-sm min-w-0">
                {breadcrumbs.map((node, index) => {
                  const isLast = index === breadcrumbs.length - 1;
                  return (
                    <li
                      key={`${node.id}-${index}`}
                      className="flex items-center gap-1 min-w-0"
                    >
                      {index > 0 && (
                        <ChevronRight
                          className="h-4 w-4 text-slate-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {isLast ? (
                        <span
                          aria-current="page"
                          className="font-semibold text-slate-900 truncate max-w-[180px] sm:max-w-[300px]"
                        >
                          {node.name}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleBreadcrumbClick(node, index)}
                          className="text-slate-500 hover:text-slate-900 transition-colors truncate max-w-[140px] focus-visible:outline-none focus-visible:underline"
                        >
                          {node.name}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canPinCurrentFolder && (
              <button
                type="button"
                onClick={() =>
                  togglePinById(
                    currentFolderId,
                    currentBreadcrumb?.name || currentFolderId
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {isFolderPinned(currentFolderId) ? (
                  <>
                    <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Unpin Folder</span>
                  </>
                ) : (
                  <>
                    <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Pin Folder</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row min-w-0">
          <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-5">
            {/* Open Specific Directory Form */}
            <section
              aria-label="Open specific Google Drive directory"
              className="bg-white border border-slate-200 rounded-xl p-4"
            >
              <form
                onSubmit={handleFolderJumpSubmit}
                className="flex flex-col sm:flex-row sm:items-end gap-3"
              >
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="folder-jump-input"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Open specific directory by Google Drive URL or Folder ID
                  </label>
                  <div className="relative">
                    <FolderSearch
                      className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="folder-jump-input"
                      type="text"
                      value={folderJumpInput}
                      onChange={(e) => {
                        setFolderJumpInput(e.target.value);
                        if (folderJumpError) setFolderJumpError(null);
                      }}
                      placeholder="https://drive.google.com/drive/folders/... or Folder ID"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Open Directory
                </button>
              </form>

              {folderJumpError && (
                <p
                  role="alert"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-red-700"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {folderJumpError}
                </p>
              )}
            </section>

            {/* Error Banner (including 401 reconnect) */}
            {errorMessage && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 text-sm text-red-800">
                  <AlertCircle
                    className="h-4 w-4 text-red-600 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="px-3 py-1.5 text-xs font-medium text-red-800 bg-white border border-red-300 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Try Again
                  </button>
                  {errorStatus === 401 && (
                    <button
                      type="button"
                      onClick={() => onSessionExpired(errorMessage)}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Reconnect Account
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Filter, Search & Export Toolbar */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              {/* Search Form + Scope Switcher */}
              <form
                onSubmit={handleGlobalSearchSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 max-w-xl"
              >
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor="directory-search-input" className="sr-only">
                    {searchScope === 'folder'
                      ? 'Filter items in this directory'
                      : 'Search across all Google Drive'}
                  </label>
                  <input
                    id="directory-search-input"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={
                      searchScope === 'folder'
                        ? 'Filter this directory...'
                        : 'Search all Drive and press Enter...'
                    }
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div
                  role="group"
                  aria-label="Search scope"
                  className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-lg shrink-0 self-start sm:self-auto"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSearchScope('folder');
                      if (section === 'search') {
                        handleNavigateSection('my-drive');
                      }
                    }}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      searchScope === 'folder'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    This Folder
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchScope('all-drive')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      searchScope === 'all-drive'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Drive
                  </button>
                </div>

                {searchScope === 'all-drive' && (
                  <button
                    type="submit"
                    className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Search
                  </button>
                )}
              </form>

              {/* Category Filter Tabs & Export Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Filter by item type"
                  className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 rounded-lg overflow-x-auto max-w-full"
                >
                  {CATEGORY_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategory(tab.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        category === tab.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    disabled={visibleItems.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={visibleItems.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quiet Unboxed Directory Metadata Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-0.5">
              <div className="flex flex-wrap items-center gap-2 tabular-nums">
                <span>
                  {stats.totalItems} {stats.totalItems === 1 ? 'item' : 'items'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {stats.folderCount}{' '}
                  {stats.folderCount === 1 ? 'folder' : 'folders'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {stats.fileCount} {stats.fileCount === 1 ? 'file' : 'files'}
                </span>
                {stats.totalBytes > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{formatFileSize(stats.totalBytes)} listed</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3">
                {copiedNotice && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 text-emerald-700 font-medium"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {copiedNotice}
                  </span>
                )}

                {section !== 'search' &&
                  currentFolderId !== 'shared' &&
                  currentFolderId !== 'starred' &&
                  currentFolderId !== 'recent' && (
                    <button
                      type="button"
                      onClick={handleCopyCurrentFolderId}
                      className="inline-flex items-center gap-1 font-mono text-slate-500 hover:text-slate-900 transition-colors"
                      title="Copy current folder ID"
                    >
                      <span>ID: {currentFolderId}</span>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
              </div>
            </div>

            {/* Directory Data Table */}
            <DirectoryTable
              items={visibleItems}
              totalUnfilteredCount={items.length}
              selectedItemId={selectedItem?.id ?? null}
              isLoading={isLoading}
              isLoadingMore={isLoadingMore}
              hasNextPage={Boolean(nextPageToken)}
              hasActiveFilters={
                category !== 'all' ||
                (searchScope === 'folder' && searchInput.trim().length > 0)
              }
              sortField={sortField}
              sortDirection={sortDirection}
              onSortChange={handleSortChange}
              onSelectItem={(item) => setSelectedItem(item)}
              onOpenFolder={handleOpenFolder}
              onLoadMore={handleLoadMore}
              onClearFilters={() => {
                setCategory('all');
                setSearchInput('');
              }}
              onGoToMyDrive={() => handleNavigateSection('my-drive')}
            />
          </main>

          {selectedItem && (
            <InspectorPanel
              item={selectedItem}
              isPinned={isFolderPinned(selectedItem.id)}
              onClose={() => setSelectedItem(null)}
              onOpenFolder={handleOpenFolder}
              onTogglePin={(folder) => togglePinById(folder.id, folder.name)}
            />
          )}
        </div>
      </div>
    </div>
  );
};
