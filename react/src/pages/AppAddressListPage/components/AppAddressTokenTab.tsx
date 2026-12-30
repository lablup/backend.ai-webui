/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AppAddressTokenTableQuery,
  IngressAccessTokenOrderBy,
} from '../../../__generated__/AppAddressTokenTableQuery.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useUrlProjectValidity } from '../../../hooks/useUrlProjectValidity';
import {
  appAddressTokenTableQuery,
  default as AppAddressTokenTable,
} from './AppAddressTokenTable';
import {
  BAIFlex,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISkeleton,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import {
  Suspense,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { fetchQuery, useRelayEnvironment } from 'react-relay';
import { useParams } from 'react-router-dom';

const tokenUseParser = parseAsStringLiteral(['shared', 'personal']).withDefault(
  'shared',
);

const AppAddressTokenTab: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const environment = useRelayEnvironment();
  const { projectName } = useParams<{ projectName: string }>();
  // The URL project, never the header's (ADR 0001).
  const projectId = useUrlProjectValidity().resolvedId ?? '';
  // Set when a read fails, so that the change it would show is read again.
  const [needsRead, setNeedsRead] = useState(false);

  const page = useBAIOffsetPageStateOnSearchParam<
    never,
    IngressAccessTokenOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['createdAt', 'expiresAt'],
  });
  const [tokenUse, setTokenUse] = useQueryState(
    'tokenUse',
    tokenUseParser.withOptions({ history: 'replace' }),
  );

  // The URL keeps its page across a project switch.
  const shownProjectName = useRef(projectName);
  const goToFirstPage = useEffectEvent(() => {
    page.setTablePaginationOption({ current: 1 });
  });
  useEffect(() => {
    if (shownProjectName.current === projectName) return;
    shownProjectName.current = projectName;
    goToFirstPage();
  }, [projectName]);

  const variables: AppAddressTokenTableQuery['variables'] = {
    projectId,
    // The largest page the server gives.
    limit: Math.min(page.variables.limit, 100),
    offset: page.variables.offset,
    filter: { hasUser: tokenUse === 'personal' },
    orderBy: page.variables.orderBy,
  };
  const deferredVariables = useDeferredValue(variables);
  // The tokens of another project are never drawn.
  const shownVariables =
    deferredVariables.projectId === projectId ? deferredVariables : variables;
  // Reads again into the same records, so a failed read keeps what is on screen.
  const reread = () => {
    fetchQuery<AppAddressTokenTableQuery>(
      environment,
      appAddressTokenTableQuery,
      shownVariables,
      { fetchPolicy: 'network-only' },
    ).subscribe({
      complete: () => setNeedsRead(false),
      error: () => setNeedsRead(true),
    });
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex>
        <BAISegmentedControl
          aria-label={t('appAddress.TokenUse')}
          value={tokenUse}
          onChange={(value) => {
            setTokenUse(value as 'shared' | 'personal');
            page.setTablePaginationOption({ current: 1 });
          }}
        >
          <BAISegmentedControlItem
            value="shared"
            label={t('appAddress.TokenUseShared')}
          />
          <BAISegmentedControlItem
            value="personal"
            label={t('appAddress.TokenUsePersonal')}
          />
        </BAISegmentedControl>
      </BAIFlex>
      <BAIErrorBoundary key={projectId} resetKeys={[shownVariables]}>
        <Suspense fallback={<BAISkeleton />}>
          <AppAddressTokenTable
            variables={shownVariables}
            page={page}
            isLoading={!_.isEqual(shownVariables, variables)}
            needsRead={needsRead}
            onReread={reread}
          />
        </Suspense>
      </BAIErrorBoundary>
    </BAIFlex>
  );
};

export default AppAddressTokenTab;
