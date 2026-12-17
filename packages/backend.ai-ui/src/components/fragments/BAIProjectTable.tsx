import {
  BAIProjectTableFragment$data,
  BAIProjectTableFragment$key,
} from '../../__generated__/BAIProjectTableFragment.graphql';
import { tokenColorForTagColor } from '../../helper';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIBadge from '../BAIBadge';
import BAIResourceNumberWithIcon from '../BAIResourceNumberWithIcon';
import BAIText from '../BAIText';
import { BAIColumnsType, BAITable, BAITableProps } from '../Table';
import { Token } from '@lablup/ui-common/Token';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { graphql, useFragment } from 'react-relay';

export const availableProjectSorterKeys = [
  'name',
  'createdAt',
  'updatedAt',
] as const;

export const availableProjectSorterValues = [
  ...availableProjectSorterKeys,
  ...availableProjectSorterKeys.map((key) => `-${key}` as const),
] as const;

// The default namespace of the project; all of them when none is the default.
const defaultRegistries = <T extends { isDefault: boolean }>(
  items: ReadonlyArray<T> | undefined,
): ReadonlyArray<T> => {
  const defaults = _.filter(items, 'isDefault');
  return _.isEmpty(defaults) ? (items ?? []) : defaults;
};

const isEnableSorter = (key: string) => {
  return _.includes(availableProjectSorterKeys, key);
};

export type ProjectInList = NonNullable<
  NonNullable<BAIProjectTableFragment$data>[number]
>;

export interface BAIProjectTableProps extends Omit<
  BAITableProps<ProjectInList>,
  'dataSource' | 'columns' | 'rowKey' | 'onChangeOrder'
> {
  projectFragment: BAIProjectTableFragment$key;
  /**
   * Customize the base columns (insert, filter, reorder, or override a
   * column's `render`). Receives the base columns array and returns the
   * modified array. The page composes the per-row action list (edit /
   * deactivate / activate / purge) by overriding the `name` column's
   * `render` here, so the action logic stays in the app layer rather than
   * being injected through individual callback props.
   */
  customizeColumns?: (
    baseColumns: BAIColumnsType<ProjectInList>,
  ) => BAIColumnsType<ProjectInList>;
  onChangeOrder?: (
    order: (typeof availableProjectSorterValues)[number] | null,
  ) => void;
}

