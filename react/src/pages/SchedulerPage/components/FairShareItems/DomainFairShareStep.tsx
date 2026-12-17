/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  DomainFairShareOrderBy,
  DomainFairShareStepQuery,
} from '../../../../__generated__/DomainFairShareStepQuery.graphql';
import { handleRowSelectionChange } from '../../../../helper';
import { useBAIOffsetPageStateOnSearchParam } from '../../../../hooks/reactPaginationQueryOptions';
import DomainFairShareTable, {
  domainFairShareOrderFields,
  DomainFairShare,
} from './DomainFairShareTable';
import FairShareStepToolbar from './FairShareStepToolbar';
import FairShareWeightSettingModal from './FairShareWeightSettingModal';
import ResourceGroupSchedulerTypeAlert from './ResourceGroupSchedulerTypeAlert';
import UsageBucketModal from './UsageBucketModal';
import { BAIFlex, BAIUnmountAfterClose } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useDeferredValue, useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface DomainFairShareStepProps {
  resourceGroupId: string;
  loading?: boolean;
  onClickDomain?: (domainId: string) => void;
}

const DomainFairShareStep: React.FC<DomainFairShareStepProps> = ({
  resourceGroupId,
  loading,
  onClickDomain,
}) => {
  'use memo';

  const [selectedRows, setSelectedRows] = useState<Array<DomainFairShare>>([]);
  const [selectedSingleRow, setSelectedSingleRow] =
    useState<DomainFairShare | null>(null);
  const [openWeightSettingModal, setOpenWeightSettingModal] = useState(false);
  const [openUsageModal, setOpenUsageModal] = useState(false);

  const page = useBAIOffsetPageStateOnSearchParam<
    never,
    DomainFairShareOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: domainFairShareOrderFields,
  });
  const queryVariables = {
    resourceGroupId,
    limit: page.variables.limit,
    offset: page.variables.offset,
    orderBy: page.variables.orderBy,
  };
  const deferredVariables = useDeferredValue(queryVariables);
  const deferredFetchKey = page.queryOptions.fetchKey;

  const { resourceGroup, domainFairShares } =
    useLazyLoadQuery<DomainFairShareStepQuery>(
      graphql`
        query DomainFairShareStepQuery(
          $resourceGroupId: UUID!
          $orderBy: [DomainFairShareOrderBy!]
          $limit: Int
          $offset: Int
        ) {
          resourceGroup(id: $resourceGroupId) {
            ...ResourceGroupSchedulerTypeAlertFragment
            ...FairShareWeightSettingModal_ResourceGroupFragment
          }
          domainFairShares: scopedDomainFairShares(
            scope: { resourceGroupIds: [$resourceGroupId] }
            orderBy: $orderBy
            limit: $limit
            offset: $offset
          )
            # FIXME: @required(action: THROW) can detect invalid URL params, but cannot distinguish other errors that cause null.
            @required(action: THROW) {
            totalCount
            items {
              ...DomainFairShareTableFragment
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
      <DomainFairShareTable
        domainFairShareNodeFragment={domainFairShares?.items || null}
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
        onClickDomain={onClickDomain}
        pagination={{
          pageSize: page.tablePaginationOption.pageSize,
          total: domainFairShares?.totalCount || 0,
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
          domainFairShareFrgmt={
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
          domainFairShareFrgmt={selectedRows}
          onRequestClose={() => setOpenUsageModal(false)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default DomainFairShareStep;
