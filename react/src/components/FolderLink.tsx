/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useFolderExplorerOpener } from './FolderExplorerOpener';
import { BAIFlex, BAILink, BAILinkProps } from 'backend.ai-ui';
import { Folder } from 'lucide-react';

interface FolderLinkProps extends BAILinkProps {
  folderId: string;
  folderName: string;
  showIcon?: boolean;
}

const FolderLink = ({
  folderId,
  folderName,
  showIcon,
  ...baiLinkProps
}: FolderLinkProps) => {
  const { generateFolderPath } = useFolderExplorerOpener();

  return (
    <BAIFlex gap="xs" align="start" style={{ minWidth: 0, maxWidth: '100%' }}>
      {showIcon ? (
        <Folder style={{ flexShrink: 0, marginTop: '0.25em' }} size="1em" />
      ) : null}
      <BAILink
        to={generateFolderPath(folderId)}
        style={{ wordBreak: 'break-all', minWidth: 0 }}
        {...baiLinkProps}
      >
        {folderName}
      </BAILink>
    </BAIFlex>
  );
};

export default FolderLink;
