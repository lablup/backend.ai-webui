/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AdminRolePresetFilter,
  RolePresetListTabQuery,
  RolePresetOrderBy,
} from '../../../__generated__/RolePresetListTabQuery.graphql';
import { rbacTypeI18nKey } from '../../../helper/rbacElementTypes';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import RolePresetDetailDrawer from './RolePresetDetailDrawer';
import RolePresetNodes, {
  type RolePresetNodeInList,
  rolePresetOrderFields,
} from './RolePresetNodes';
import {
  BAIFetchKeyButton,
  BAIUnmountAfterClose,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAISegmentedControl,
  BAISegmentedControlItem,
  combineFilters,
  toEntityLabelFilter,
  entityLabelFilterProperties,
  useIsLabelableEntityType,
  useReloadEntityLabelsOnClose,
} from 'backend.ai-ui';
import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const statusFilterValues = ['ACTIVE', 'DELETED'] as const;
const presetStateOfStatus = {
  ACTIVE: 'READY',
  DELETED: 'DELETED',
} as const;

const RolePresetListTab: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('role_preset');
  const { variables, queryOptions, order, setOrder, setFilter, ...page } =
    useBAIOffsetPageStateOnSearchParam<
      AdminRolePresetFilter,
      RolePresetOrderBy
    >({
      pageSize: 10,
      orderFields: rolePresetOrderFields,
    });
  const [queryParams, setQueryParams] = useQueryStates(
    {
      status: parseAsStringLiteral(statusFilterValues).withDefault('ACTIVE'),
    },
    { history: 'replace' },
  );
  const [{ presetDetail: selectedRolePresetId }, setPresetDetailParam] =
    useQueryStates({ presetDetail: parseAsString }, { history: 'push' });
  const { fetchKey, updateFetchKey } = page;

  // The property filter and a label-token click both land here.
  const applyFilter = (value: AdminRolePresetFilter | undefined) => {
    setFilter(value ?? null);
  };

  const queryVariables = {
    ...variables,
    // Soft-deleted presets are excluded unless `state` is set explicitly.
    filter:
      combineFilters<AdminRolePresetFilter>([
        { state: { in: [presetStateOfStatus[queryParams.status]] } },
        variables.filter,
      ]) ?? undefined,
  };

  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { adminRolePresets } = useLazyLoadQuery<RolePresetListTabQuery>(
    graphql`
      query RolePresetListTabQuery(
        $filter: AdminRolePresetFilter
        $orderBy: [RolePresetOrderBy!]
        $limit: Int!
        $offset: Int!
      ) {
        adminRolePresets(
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) {
          items {
            id
            ...RolePresetNodesFragment
            ...RolePresetDetailDrawerFragment
          }
          totalCount
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  const rolePresetNodes = adminRolePresets.items;
  const selectedRolePreset = rolePresetNodes.find(
    (rolePreset) => rolePreset.id === selectedRolePresetId,
  );
  useReloadEntityLabelsOnClose(selectedRolePreset?.id);

  return (
    <BAIFlex direction="column" align="stretch" gap={'sm'}>
      <BAIFlex justify="between" wrap="wrap" gap={'sm'}>
        <BAIFlex gap={'sm'} align="start" wrap="wrap" style={{ flexShrink: 1 }}>
          <BAISegmentedControl
            value={queryParams.status}
            onChange={(value) => {
              setQueryParams({ status: value as typeof queryParams.status });
              page.setTablePaginationOption({ current: 1 });
            }}
          >
            <BAISegmentedControlItem value="ACTIVE" label={t('rbac.Active')} />
            <BAISegmentedControlItem
              value="DELETED"
              label={t('rbac.Deleted')}
            />
          </BAISegmentedControl>
          <BAIGraphQLPropertyFilter<AdminRolePresetFilter>
            filterProperties={[
              // The role drawer's View Presets link filters by id.
              {
                key: 'entityId',
                propertyLabel: t('general.ID'),
                type: 'uuid',
              },
              {
                key: 'name',
                propertyLabel: t('rbac.PresetName'),
                type: 'string',
              },
              {
                key: 'scopeType',
                propertyLabel: t('rbac.ScopeType'),
                type: 'enum',
                strictSelection: true,
                // `scopeType` is a StringFilter over the stored lowercase value.
                options: ['global', 'domain', 'project', 'user'].map(
                  (scopeType) => ({
                    label: t(rbacTypeI18nKey(scopeType)),
                    value: scopeType,
                  }),
                ),
              },
              ...(isLabelable
                ? entityLabelFilterProperties({
                    key: t('entityLabel.LabelKey'),
                    value: t('entityLabel.LabelValue'),
                  })
                : []),
            ]}
            value={variables.filter}
            onChange={applyFilter}
          />
        </BAIFlex>
        <BAIFetchKeyButton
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
      <RolePresetNodes
        onLabelClick={(label) => applyFilter(toEntityLabelFilter(label))}
        rolePresetsFrgmt={rolePresetNodes}
        loading={deferredQueryVariables !== queryVariables}
        order={order}
        onChangeOrder={setOrder}
        customizeColumns={(columns) =>
          columns.map((col) =>
            col.key === 'name'
              ? {
                  ...col,
                  render: (name: string, rolePreset: RolePresetNodeInList) => (
                    <BAINameActionCell
                      title={name}
                      onTitleClick={() =>
                        setPresetDetailParam({ presetDetail: rolePreset.id })
                      }
                    />
                  ),
                }
              : col,
          )
        }
        pagination={{
          pageSize: page.tablePaginationOption.pageSize,
          current: page.tablePaginationOption.current,
          total: adminRolePresets.totalCount,
          onChange: (current, pageSize) => {
            page.setTablePaginationOption({ current, pageSize });
          },
        }}
      />
      <BAIUnmountAfterClose>
        <RolePresetDetailDrawer
          open={!!selectedRolePreset}
          rolePresetFrgmt={selectedRolePreset}
          onClose={() => setPresetDetailParam({ presetDetail: null })}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default RolePresetListTab;
