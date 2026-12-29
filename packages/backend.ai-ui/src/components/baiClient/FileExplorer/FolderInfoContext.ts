import { createContext } from 'react';

export const FolderInfoContext = createContext<{
  targetVFolderId: string;
  targetVFolderName: string;
  currentPath: string;
}>({
  targetVFolderId: '',
  targetVFolderName: '',
  currentPath: '.',
});
