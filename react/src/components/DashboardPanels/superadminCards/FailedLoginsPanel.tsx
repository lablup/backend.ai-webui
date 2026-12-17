/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { FailedLoginsPanelQuery } from '../../../__generated__/FailedLoginsPanelQuery.graphql';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import ScopedCard from '../cards/ScopedCard';
import StatRow from '../charts/StatRow';
import { readPrimary } from '../panelPermission';
import { withinWindow, type DateTimeWindow } from '../timeRange';
import type { PanelComponentProps } from '../types';
import { useResetPageOn } from '../useResetPageOn';
import { LOGIN_FAILURE_RESULTS } from './superadminCardData';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIFlex,
  BAITable,
  tokenColorForStatus,
  type GraphQLFilter,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const failedLoginFilter = (
  domainId: string,
  window: DateTimeWindow,
): GraphQLFilter => ({
  ...withinWindow('createdAt', window),
  domainId: { equals: domainId },
  result: { in: [...LOGIN_FAILURE_RESULTS] },
});

const FailedLogins: React.FC<{
  domainId: string;
  /** The range setting; a new one starts the list on page 1. */
  range: string;
  timeRange: DateTimeWindow;
  fetchKey: string;
}> = ({ domainId, range, timeRange, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 5 });
  useResetPageOn([domainId, range], setTablePaginationOption);
  const variables: FailedLoginsPanelQuery['variables'] = {
    failed: failedLoginFilter(domainId, timeRange),
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
  };
  const deferredVariables = useDeferredValue(variables);
  const data = useLazyLoadQuery<FailedLoginsPanelQuery>(
    graphql`
      query FailedLoginsPanelQuery(
        $failed: AdminLoginHistoryFilter!
        $limit: Int!
        $offset: Int!
      ) {
        failedLogins: adminLoginHistories(
          filter: $failed
          orderBy: [{ createdAt: DESC }]
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          totalCount
          items {
            id
            result
            clientIp
            createdAt
            user {
              email
            }
          }
        }
      }
    `,
    deferredVariables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const failedLogins = readPrimary(data.failedLogins);
  const failed = failedLogins?.totalCount ?? 0;

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <StatRow
        items={[
          {
            key: 'failedLogins',
            label: t('dashboard.card.FailedLogins'),
            value: String(failed),
          },
        ]}
      />
      <BAITable
        size="small"
        rowKey="id"
        resizable={false}
        scroll={{ x: 'max-content' }}
        dataSource={[...(failedLogins?.items ?? [])]}
        loading={deferredVariables !== variables}
        columns={[
          {
            key: 'createdAt',
            title: t('loginHistory.LoginTime'),
            render: (_value, login) =>
              login.createdAt ? dayjs(login.createdAt).format('ll LTS') : '-',
          },
          {
            key: 'user',
            title: t('credential.UserID'),
            render: (_value, login) => login.user?.email ?? '-',
          },
          {
            key: 'result',
            title: t('loginHistory.Result'),
            render: (_value, login) => (
              <Token
                color={tokenColorForStatus('loginHistory', login.result)}
                label={login.result}
              />
            ),
          },
          {
            key: 'clientIp',
            title: t('loginHistory.ClientIp'),
            render: (_value, login) => login.clientIp || '-',
          },
        ]}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: failed,
          onChange: (current, pageSize) =>
            setTablePaginationOption({ current, pageSize }),
        }}
      />
    </BAIFlex>
  );
};

/** The domain's failed sign-ins in the card's range. */
const FailedLoginsPanel: React.FC<PanelComponentProps> = ({
  scope,
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const heading = {
    title: t('dashboard.card.FailedLogins'),
    tooltip: t('dashboard.card.FailedLoginsTooltip'),
  };
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{ project: heading, domain: heading }}
    >
      {(cardScope, key) =>
        cardScope.kind === 'domain' ? (
          <FailedLogins
            domainId={cardScope.domainId}
            range={vars.range}
            timeRange={vars.timeRange}
            fetchKey={key}
          />
        ) : null
      }
    </ScopedCard>
  );
};

export default FailedLoginsPanel;