const BAIProjectTable = ({
  projectFragment,
  customizeColumns,
  onChangeOrder,
  ...tableProps
}: BAIProjectTableProps) => {
  'use memo';
  const { t } = useBAIi18n();

  const projects = useFragment<BAIProjectTableFragment$key>(
    graphql`
      fragment BAIProjectTableFragment on Project @relay(plural: true) {
        id
        entityId
        name
        description
        integrationName
        type
        state
        createdAt
        updatedAt
        domain {
          name
        }
        resourcePolicy {
          name
          totalResourceSlots {
            slotName
            quantity
          }
        }
        storagePolicy {
          name
        }
        resourceGroups(limit: 100) {
          items {
            entityId
            name
          }
        }
        containerRegistries(limit: 100) {
          items {
            id
            isDefault
            namespace {
              namespace
              registry {
                registryName
              }
            }
          }
        }
      }
    `,
    projectFragment,
  );

  const columns: BAIColumnsType<ProjectInList> = [
    {
      key: 'name',
      title: t('comp:BAIProjectTable.Name'),
      dataIndex: 'name',
      fixed: 'left',
      sorter: isEnableSorter('name'),
    },
    {
      key: 'domain',
      title: t('comp:BAIProjectTable.Domain'),
      render: (_value, row) => row.domain?.name || '-',
    },
    {
      key: 'description',
      title: t('comp:BAIProjectTable.Description'),
      dataIndex: 'description',
      render: (value) => value || '-',
    },
    {
      key: 'createdAt',
      title: t('comp:BAIProjectTable.CreatedAt'),
      dataIndex: 'createdAt',
      render: (value) => dayjs(value).format('lll'),
      sorter: isEnableSorter('createdAt'),
    },
    {
      key: 'updatedAt',
      title: t('comp:BAIProjectTable.ModifiedAt'),
      dataIndex: 'updatedAt',
      render: (value) => (value ? dayjs(value).format('lll') : '-'),
      sorter: isEnableSorter('updatedAt'),
      defaultHidden: true,
    },
    {
      key: 'state',
      title: t('comp:BAIProjectTable.Status'),
      dataIndex: 'state',
      render: (value) => {
        if (_.isNil(value)) return '-';
        return (
          <BAIBadge
            color={
              value === 'READY'
                ? 'success'
                : value === 'PURGING'
                  ? 'warning'
                  : 'default'
            }
            text={
              value === 'READY'
                ? t('comp:BAIProjectTable.Active')
                : value === 'PURGING'
                  ? t('comp:BAIProjectTable.Purging')
                  : t('comp:BAIProjectTable.Inactive')
            }
          />
        );
      },
      defaultHidden: true,
    },
    {
      key: 'type',
      title: t('comp:BAIProjectTable.Type'),
      dataIndex: 'type',
      render: (value) => (
        <Token
          color={tokenColorForTagColor(value === 'GENERAL' ? null : 'blue')}
          label={value}
        />
      ),
    },
    {
      key: 'total_resource_slots',
      title: t('comp:BAIProjectTable.TotalResourceSlots'),
      render: (_value, row) => {
        const limits = _.filter(
          row.resourcePolicy?.totalResourceSlots,
          (limit) => !_.isNil(limit.quantity),
        );
        if (_.isEmpty(limits)) {
          return '-';
        }
        return _.map(limits, (limit) => (
          <BAIResourceNumberWithIcon
            key={limit.slotName}
            type={limit.slotName}
            value={_.toString(limit.quantity)}
          />
        ));
      },
    },
    {
      key: 'resource_policy',
      title: t('comp:BAIProjectTable.ResourcePolicy'),
      exportKey: 'resource_policy_name',
      render: (_value, row) => row.resourcePolicy?.name || '-',
    },
    {
      key: 'storage_policy',
      title: t('comp:BAIProjectTable.StoragePolicy'),
      render: (_value, row) => row.storagePolicy?.name || '-',
    },
    {
      key: 'scaling_groups',
      title: t('comp:BAIProjectTable.ScalingGroups'),
      exportKey: 'scaling_group_name',
      render: (_value, row) =>
        _.join(_.map(row.resourceGroups?.items, 'name'), ', ') || '-',
    },
    {
      key: 'registry',
      title: t('comp:BAIProjectTable.ContainerRegistry'),
      exportKey: 'container_registry',
      render: (_value, row) =>
        _.join(
          _.uniq(
            _.compact(
              _.map(
                defaultRegistries(row.containerRegistries?.items),
                (item) => item.namespace?.registry?.registryName,
              ),
            ),
          ),
          ', ',
        ) || '-',
    },
    {
      key: 'project',
      title: t('comp:BAIProjectTable.ContainerRegistryProject'),
      render: (_value, row) =>
        _.join(
          _.compact(
            _.map(
              defaultRegistries(row.containerRegistries?.items),
              (item) => item.namespace?.namespace,
            ),
          ),
          ', ',
        ) || '-',
    },
    {
      key: 'entityId',
      title: t('comp:BAIProjectTable.ProjectID'),
      dataIndex: 'entityId',
      render: (value) => <BAIText copyable>{value || '-'}</BAIText>,
    },
    {
      key: 'integrationName',
      title: t('comp:BAIProjectTable.IntegrationID'),
      dataIndex: 'integrationName',
      render: (value) => value || '-',
    },
  ];

  const allColumns = customizeColumns ? customizeColumns(columns) : columns;

  return (
    <BAITable<ProjectInList>
      scroll={{ x: 'max-content' }}
      {...tableProps}
      rowKey={(record) => record.id}
      dataSource={projects}
      columns={allColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availableProjectSorterValues)[number]) || null,
        );
      }}
    />
  );
};

export default BAIProjectTable;
