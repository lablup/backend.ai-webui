/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import DashboardPanelBoard from '../../components/DashboardPanels/DashboardPanelBoard';
import { DashboardRefreshProvider } from '../../components/DashboardPanels/DashboardRefreshContext';
import { PANEL_CATALOG } from '../../components/DashboardPanels/panelCatalog';
import FolderInvitationNotifier from '../../components/FolderInvitationNotifier';
import SessionDetailAndContainerLogOpenerLegacy from '../../components/SessionDetailAndContainerLogOpenerLegacy';
import StartFromURLDeepLinkOpener from '../../components/StartFromURLDeepLinkOpener';
import { useUrlProjectValidity } from '../../hooks/useUrlProjectValidity';
import type { ProjectContextOrNull } from '../../types/projectContext';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

/** The member dashboard: every card owns its query and follows the filter bar. */
const DashboardPage: React.FC = () => {
  'use memo';
  // The URL project, never the header's (ADR 0001): the header follows the URL only after an effect.
  const { urlProjectName, resolvedId } = useUrlProjectValidity();
  const project: ProjectContextOrNull =
    urlProjectName && resolvedId
      ? { id: resolvedId, name: urlProjectName }
      : null;
  return (
    <DashboardRefreshProvider>
      <DashboardPanelBoard
        page="project"
        project={project}
        catalog={PANEL_CATALOG}
        isRefetching={false}
        queryRefs={{}}
      />
      {/* The session cards and the custom session panels open the drawer through `sessionDetail`. */}
      <SessionDetailAndContainerLogOpenerLegacy project={project} />
      <StartFromURLDeepLinkOpener key={project?.id} />
      <ErrorBoundary
        // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
        fallback={null}
      >
        <Suspense fallback={null}>
          <FolderInvitationNotifier project={project} />
        </Suspense>
      </ErrorBoundary>
    </DashboardRefreshProvider>
  );
};

export default DashboardPage;
