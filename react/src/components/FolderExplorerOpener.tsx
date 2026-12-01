/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useWebUINavigate } from '../hooks';
import BAIErrorBoundary from './BAIErrorBoundary';
import { parseAsString, useQueryState } from 'nuqs';
import React, { Suspense } from 'react';
import { useLocation } from 'react-router-dom';

const FolderExplorerModal = React.lazy(() => import('./FolderExplorerModalV2'));

const FolderExplorerOpener = () => {
  'use memo';
  const navigate = useWebUINavigate();
  // Read from the router, not nuqs: nuqs applies a link's URL change in a
  // transition, which React holds back while any async action is pending.
  const location = useLocation();
  const folderId = new URLSearchParams(location.search).get('folder');
  const normalizedFolderId = folderId?.replaceAll('-', '');

  // Replaces history, so Back never reopens a folder that was closed.
  const close = () => {
    const searchParams = new URLSearchParams(location.search);
    searchParams.delete('folder');
    searchParams.delete('path');
    navigate(
      { search: searchParams.toString(), hash: location.hash },
      { replace: true },
    );
  };

  return (
    <BAIErrorBoundary resetKeys={[normalizedFolderId]} onError={close}>
      {/* Rendered while closed too, so the lazy chunk is resolved before the
          first click; the modal unmounts its own content after each close
          (FR-4005). Its own Suspense, so the chunk never holds back the login
          view it shares a boundary with in routes.tsx. */}
      <Suspense fallback={null}>
        <FolderExplorerModal
          vfolderID={normalizedFolderId || ''}
          open={!!normalizedFolderId}
          onRequestClose={close}
        />
      </Suspense>
    </BAIErrorBoundary>
  );
};

export default FolderExplorerOpener;

export const useFolderExplorerOpener = () => {
  const [, setFolderId] = useQueryState(
    'folder',
    // Push (nuqs defaults to replace), so Back closes a folder opened in-app.
    parseAsString.withOptions({ history: 'push' }),
  );

  const location = useLocation();
  // a function to generate new path with folder id based on current path
  const generateFolderPath = (id: string) => {
    // get current path
    const searchParams = new URLSearchParams(location.search);
    // set folder id
    searchParams.set('folder', id);
    return {
      pathname: location.pathname,
      search: searchParams.toString(),
    };
  };

  return {
    open: (id: string) => {
      setFolderId(id);
    },
    generateFolderPath,
  };
};
