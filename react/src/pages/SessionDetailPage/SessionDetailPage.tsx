/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../../hooks';
import { useCurrentProjectValue } from '../../hooks/useCurrentProject';
import { useIsProjectAgnosticPage } from '../../hooks/useIsProjectAgnosticPage';
import { toProjectContext } from '../../types/projectContext';
import SessionDetail from './components/SessionDetail';
import { useLocation, useParams } from 'react-router-dom';
import { validate as isUUID } from 'uuid';

const SessionDetailPage: React.FC = () => {
  'use memo';
  useSuspendedBackendaiClient();
  // Three consoles share this page. ADR 0001: the page decides the project
  // context; the admin console has none.
  const currentProject = useCurrentProjectValue();
  const isProjectAgnosticPage = useIsProjectAgnosticPage();
  const project = isProjectAgnosticPage
    ? null
    : toProjectContext(currentProject);
  const { sessionId = '' } = useParams<{ sessionId: string }>();
  const { pathname } = useLocation();
  const listPath = pathname.replace(/\/[^/]+\/?$/, '');

  return (
    <SessionDetail
      key={sessionId}
      sessionId={sessionId}
      isValidId={isUUID(sessionId)}
      project={project}
      listPath={listPath}
    />
  );
};

export default SessionDetailPage;
