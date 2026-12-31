/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentProjectValue } from '../hooks/useCurrentProject';
import { useIsProjectAgnosticPage } from '../hooks/useIsProjectAgnosticPage';
import { useProjectPath } from '../hooks/useRouteScope';
import { useUrlProjectValidity } from '../hooks/useUrlProjectValidity';
import { toProjectContext } from '../types/projectContext';
import { BAIUnmountAfterClose } from 'backend.ai-ui';
import { parseAsString, useQueryState } from 'nuqs';
import React from 'react';

const FolderInvitationResponseModal = React.lazy(
  () => import('./FolderInvitationResponseModal'),
);

// Mounted once at the router root, so the route is its only project signal (ADR-0001).
const FolderInvitationResponseModalOpener = () => {
  'use memo';
  const isProjectAgnosticPage = useIsProjectAgnosticPage();
  const currentProject = useCurrentProjectValue();
  const urlProjectId = useUrlProjectValidity().resolvedId;
  const buildProjectPath = useProjectPath();
  const project = isProjectAgnosticPage
    ? null
    : toProjectContext(currentProject);
  const [isInvitationOpen, setIsInvitationOpen] = useQueryState(
    'invitation',
    parseAsString.withOptions({ history: 'replace' }),
  );

  const closeModal = () => {
    setIsInvitationOpen(null);
  };

  return (
    <>
      <BAIUnmountAfterClose>
        <FolderInvitationResponseModal
          open={isInvitationOpen === 'true'}
          project={project}
          onCancel={closeModal}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <FolderInvitationResponseModal
          targetType="ingress"
          sharedAppsPath={`${buildProjectPath('app-addresses', { scope: 'project' })}?tab=shared`}
          open={isInvitationOpen === 'app'}
          // The list's project is the URL's; the header's follows a beat later.
          project={urlProjectId ? { id: urlProjectId } : project}
          onCancel={closeModal}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default FolderInvitationResponseModalOpener;
