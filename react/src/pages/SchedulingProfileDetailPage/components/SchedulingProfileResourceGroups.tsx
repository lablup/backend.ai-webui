/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ResourceGroupOrderBy,
  SchedulingProfileResourceGroupsQuery,
} from '../../../__generated__/SchedulingProfileResourceGroupsQuery.graphql';
import { getSessionTypeLabel } from '../../../helper/sessionTypeLabel';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { Token } from '@lablup/ui-common/Token';
import { BAIFlex, BAITable, tokenColorForStatus } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const SchedulingProfileResourceGroups: React.FC<{
  schedulingProfileId: string;
}> = ({ schedulingProfileId }) => {
  'use memo';
  const { t } = useTranslation();
  const { variables, queryOptions, order, setOrder, ...page } =
    useBAIOffsetPageStateOnSearchParam<never, ResourceGroupOrderBy>({
      pageSize: 10,
      order: 'name',
      orderFields: ['name', 'createdAt'],
    });
  const queryVariables = {
    id: schedulingProfileId,
    limit: variables.limit,
    offset: variables.offset,
    orderBy: variables.orderBy,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { schedulingProfile } =
    useLazyLoadQuery<SchedulingProfileResourceGroupsQuery>(
      graphql`
        query SchedulingProfileResourceGroupsQuery(
          $id: UUID!
          $limit: Int!
          $offset: Int!
          $orderBy: [ResourceGroupOrderBy!]
        ) {
          schedulingProfile(id: $id) {
            resourceGroups(limit: $limit, offset: $offset, orderBy: $orderBy) {
              items {
                id
                name
                isActive
                allowedSessionTypes
              }
              totalCount
            }
          }
        }
      `,
      deferredQueryVariables,
      queryOptions,
    );
  const resourceGroups = schedulingProfile?.resourceGroups;

  return (
    <BAITable
      scroll={{ x: 'max-content' }}
      rowKey="id"
      dataSource={resourceGroups?.items ?? []}
      loading={!_.isEqual(deferredQueryVariables, queryVariables)}
      order={order}
      onChangeOrder={setOrder}
      columns={[
        {
          key: 'name',
          title: t('resourceGroup.Name'),
          dataIndex: 'name',
          sorter: true,
        },
        {
          key: 'isActive',
          title: t('general.Status'),
          dataIndex: 'isActive',
          render: (isActive: boolean) => (
            <Token
              color={tokenColorForStatus(
                'resourceGroup',
                isActive ? 'ACTIVE' : 'INACTIVE',
              )}
              label={isActive ? t('general.Active') : t('general.Inactive')}
            />
          ),
        },
        {
          key: 'allowedSessionTypes',
          title: t('resourceGroup.AllowedSessionTypes'),
          dataIndex: 'allowedSessionTypes',
          render: (types: ReadonlyArray<string>) => (
            <BAIFlex gap="xs" wrap="wrap">
              {_.map(types, (type) => (
                <Token key={type} label={getSessionTypeLabel(t, type)} />
              ))}
            </BAIFlex>
          ),
        },
      ]}
      pagination={{
        ...page.tablePaginationOption,
        total: resourceGroups?.totalCount ?? 0,
        onChange: (current, pageSize) => {
          page.setTablePaginationOption({ current, pageSize });
        },
      }}
    />
  );
};

export default SchedulingProfileResourceGroups;
