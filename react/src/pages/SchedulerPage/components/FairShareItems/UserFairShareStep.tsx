/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  UserFairShareOrderBy,
  UserFairShareStepQuery,
} from '../../../../__generated__/UserFairShareStepQuery.graphql';
import { handleRowSelectionChange } from '../../../../helper';
import { useBAIOffsetPageStateOnSearchParam } from '../../../../hooks/reactPaginationQueryOptions';
import FairShareStepToolbar from './FairShareStepToolbar';
import FairShareWeightSettingModal from './FairShareWeightSettingModal';
import ResourceGroupSchedulerTypeAlert from './ResourceGroupSchedulerTypeAlert';
import UsageBucketModal from './UsageBucketModal';
import UserFairShareTable, {
  userFairShareOrderFields,
  UserFairShare,
} from './UserFairShareTable';
import UserResourceGroupAlert from './UserResourceGroupAlert';
import { BAIFlex, BAIUnmountAfterClose } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Suspense, useDeferredValue, useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface UserFairShareStepProps {
  resourceGroupId: string;
  domainId: string;
  projectId: string;
  loading?: boolean;
}

const UserFairShareStep: React.FC<UserFairShareStepProps> = ({
  resourceGroupId,
  domainId,
  projectId,
  loading,
}) => {
  'use memo';

  const [selectedRows, setSelectedRows] = useState<Array<UserFairShare>>([]);
  const [selectedSingleRow, setSelectedSingleRow] =
    useState<UserFairShare | null>(null);
  const [openWeightSettingModal, setOpenWeightSettingModal] = useState(false);
  const [openUsageModal, setOpenUsageModal] = useState(false);

  const page = useBAIOffsetPageStateOnSearchParam<never, UserFairShareOrderBy>({
    pageSize: 10,
    order: '-createdAt',
    orderFields: userFairShareOrderFields,
  });
  const queryVariables = {
    resourceGroupId,
    projectId,
    limit: page.variables.limit,
    offset: page.variables.offset,
    orderBy: page.variables.orderBy,
  };
  const deferredVariables = useDeferredValue(queryVariables);
  const deferredFetchKey = page.queryOptions.fetchKey;

  const { resourceGroup, userFairShares } =
    useLazyLoadQuery<UserFairShareStepQuery>(
      graphql`
        query UserFairShareStepQuery(
          $resourceGroupId: UUID!
          $projectId: UUID!
          $orderBy: [UserFairShareOrderBy!]
          $limit: Int
          $offset: Int
        ) {
          resourceGroup(id: $resourceGroupId) {
            ...ResourceGroupSchedulerTypeAlertFragment
            ...FairShareWeightSettingModal_ResourceGroupFragment
          }
          userFairShares: scopedUserFairShares(
            scope: { resourceGroupIds: [$resourceGroupId] }
            filter: { projectId: { equals: $projectId } }
            orderBy: $orderBy
            limit: $limit
            offset: $offset
          )
            # FIXME: @required(action: THROW) can detect invalid URL params, but cannot distinguish other errors that cause null.
            @required(action: THROW) {
            totalCount
            items {
              ...UserFairShareTableFragment
            }
          }
        }
      `,
      deferredVariables,
      page.queryOptions,
    );

  const resourceGroupNode = resourceGroup;

  return (
    <BAIFlex direction="column" align="stretch" gap="xs">
      <ResourceGroupSchedulerTypeAlert resourceGroupFrgmt={resourceGroupNode} />
      <Suspense fallback={null}>
        <UserResourceGroupAlert
          resourceGroupId={resourceGroupId}
          domainId={domainId}
          projectId={projectId}
        />
      </Suspense>
      <FairShareStepToolbar
        fetchKeyLoading={page.fetchKey !== deferredFetchKey}
        onRefresh={() => {
          page.updateFetchKey();
        }}
        selection={{
          selectedCount: selectedRows.length,
          onClearSelection: () => setSelectedRows([]),
          onShowUsage: () => setOpenUsageModal(true),
          onBulkEdit: () => setOpenWeightSettingModal(true),
        }}
      />
      <UserFairShareTable
        userFairShareNodeFragment={userFairShares?.items || null}
        loading={
          loading ||
          queryVariables !== deferredVariables ||
          page.fetchKey !== deferredFetchKey
        }
        order={page.order}
        onChangeOrder={(order) => page.setOrder(order)}
        selectedRows={selectedRows}
        onRowSelect={(selectedRowKeys, currentPageItems) => {
          handleRowSelectionChange(
            selectedRowKeys,
            currentPageItems,
            setSelectedRows,
          );
        }}
        onOpenWeightSetting={(row) => {
          setSelectedSingleRow(row);
        }}
        pagination={{
          pageSize: page.tablePaginationOption.pageSize,
          total: userFairShares?.totalCount || 0,
          current: page.tablePaginationOption.current,
          onChange: (current, pageSize) => {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              page.setTablePaginationOption({
                current,
                pageSize,
              });
            }
          },
        }}
      />

      <BAIUnmountAfterClose>
        <FairShareWeightSettingModal
          open={!!selectedSingleRow || openWeightSettingModal}
          userFairShareFrgmt={
            selectedSingleRow ? [selectedSingleRow] : selectedRows
          }
          resourceGroupFrgmt={resourceGroupNode}
          onRequestClose={(success) => {
            if (success) {
              page.updateFetchKey();
              setSelectedRows([]);
            }
            setSelectedSingleRow(null);
            setOpenWeightSettingModal(false);
          }}
        />
      </BAIUnmountAfterClose>

      <BAIUnmountAfterClose>
        <UsageBucketModal
          open={openUsageModal}
          userFairShareFrgmt={selectedRows}
          onRequestClose={() => setOpenUsageModal(false)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default UserFairShareStep;
