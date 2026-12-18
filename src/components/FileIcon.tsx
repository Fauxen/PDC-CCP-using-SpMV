import React from 'react';
import {
  File,
  FileArchive,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Film,
  Folder,
  Image as ImageIcon,
  Music,
  Presentation,
} from 'lucide-react';
import { DRIVE_FOLDER_MIME } from '../utils/drive';

interface FileIconProps {
  mimeType: string;
  className?: string;
}

export const FileIcon: React.FC<FileIconProps> = ({
  mimeType,
  className = 'h-4 w-4 shrink-0',
}) => {
  if (mimeType === DRIVE_FOLDER_MIME) {
    return (
      <Folder
        className={`${className} text-amber-600 fill-amber-100`}
        aria-hidden="true"
      />
    );
  }

  if (
    mimeType === 'application/vnd.google-apps.spreadsheet' ||
    mimeType.includes('spreadsheetml') ||
    mimeType === 'application/vnd.ms-excel' ||
    mimeType === 'text/csv'
  ) {
    return (
      <FileSpreadsheet
        className={`${className} text-emerald-700`}
        aria-hidden="true"
      />
    );
  }

  if (
    mimeType === 'application/vnd.google-apps.presentation' ||
    mimeType.includes('presentationml') ||
    mimeType === 'application/vnd.ms-powerpoint'
  ) {
    return (
      <Presentation
        className={`${className} text-amber-700`}
        aria-hidden="true"
      />
    );
  }

  if (
    mimeType === 'application/vnd.google-apps.document' ||
    mimeType === 'application/pdf' ||
    mimeType.includes('wordprocessingml') ||
    mimeType === 'application/msword' ||
    mimeType.startsWith('text/')
  ) {
    return (
      <FileText className={`${className} text-blue-700`} aria-hidden="true" />
    );
  }

  if (mimeType.startsWith('image/')) {
    return (
      <ImageIcon className={`${className} text-indigo-600`} aria-hidden="true" />
    );
  }

  if (mimeType.startsWith('video/')) {
    return <Film className={`${className} text-rose-600`} aria-hidden="true" />;
  }

  if (mimeType.startsWith('audio/')) {
    return <Music className={`${className} text-sky-700`} aria-hidden="true" />;
  }

  if (
    mimeType === 'application/zip' ||
    mimeType === 'application/x-zip-compressed' ||
    mimeType.includes('tar') ||
    mimeType.includes('gzip')
  ) {
    return (
      <FileArchive
        className={`${className} text-slate-600`}
        aria-hidden="true"
      />
    );
  }

  if (mimeType === 'application/json' || mimeType.includes('javascript')) {
    return (
      <FileCode2 className={`${className} text-slate-700`} aria-hidden="true" />
    );
  }

  return <File className={`${className} text-slate-500`} aria-hidden="true" />;
};
