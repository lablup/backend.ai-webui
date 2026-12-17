/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  ProjectAdminUsersPageQuery,
  ScopedUserFilter,
  UserOrderBy,
} from '../../__generated__/ProjectAdminUsersPageQuery.graphql';
import AutoUpdateFetchKeyButton from '../../components/AutoUpdateFetchKeyButton';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useCurrentProjectValue } from '../../hooks/useCurrentProject';
import {
  BAISkeleton,
  BAICard,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIAdminUserV2Table,
  combineFilters,
  BAISegmentedControl,
  BAISegmentedControlItem,
  toEntityLabelFilter,
  entityLabelFilterProperties,
  useIsLabelableEntityType,
} from 'backend.ai-ui';
import { parseAsStringLiteral, useQueryStates } from 'nuqs';
import React, { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const statusFilterValues = ['ACTIVE', 'INACTIVE'] as const;

interface ProjectAdminUsersContentProps {
  projectId: string;
}

const ProjectAdminUsersContent: React.FC<ProjectAdminUsersContentProps> = ({
  projectId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('user');

  const {
    variables,
    queryOptions,
    order,
    setOrder,
    filter,
    setFilter,
    ...page
  } = useBAIOffsetPageStateOnSearchParam<ScopedUserFilter, UserOrderBy>({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['email', 'username', 'createdAt', 'updatedAt'],
  });

  const [statusParam, setStatusParam] = useQueryStates(
    { status: parseAsStringLiteral(statusFilterValues).withDefault('ACTIVE') },
    { history: 'replace' },
  );

  // The property filter and a label-token click both land here.
  const applyFilter = (value: ScopedUserFilter | undefined) => {
    setFilter(value ?? null);
  };

  // The Inactive tab lists every user that cannot log in: an inactive user,
  // a deleted one and one being purged.
  const statusFilter: ScopedUserFilter =
    statusParam.status === 'ACTIVE'
      ? { isActive: true }
      : {
          state: { in: ['READY', 'DELETED', 'PURGING'] },
          OR: [{ isActive: false }, { state: { in: ['DELETED', 'PURGING'] } }],
        };

  const queryVariables = {
    scope: { projectIds: [projectId] },
    ...variables,
    filter: combineFilters<ScopedUserFilter>([statusFilter, variables.filter]),
  };

  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { scopedUsers } = useLazyLoadQuery<ProjectAdminUsersPageQuery>(
    graphql`
      query ProjectAdminUsersPageQuery(
        $scope: UserScope!
        $filter: ScopedUserFilter
        $orderBy: [UserOrderBy!]
        $limit: Int!
        $offset: Int!
      ) {
        scopedUsers(
          scope: $scope
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) {
          totalCount
          items {
            id
            ...BAIAdminUserV2TableFragment
          }
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  const total = scopedUsers.totalCount;

  const isLoading =
    deferredQueryVariables !== queryVariables ||
    queryOptions.fetchKey !== page.fetchKey;

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex direction="row" justify="between" wrap="wrap" gap="sm">
        <BAIFlex gap="sm" align="start" wrap="wrap" style={{ flexShrink: 1 }}>
          <BAISegmentedControl
            value={statusParam.status}
            onChange={(value) => {
              setStatusParam({ status: value as typeof statusParam.status });
              page.setTablePaginationOption({ current: 1 });
            }}
          >
            <BAISegmentedControlItem
              value="ACTIVE"
              label={t('general.Active')}
            />
            <BAISegmentedControlItem
              value="INACTIVE"
              label={t('general.Inactive')}
            />
          </BAISegmentedControl>
          <BAIGraphQLPropertyFilter<ScopedUserFilter>
            filterProperties={[
              {
                key: 'email',
                propertyLabel: t('general.E-Mail'),
                type: 'string',
              },
              {
                key: 'entityId',
                propertyLabel: 'ID',
                type: 'uuid',
              },
              {
                key: 'username',
                propertyLabel: t('general.Username'),
                type: 'string',
              },
              {
                key: 'role',
                propertyLabel: t('credential.Role'),
                type: 'enum',
                strictSelection: true,
                options: [
                  { label: 'superadmin', value: 'SUPERADMIN' },
                  { label: 'user', value: 'USER' },
                ],
              },
              {
                key: 'createdAt',
                propertyLabel: t('general.CreatedAt'),
                type: 'datetime',
              },
              ...(isLabelable
                ? entityLabelFilterProperties({
                    key: t('entityLabel.LabelKey'),
                    value: t('entityLabel.LabelValue'),
                  })
                : []),
            ]}
            value={filter ?? undefined}
            onChange={applyFilter}
          />
        </BAIFlex>
        <AutoUpdateFetchKeyButton
          settingId="project-admin-users"
          loading={isLoading}
          value={page.fetchKey}
          onChange={(next) => page.updateFetchKey(next)}
        />
      </BAIFlex>
      <BAIAdminUserV2Table
        onLabelClick={(label) => applyFilter(toEntityLabelFilter(label))}
        usersFrgmt={scopedUsers.items}
        loading={isLoading}
        order={order}
        onChangeOrder={(nextOrder) => {
          setOrder(nextOrder);
        }}
        pagination={{
          current: page.tablePaginationOption.current,
          pageSize: page.tablePaginationOption.pageSize,
          total,
          onChange: (current, pageSize) => {
            page.setTablePaginationOption({ current, pageSize });
          },
        }}
      />
    </BAIFlex>
  );
};

const ProjectAdminUsersPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const currentProject = useCurrentProjectValue();

  return (
    <BAICard
      variant="borderless"
      title={t('webui.menu.ProjectMembers')}
      styles={{
        header: { borderBottom: 'none' },
        body: { paddingTop: 0 },
      }}
    >
      <BAIErrorBoundary>
        <Suspense fallback={<BAISkeleton />}>
          {currentProject.id ? (
            <ProjectAdminUsersContent projectId={currentProject.id} />
          ) : (
            <BAISkeleton />
          )}
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default ProjectAdminUsersPage;
