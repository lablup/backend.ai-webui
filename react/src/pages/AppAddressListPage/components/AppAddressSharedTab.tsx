/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressSharedTableQuery } from '../../../__generated__/AppAddressSharedTableQuery.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useIsPersonalProject } from '../../../hooks/useAccessibleProjects';
import { useUrlProjectValidity } from '../../../hooks/useUrlProjectValidity';
import { acceptedAppShareCountAtom } from '../../../hooks/useVFolderInvitations';
import AppAddressSharedReadGate from './AppAddressSharedReadGate';
import {
  appAddressSharedTableQuery,
  default as AppAddressSharedTable,
} from './AppAddressSharedTable';
import { BAISkeleton } from 'backend.ai-ui';
import { useAtomValue } from 'jotai';
import * as _ from 'lodash-es';
import {
  Suspense,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useState,
} from 'react';
import { fetchQuery, useRelayEnvironment } from 'react-relay';
import { createOperationDescriptor, getRequest } from 'relay-runtime';

/** The apps shared to the viewer on their personal project, else to the URL project. */
const AppAddressSharedTab: React.FC = () => {
  'use memo';
  const environment = useRelayEnvironment();
  // The URL project, never the header's (ADR 0001).
  const projectId = useUrlProjectValidity().resolvedId ?? '';
  const isPersonal = useIsPersonalProject(projectId);
  // Set when a read fails, so that the change it would show is read again.
  const [needsRead, setNeedsRead] = useState(false);

  // The order is the query's own: the list has no column to sort by.
  const page = useBAIOffsetPageStateOnSearchParam<never, never>({
    pageSize: 10,
    orderFields: [],
  });

  const variables: AppAddressSharedTableQuery['variables'] = {
    isPersonal,
    scope: { recipientProjectIds: [projectId] },
    // The largest page the server gives.
    limit: Math.min(page.variables.limit, 100),
    offset: page.variables.offset,
  };
  const deferredVariables = useDeferredValue(variables);
  // The apps of another project are never drawn.
  const shownVariables =
    deferredVariables.scope.recipientProjectIds?.[0] === projectId
      ? deferredVariables
      : variables;
  // Reads again into the same records, so a failed read keeps what is on screen.
  const reread = () => {
    fetchQuery<AppAddressSharedTableQuery>(
      environment,
      appAddressSharedTableQuery,
      shownVariables,
      { fetchPolicy: 'network-only' },
    ).subscribe({
      complete: () => setNeedsRead(false),
      error: () => setNeedsRead(true),
    });
  };

  // Held here: the table's first read suspends, and would lose the count.
  const acceptedCount = useAtomValue(acceptedAppShareCountAtom);
  const [countAtMount] = useState(acceptedCount);
  const readAfterAccept = useEffectEvent(() => {
    const operation = createOperationDescriptor(
      getRequest(appAddressSharedTableQuery),
      shownVariables,
    );
    // A read under way began before the accept, and `fetchQuery` would join it.
    if (environment.isRequestActive(operation.request.identifier)) {
      // Relay drops the request only after telling it ended: read after that.
      const readNext = () => queueMicrotask(reread);
      fetchQuery<AppAddressSharedTableQuery>(
        environment,
        appAddressSharedTableQuery,
        shownVariables,
      ).subscribe({ complete: readNext, error: readNext });
    } else if (environment.check(operation).status !== 'missing') {
      // A list never read, as without the permission, is left unread.
      reread();
    }
  });
  useEffect(() => {
    if (acceptedCount !== countAtMount) readAfterAccept();
  }, [acceptedCount, countAtMount]);

  const table = (
    <AppAddressSharedTable
      variables={shownVariables}
      page={page}
      isLoading={!_.isEqual(shownVariables, variables)}
      needsRead={needsRead}
      onReread={reread}
    />
  );

  return (
    <BAIErrorBoundary key={projectId} resetKeys={[shownVariables]}>
      <Suspense fallback={<BAISkeleton />}>
        {isPersonal ? (
          table
        ) : (
          <AppAddressSharedReadGate projectId={projectId}>
            {table}
          </AppAddressSharedReadGate>
        )}
      </Suspense>
    </BAIErrorBoundary>
  );
};

export default AppAddressSharedTab;
