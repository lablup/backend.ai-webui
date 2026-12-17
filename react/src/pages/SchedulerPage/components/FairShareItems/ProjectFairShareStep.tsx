/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ProjectFairShareOrderBy,
  ProjectFairShareStepQuery,
} from '../../../../__generated__/ProjectFairShareStepQuery.graphql';
import { handleRowSelectionChange } from '../../../../helper';
import { useBAIOffsetPageStateOnSearchParam } from '../../../../hooks/reactPaginationQueryOptions';
import FairShareStepToolbar from './FairShareStepToolbar';
import FairShareWeightSettingModal from './FairShareWeightSettingModal';
import ProjectFairShareTable, {
  projectFairShareOrderFields,
  ProjectFairShare,
} from './ProjectFairShareTable';
import ResourceGroupSchedulerTypeAlert from './ResourceGroupSchedulerTypeAlert';
import UsageBucketModal from './UsageBucketModal';
import { BAIFlex, BAIUnmountAfterClose } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useDeferredValue, useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface ProjectFairShareStepProps {
  resourceGroupId: string;
  domainId: string;
  loading?: boolean;
  onClickProject?: (projectId: string) => void;
}

const ProjectFairShareStep: React.FC<ProjectFairShareStepProps> = ({
  resourceGroupId,
  domainId,
  loading,
  onClickProject,
}) => {
  'use memo';

  const [selectedRows, setSelectedRows] = useState<Array<ProjectFairShare>>([]);
  const [selectedSingleRow, setSelectedSingleRow] =
    useState<ProjectFairShare | null>(null);
  const [openWeightSettingModal, setOpenWeightSettingModal] = useState(false);
  const [openUsageModal, setOpenUsageModal] = useState(false);

  const page = useBAIOffsetPageStateOnSearchParam<
    never,
    ProjectFairShareOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: projectFairShareOrderFields,
  });
  const queryVariables = {
    resourceGroupId,
    domainId,
    limit: page.variables.limit,
    offset: page.variables.offset,
    orderBy: page.variables.orderBy,
  };
  const deferredVariables = useDeferredValue(queryVariables);
  const deferredFetchKey = page.queryOptions.fetchKey;

  const { resourceGroup, projectFairShares } =
    useLazyLoadQuery<ProjectFairShareStepQuery>(
      graphql`
        query ProjectFairShareStepQuery(
          $resourceGroupId: UUID!
          $domainId: UUID!
          $orderBy: [ProjectFairShareOrderBy!]
          $limit: Int
          $offset: Int
        ) {
          resourceGroup(id: $resourceGroupId) {
            ...ResourceGroupSchedulerTypeAlertFragment
            ...FairShareWeightSettingModal_ResourceGroupFragment
          }
          projectFairShares: scopedProjectFairShares(
            scope: { resourceGroupIds: [$resourceGroupId] }
            filter: { domainId: { equals: $domainId } }
            orderBy: $orderBy
            limit: $limit
            offset: $offset
          )
            # FIXME: @required(action: THROW) can detect invalid URL params, but cannot distinguish other errors that cause null.
            @required(action: THROW) {
            totalCount
            items {
              ...ProjectFairShareTableFragment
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
      <ProjectFairShareTable
        projectFairShareNodeFragment={projectFairShares?.items || null}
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
        onClickProject={onClickProject}
        pagination={{
          pageSize: page.tablePaginationOption.pageSize,
          total: projectFairShares?.totalCount || 0,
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
          projectFairShareFrgmt={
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
          projectFairShareFrgmt={selectedRows}
          onRequestClose={() => setOpenUsageModal(false)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default ProjectFairShareStep;
