/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AdminResourceGroupFilter,
  ResourceGroupFairShareStepQuery,
  ResourceGroupOrderBy,
} from '../../../../__generated__/ResourceGroupFairShareStepQuery.graphql';
import { useBAIOffsetPageStateOnSearchParam } from '../../../../hooks/reactPaginationQueryOptions';
import FairShareStepToolbar from './FairShareStepToolbar';
import ResourceGroupFairShareTable, {
  resourceGroupOrderFields,
} from './ResourceGroupFairShareTable';
import { BAIFlex } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface ResourceGroupFairShareStepProps {
  loading?: boolean;
  onClickResourceGroup?: (resourceGroupId: string) => void;
}

const ResourceGroupFairShareStep: React.FC<ResourceGroupFairShareStepProps> = ({
  loading,
  onClickResourceGroup,
}) => {
  'use memo';

  const { t } = useTranslation();

  const page = useBAIOffsetPageStateOnSearchParam<
    AdminResourceGroupFilter,
    ResourceGroupOrderBy
  >({
    pageSize: 10,
    order: 'name',
    orderFields: resourceGroupOrderFields,
  });
  const deferredVariables = useDeferredValue(page.variables);
  const deferredFetchKey = page.queryOptions.fetchKey;

  const { adminResourceGroups } =
    useLazyLoadQuery<ResourceGroupFairShareStepQuery>(
      graphql`
        query ResourceGroupFairShareStepQuery(
          $filter: AdminResourceGroupFilter
          $orderBy: [ResourceGroupOrderBy!]
          $limit: Int
          $offset: Int
        ) {
          adminResourceGroups(
            filter: $filter
            orderBy: $orderBy
            limit: $limit
            offset: $offset
          ) {
            totalCount
            items {
              ...ResourceGroupFairShareTableFragment
            }
          }
        }
      `,
      deferredVariables,
      page.queryOptions,
    );

  return (
    <BAIFlex direction="column" align="stretch" gap="xs">
      <FairShareStepToolbar
        filterProperties={[
          {
            key: 'name',
            propertyLabel: t('fairShare.Name'),
            type: 'string',
          },
          {
            key: 'description',
            propertyLabel: t('resourceGroup.Description'),
            type: 'string',
          },
          {
            key: 'isActive',
            propertyLabel: t('resourceGroup.ActiveStatus'),
            type: 'boolean',
          },
          {
            key: 'isPublic',
            propertyLabel: t('resourceGroup.PublicStatus'),
            type: 'boolean',
          },
        ]}
        filterValue={page.filter || {}}
        onChangeFilter={(filter) => page.setFilter(filter)}
        fetchKeyLoading={page.fetchKey !== deferredFetchKey}
        onRefresh={() => {
          page.updateFetchKey();
        }}
      />
      <ResourceGroupFairShareTable
        resourceGroupNodeFragment={adminResourceGroups?.items || null}
        onClickGroup={onClickResourceGroup}
        loading={
          loading ||
          page.variables !== deferredVariables ||
          page.fetchKey !== deferredFetchKey
        }
        order={page.order}
        onChangeOrder={(order) => page.setOrder(order)}
        pagination={{
          pageSize: page.tablePaginationOption.pageSize,
          total: adminResourceGroups?.totalCount || 0,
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
    </BAIFlex>
  );
};

export default ResourceGroupFairShareStep;
