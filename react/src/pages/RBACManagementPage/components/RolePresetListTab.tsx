/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  RolePresetFilter,
  RolePresetListTabQuery as RolePresetListTabQueryType,
  RolePresetOrderBy,
} from '../../../__generated__/RolePresetListTabQuery.graphql';
import { convertFirstOrderByToString, convertToOrderBy } from '../../../helper';
import { rbacTypeI18nKey } from '../../../helper/rbacElementTypes';
import RolePresetDetailDrawer from './RolePresetDetailDrawer';
import RolePresetNodes, { type RolePresetNodeInList } from './RolePresetNodes';
import {
  BAIFetchKeyButton,
  BAIUnmountAfterClose,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAISegmentedControl,
  BAISegmentedControlItem,
  toEntityLabelFilter,
  entityLabelFilterProperties,
  useIsLabelableEntityType,
} from 'backend.ai-ui';
import { isEmpty, omit } from 'lodash-es';
import { parseAsString, useQueryStates } from 'nuqs';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  usePreloadedQuery,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

export const RolePresetListTabQuery = graphql`
  query RolePresetListTabQuery(
    $filter: RolePresetFilter
    $orderBy: [RolePresetOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    adminRolePresets(
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      count
      edges {
        node {
          id
          ...RolePresetNodesFragment
          ...RolePresetDetailDrawerFragment
        }
      }
    }
  }
`;

export const RBAC_LIST_DEFAULT_PAGE_SIZE = 10;

export interface RolePresetListTabProps {
  queryRef: PreloadedQuery<RolePresetListTabQueryType>;
  onReload: (
    variables: RolePresetListTabQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const RolePresetListTab: React.FC<RolePresetListTabProps> = ({
  queryRef,
  onReload,
}) => {
  'use memo';
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('role_preset');
  const [{ presetDetail: selectedRolePresetId }, setPresetDetailParam] =
    useQueryStates({ presetDetail: parseAsString }, { history: 'push' });

  const variables = queryRef.variables;
  const status = variables.filter?.deleted ? 'DELETED' : 'ACTIVE';
  const propertyFilterValue = omit(variables.filter ?? {}, 'deleted');
  const pageSize = variables.limit ?? RBAC_LIST_DEFAULT_PAGE_SIZE;
  const current = Math.floor((variables.offset ?? 0) / pageSize) + 1;

  // The property filter and a label-token click both land here.
  const applyFilter = (value: RolePresetFilter | undefined) => {
    onReload({
      ...variables,
      filter: { ...value, deleted: status === 'DELETED' },
      offset: 0,
    });
  };

  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;
  const { adminRolePresets } = usePreloadedQuery<RolePresetListTabQueryType>(
    RolePresetListTabQuery,
    deferredQueryRef,
  );

  const rolePresetNodes =
    adminRolePresets?.edges?.map((edge) => edge.node) ?? [];
  const selectedRolePreset = rolePresetNodes.find(
    (rolePreset) => rolePreset.id === selectedRolePresetId,
  );

  return (
    <BAIFlex direction="column" align="stretch" gap={'sm'}>
      <BAIFlex justify="between" wrap="wrap" gap={'sm'}>
        <BAIFlex gap={'sm'} align="start" wrap="wrap" style={{ flexShrink: 1 }}>
          <BAISegmentedControl
            value={status}
            onChange={(value) => {
              onReload({
                ...variables,
                filter: { ...variables.filter, deleted: value === 'DELETED' },
                offset: 0,
              });
            }}
          >
            <BAISegmentedControlItem value="ACTIVE" label={t('rbac.Active')} />
            <BAISegmentedControlItem
              value="DELETED"
              label={t('rbac.Deleted')}
            />
          </BAISegmentedControl>
          <BAIGraphQLPropertyFilter<RolePresetFilter>
            filterProperties={[
              // The role drawer's View Presets link filters by id.
              {
                key: 'id',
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
            value={
              isEmpty(propertyFilterValue) ? undefined : propertyFilterValue
            }
            onChange={applyFilter}
          />
        </BAIFlex>
        <BAIFetchKeyButton
          loading={isPending}
          value=""
          onChange={() => {
            onReload(variables, { fetchPolicy: 'network-only' });
          }}
        />
      </BAIFlex>
      <RolePresetNodes
        onLabelClick={(label) => applyFilter(toEntityLabelFilter(label))}
        rolePresetsFrgmt={rolePresetNodes}
        loading={isPending}
        order={convertFirstOrderByToString(variables.orderBy)}
        onChangeOrder={(order) => {
          onReload({
            ...variables,
            orderBy: convertToOrderBy<RolePresetOrderBy>(order),
          });
        }}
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
          pageSize,
          current,
          total: adminRolePresets?.count ?? 0,
          onChange: (current, pageSize) => {
            onReload({
              ...variables,
              limit: pageSize,
              offset: (current - 1) * pageSize,
            });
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
