/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  PendingSessionNodeListQuery,
  PendingSessionNodeListQuery$data,
} from '../../../__generated__/PendingSessionNodeListQuery.graphql';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import EditSessionPriorityModal from '../../../components/ComputeSessionNodeItems/EditSessionPriorityModal';
import SessionNodes from '../../../components/SessionNodes';
import { Form } from '../../../form-engine';
import { handleRowSelectionChange } from '../../../helper';
import { useWebUINavigate } from '../../../hooks';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAlert,
  BAIButton,
  BAIFlex,
  BAIResourceGroupSelect,
  BAISelectionLabel,
  BAIUnmountAfterClose,
  filterOutNullAndUndefined,
  useAdminResourceGroups,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { SettingsIcon } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useLocation } from 'react-router-dom';

type PendingSessionNode = NonNullable<
  NonNullable<
    PendingSessionNodeListQuery$data['adminSessions']
  >['items'][number]
>;

const PendingSessionNodeList: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const [selectedResourceGroup, setSelectedResourceGroup] = useQueryState(
    'resourceGroup',
    parseAsString.withOptions({ history: 'replace' }),
  );

  // Superadmin scope: every active resource group, not the current project's
  // subset. Same query as the select below, so Relay issues it once. The
  // select's value is the resource group `entityId`.
  const resourceGroups = useAdminResourceGroups({ isActive: true });
  const resourceGroupIds = _.map(resourceGroups, 'entityId');
  // A stale, inactive or empty `resourceGroup` param must not reach the
  // query: fall back to the first active group.
  const currentResourceGroup = _.includes(
    resourceGroupIds,
    selectedResourceGroup,
  )
    ? (selectedResourceGroup ?? undefined)
    : _.first(resourceGroupIds);
  const deferredCurrentResourceGroup = useDeferredValue(currentResourceGroup);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.PendingSessionNodeList',
  );

  const [selectedSessionList, setSelectedSessionList] = useState<
    PendingSessionNode[]
  >([]);
  const [openBulkEditPriorityModal, setOpenBulkEditPriorityModal] =
    useState(false);

  const webUINavigate = useWebUINavigate();
  const location = useLocation();

  const {
    variables: pageVariables,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
    queryOptions,
  } = useBAIOffsetPageStateOnSearchParam({
    pageSize: 10,
    orderFields: [],
  });

  const queryVariables = {
    // Without an active resource group the query is skipped.
    skip: !deferredCurrentResourceGroup,
    resourceGroupId: deferredCurrentResourceGroup ?? '',
    limit: pageVariables.limit,
    offset: pageVariables.offset,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { adminSessions } = useLazyLoadQuery<PendingSessionNodeListQuery>(
    graphql`
      query PendingSessionNodeListQuery(
        $skip: Boolean!
        $resourceGroupId: UUID!
        $limit: Int
        $offset: Int
      ) {
        adminSessions(
          filter: {
            state: { equals: PENDING }
            resourceGroupId: { equals: $resourceGroupId }
          }
          orderBy: [{ tier: DESC }, { createdAt: ASC }]
          limit: $limit
          offset: $offset
        ) @skip(if: $skip) {
          totalCount
          items {
            id
            ...SessionDetailDrawerFragment
            ...SessionNodesFragment
            ...EditSessionPriorityModalFragment
          }
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );
  const pendingSessions = filterOutNullAndUndefined(adminSessions?.items ?? []);

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIAlert
        type="info"
        showIcon
        description={t('adminSession.PendingSessionsScopedToResourceGroup')}
      />
      <BAIFlex align="stretch" justify="between">
        <Form.Item
          label={t('session.ResourceGroup')}
          style={{ marginBottom: 0 }}
        >
          <BAIResourceGroupSelect
            filter={{ isActive: true }}
            style={{ minWidth: 100 }}
            loading={currentResourceGroup !== deferredCurrentResourceGroup}
            popupMatchSelectWidth={false}
            tooltip={t('general.ResourceGroup')}
            value={currentResourceGroup}
            onChange={(value) => {
              setSelectedResourceGroup(value ?? null);
              setTablePaginationOption({ current: 1 });
              setSelectedSessionList([]);
            }}
          />
        </Form.Item>
        <BAIFlex gap="xs">
          {selectedSessionList.length > 0 && (
            <>
              <BAISelectionLabel
                count={selectedSessionList.length}
                onClearSelection={() => setSelectedSessionList([])}
              />
              <Tooltip
                content={t('button.Settings')}
                placement="above"
                alignment="start"
              >
                <BAIButton
                  icon={
                    <SettingsIcon style={{ color: token('--color-info') }} />
                  }
                  onClick={() => {
                    setOpenBulkEditPriorityModal(true);
                  }}
                />
              </Tooltip>
            </>
          )}
          <AutoUpdateFetchKeyButton
            settingId="pending-session-list"
            defaultAutoUpdateDelay={10_000}
            loading={
              deferredQueryVariables !== queryVariables ||
              queryOptions.fetchKey !== fetchKey
            }
            value={fetchKey}
            onChange={(newFetchKey) => {
              updateFetchKey(newFetchKey);
            }}
          />
        </BAIFlex>
      </BAIFlex>

      <SessionNodes
        disableSorter
        enableTierColumns
        rowSelection={{
          type: 'checkbox',
          preserveSelectedRowKeys: true,
          getCheckboxProps(record) {
            // Priority is only editable while the session is PENDING.
            return {
              disabled: record.state !== 'PENDING',
            };
          },
          onChange: (selectedRowKeys) => {
            handleRowSelectionChange(
              selectedRowKeys,
              pendingSessions,
              setSelectedSessionList,
            );
          },
          selectedRowKeys: _.map(selectedSessionList, (i) => i.id),
        }}
        onClickSessionName={(session) => {
          // Set sessionDetailDrawerFrgmt in location state via webUINavigate
          // instead of directly setting sessionDetailId query param
          // to avoid additional fetch in SessionDetailDrawer
          const newSearchParams = new URLSearchParams(location.search);
          newSearchParams.set('sessionDetail', session.entityId);
          webUINavigate(
            {
              pathname: location.pathname,
              hash: location.hash,
              search: newSearchParams.toString(),
            },
            {
              state: {
                sessionDetailDrawerFrgmt: session,
                createdAt: new Date().toISOString(),
              },
            },
          );
        }}
        loading={deferredQueryVariables !== queryVariables}
        sessionsFrgmt={pendingSessions}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: adminSessions?.totalCount ?? 0,
          onChange: (current, pageSize) => {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              setTablePaginationOption({ current, pageSize });
            }
          },
        }}
        tableSettings={{
          columnOverrides: columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
      />
      <BAIUnmountAfterClose>
        <EditSessionPriorityModal
          sessionFrgmts={selectedSessionList}
          open={openBulkEditPriorityModal}
          onRequestClose={(success) => {
            setOpenBulkEditPriorityModal(false);
            if (success) {
              setSelectedSessionList([]);
              updateFetchKey();
            }
          }}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default PendingSessionNodeList;
