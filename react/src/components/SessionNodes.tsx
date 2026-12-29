/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  SessionNodesFragment$data,
  SessionNodesFragment$key,
} from '../__generated__/SessionNodesFragment.graphql';
import { getRowOpenProps } from '../helper/rowOpenProps';
import { isSessionTerminable } from '../helper/sessionStatus';
import { useWebUINavigate } from '../hooks';
import { useEffectiveUserRole } from '../hooks/useIsDomainAdmin';
import { useProjectPath } from '../hooks/useRouteScope';
import {
  getUtilizationMetricName,
  SessionUtilizationContext,
  useSessionUtilization,
  type SessionUtilizationScope,
} from '../hooks/useSessionUtilization';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import EditSessionPriorityModal from './ComputeSessionNodeItems/EditSessionPriorityModal';
import SessionReservation from './ComputeSessionNodeItems/SessionReservation';
import SessionSlotCell from './ComputeSessionNodeItems/SessionSlotCell';
import SessionStatusBadge from './ComputeSessionNodeItems/SessionStatusBadge';
import TerminateSessionModal from './ComputeSessionNodeItems/TerminateSessionModal';
import { Token } from '@lablup/ui-common/Token';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  filterOutEmpty,
  filterOutNullAndUndefined,
  BAIColumnType,
  BAIFlex,
  BAIId,
  BAIText,
  BAITable,
  BAITableProps,
  BAISessionAgentIds,
  BAINameActionCell,
  BAISessionTypeToken,
  BAISessionClusterMode,
  BAIUnmountAfterClose,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { PowerOffIcon, SettingsIcon } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';
import { useLocation } from 'react-router-dom';

export type SessionNodeInList = NonNullable<SessionNodesFragment$data[number]>;

const availableSessionSorterKeys = [
  'name',
  'state',
  'tier',
  'priority',
  'createdAt',
  'terminatedAt',
] as const;

export const availableSessionSorterValues = [
  ...availableSessionSorterKeys,
  ...availableSessionSorterKeys.map((key) => `-${key}` as const),
] as const;

const isEnableSorter = (key: string) => {
  return _.includes(availableSessionSorterKeys, key);
};

interface SessionNodesProps extends Omit<
  BAITableProps<SessionNodeInList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  sessionsFrgmt: SessionNodesFragment$key;
  disableSorter?: boolean;
  /**
   * The scope that lists the sessions, to read their utilization in one
   * request per metric. `null` reads every session (admin list); leave it out
   * to skip the utilization.
   */
  utilizationScope?: SessionUtilizationScope;
  /** Shows the tier and priority columns and the tier edit action. */
  enableTierColumns?: boolean;
  onChangeOrder?: (
    order: (typeof availableSessionSorterValues)[number] | null,
  ) => void;
}

/**
 * A row opens the session drawer (`?sessionDetail=`), which the page mounts;
 * the name links to the session page of the current console.
 */
