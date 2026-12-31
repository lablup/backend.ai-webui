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
import AppAddressAccessTokenCreateModal from '../../AppAddressDetailPage/components/AppAddressAccessTokenCreateModal';
import type { IssuedAccessToken } from '../../AppAddressDetailPage/components/AppAddressAccessTokenModal';
import AppAddressAppSelect from './AppAddressAppSelect';
import {
  appAddressTokenTableQuery,
  default as AppAddressTokenTable,
} from './AppAddressTokenTable';
import {
  BAIFlex,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISkeleton,
  BAIUnmountAfterClose,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchQuery, useRelayEnvironment } from 'react-relay';

const tokenUseParser = parseAsStringLiteral(['shared', 'personal']).withDefault(
  'shared',
);

interface AppAddressTokenTabProps {
  isIssuing: boolean;
  onIssueClose: () => void;
  onTokenIssued: (issued: IssuedAccessToken) => void;
}

const AppAddressTokenTab: React.FC<AppAddressTokenTabProps> = ({
  isIssuing,
  onIssueClose,
  onTokenIssued,
}) => {
  'use memo';
  const { t } = useTranslation();
  const environment = useRelayEnvironment();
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
  const reread = (next = shownVariables) => {
    fetchQuery<AppAddressTokenTableQuery>(
      environment,
      appAddressTokenTableQuery,
      next,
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
            onReread={() => reread()}
          />
        </Suspense>
      </BAIErrorBoundary>
      <BAIUnmountAfterClose>
        <AppAddressAccessTokenCreateModal
          open={isIssuing}
          appField={<AppAddressAppSelect projectId={projectId} />}
          defaultUsage={tokenUse}
          onRequestClose={onIssueClose}
          onIssued={(issued, usage) => {
            onTokenIssued(issued);
            // The first page of the kind issued, read again even if shown.
            setTokenUse(usage);
            page.setTablePaginationOption({ current: 1 });
            reread({
              ...shownVariables,
              offset: 0,
              filter: { hasUser: usage === 'personal' },
            });
          }}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AppAddressTokenTab;