const SessionNodes: React.FC<SessionNodesProps> = ({
  sessionsFrgmt,
  disableSorter,
  enableTierColumns,
  utilizationScope,
  onChangeOrder,
  ...tableProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const userRole = useEffectiveUserRole();
  const location = useLocation();
  const webUINavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const loginConfig = useEffectiveLoginConfig();
  const [terminateTarget, setTerminateTarget] =
    useState<SessionNodeInList | null>(null);
  const [editTierTarget, setEditTierTarget] =
    useState<SessionNodeInList | null>(null);

  const sessions = useFragment(
    graphql`
      fragment SessionNodesFragment on Session @relay(plural: true) {
        id @required(action: NONE)
        entityId @required(action: NONE)
        name
        state
        desiredState
        result
        resourceAllocation {
          used {
            slotName
            quantity
          }
          requested {
            slotName
            quantity
          }
        }
        tier
        priority
        createdAt
        terminatedAt
        ...SessionStatusBadgeFragment
        ...SessionReservationFragment
        ...SessionSlotCellFragment
        ...SessionDetailDrawerFragment
        ...BAISessionAgentIdsFragment
        ...BAISessionTypeTokenFragment
        ...BAISessionClusterModeFragment
        ...TerminateSessionModalFragment
        ...EditSessionPriorityModalFragment
        mainKernelGroup {
          id
          imageName
        }
        domain {
          id
          name
        }
        project {
          id
          name
        }
        resourceGroup {
          id
          name
        }
        user {
          id
          email
        }
        dependencies {
          id
          entityId
          name
        }
      }
    `,
    sessionsFrgmt,
  );

  const filteredSessions = filterOutNullAndUndefined(sessions);

  const runningSessions = filteredSessions.filter(
    (session) => session.state === 'RUNNING',
  );
  const utilization = useSessionUtilization(
    utilizationScope ?? null,
    _.uniq(
      runningSessions.flatMap((session) =>
        [
          ...session.resourceAllocation.used,
          ...session.resourceAllocation.requested,
        ]
          .filter((slot) => _.toNumber(slot.quantity) > 0)
          .map((slot) => getUtilizationMetricName(slot.slotName)),
      ),
    ),
    utilizationScope !== undefined && runningSessions.length > 0,
  );

  const columns = _.map(
    filterOutEmpty<BAIColumnType<SessionNodeInList>>([
      {
        key: 'name',
        title: t('session.SessionName'),
        dataIndex: 'name',
        render: (name: string, session) => {
          return (
            <BAINameActionCell
              title={name}
              showActions="always"
              to={buildProjectPath(`session/${session.entityId}`)}
              actions={filterOutEmpty([
                enableTierColumns && {
                  key: 'editTier',
                  title: t('button.Settings'),
                  icon: <SettingsIcon />,
                  // The tier orders the pending queue, so it can only change
                  // while the session is PENDING.
                  disabled: session.state !== 'PENDING',
                  onClick: () => setEditTierTarget(session),
                },
                {
                  key: 'terminate',
                  title: t('session.TerminateSession'),
                  icon: <PowerOffIcon />,
                  type: 'danger' as const,
                  disabled: !isSessionTerminable(
                    session.state,
                    session.desiredState,
                  ),
                  onClick: () => setTerminateTarget(session),
                },
              ])}
            />
          );
        },
        sorter: isEnableSorter('name'),
        required: true,
        fixed: 'left',
      },
      {
        // The filter supports searching by session `id`, so the ID is
        // available as a column too. Hidden by default; surfaced via column
        // settings / `defaultColumnOverrides`. Mirrors BAISessionNodesV2.
        key: 'sessionId',
        title: t('session.SessionId'),
        defaultHidden: true,
        render: (__, session) => <BAIId uuid={session.entityId} />,
      },
      {
        key: 'state',
        title: t('session.Status'),
        dataIndex: 'state',
        sorter: isEnableSorter('state'),
        render: (__, session) => <SessionStatusBadge sessionFrgmt={session} />,
      },
      {
        key: 'result',
        dataIndex: 'result',
        title: t('session.Result'),
        defaultHidden: true,
        render: (result: string | null) => result || '-',
      },
      enableTierColumns && {
        key: 'tier',
        title: t('session.Tier'),
        dataIndex: 'tier',
        sorter: isEnableSorter('tier'),
        render: (tier: number) => String(tier),
      },
      enableTierColumns && {
        key: 'priority',
        title: t('session.Priority'),
        dataIndex: 'priority',
        sorter: isEnableSorter('priority'),
        render: (priority: number) => String(priority),
      },
      {
        key: 'accelerator',
        title: t('session.launcher.AIAccelerator'),
        exportKey: ['resource_used', 'resource_requested'],
        render: (__, session) => {
          return <SessionSlotCell sessionFrgmt={session} type="accelerator" />;
        },
      },
      {
        key: 'cpu',
        title: t('session.launcher.CPU'),
        exportKey: ['resource_used', 'resource_requested'],
        render: (__, session) => {
          return <SessionSlotCell sessionFrgmt={session} type="cpu" />;
        },
      },
      {
        key: 'mem',
        title: t('session.launcher.Memory'),
        exportKey: ['resource_used', 'resource_requested'],
        render: (__, session) => {
          return <SessionSlotCell sessionFrgmt={session} type="mem" />;
        },
      },
      {
        key: 'elapsedTime',
        title: t('session.ElapsedTime'),
        render: (__, session) => {
          return (
            <SessionReservation mode="simple-elapsed" sessionFrgmt={session} />
          );
        },
      },
      {
        key: 'environment',
        title: t('session.launcher.Environments'),
        defaultHidden: true,
        exportKey: 'main_kernel_image',
        render: (__, session) => {
          const imageName = session.mainKernelGroup?.imageName;
          return imageName ? (
            <BAIText
              ellipsis={{ tooltip: imageName }}
              style={{ maxWidth: 240 }}
            >
              {imageName}
            </BAIText>
          ) : (
            '-'
          );
        },
      },
      {
        key: 'resourceGroup',
        title: t('session.ResourceGroup'),
        defaultHidden: true,
        exportKey: 'resource_group_name',
        render: (__, session) => session.resourceGroup?.name || '-',
      },
      {
        key: 'sessionType',
        title: t('session.SessionType'),
        defaultHidden: true,
        exportKey: 'session_type',
        render: (__, session) => <BAISessionTypeToken sessionFrgmt={session} />,
      },
      {
        key: 'clusterMode',
        title: t('session.ClusterMode'),
        defaultHidden: true,
        render: (__, session) => (
          <BAISessionClusterMode sessionFrgmt={session} />
        ),
      },
      {
        key: 'dependencies',
        title: t('session.launcher.Dependencies'),
        defaultHidden: true,
        render: (__, session) => {
          if (_.isEmpty(session.dependencies)) {
            return '-';
          }
          return (
            <BAIFlex gap="xs" wrap="wrap">
              {_.map(session.dependencies, (dependency) => (
                <Tooltip
                  key={dependency.entityId}
                  content={t('session.DependsOn')}
                >
                  <Token label={`→ ${dependency.name}`} />
                </Tooltip>
              ))}
            </BAIFlex>
          );
        },
      },
      {
        key: 'createdAt',
        dataIndex: 'createdAt',
        title: t('session.CreatedAt'),
        defaultHidden: true,
        sorter: isEnableSorter('createdAt'),
        render: (createdAt: string) => dayjs(createdAt).format('LLL') || '-',
      },
      {
        key: 'terminatedAt',
        dataIndex: 'terminatedAt',
        title: t('session.TerminatedAt'),
        defaultHidden: true,
        sorter: isEnableSorter('terminatedAt'),
        render: (terminatedAt: string | null) =>
          terminatedAt ? dayjs(terminatedAt).format('LLL') : '-',
      },
      {
        key: 'domain',
        title: t('session.Domain'),
        defaultHidden: true,
        render: (__, session) => session.domain?.name || '-',
      },
      {
        key: 'project',
        title: t('data.Project'),
        defaultHidden: true,
        render: (__, session) => session.project?.name || '-',
      },
      (userRole === 'superadmin' || !loginConfig.hideAgents) && {
        key: 'agent',
        title: t('session.Agent'),
        defaultHidden: false,
        exportKey: 'kernel_agent',
        render: (__, session) => <BAISessionAgentIds sessionFrgmt={session} />,
      },
      (userRole === 'superadmin' || userRole === 'admin') && {
        key: 'owner',
        title: t('session.launcher.OwnerEmail'),
        defaultHidden: false,
        exportKey: 'user_email',
        render: (__, session) => session.user?.email || '-',
      },
    ]),
    (column) => {
      return disableSorter ? _.omit(column, 'sorter') : column;
    },
  );

  return (
    <SessionUtilizationContext.Provider value={utilization}>
      <BAITable
        scroll={{ x: 'max-content' }}
        resizable
        rowKey={'id'}
        size="small"
        dataSource={filteredSessions}
        columns={columns}
        onRow={(session) =>
          getRowOpenProps(() => {
            const params = new URLSearchParams(location.search);
            params.set('sessionDetail', session.entityId);
            // The fragment in the location state saves the drawer a fetch.
            webUINavigate(
              {
                pathname: location.pathname,
                hash: location.hash,
                search: params.toString(),
              },
              {
                state: {
                  sessionDetailDrawerFrgmt: session,
                  createdAt: new Date().toISOString(),
                },
              },
            );
          })
        }
        onChangeOrder={(order) => {
          onChangeOrder?.(
            (order as (typeof availableSessionSorterValues)[number]) || null,
          );
        }}
        {...tableProps}
      />
      <TerminateSessionModal
        sessionFrgmts={terminateTarget ? [terminateTarget] : []}
        open={!!terminateTarget}
        onRequestClose={() => setTerminateTarget(null)}
      />
      <BAIUnmountAfterClose>
        <EditSessionPriorityModal
          sessionFrgmts={editTierTarget ? [editTierTarget] : null}
          open={!!editTierTarget}
          onRequestClose={() => setEditTierTarget(null)}
        />
      </BAIUnmountAfterClose>
    </SessionUtilizationContext.Provider>
  );
};

export default SessionNodes;
