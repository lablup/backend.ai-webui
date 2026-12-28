import {
  type BAIEntityLabel,
  BAIColumnType,
  BAIEntityLabelTargetCell,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  BAITable,
  BAITableProps,
  BAITokenList,
  BAIText,
  BAIBooleanToken,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useIsLabelableEntityType,
} from '..';
import type {
  BAIAdminUserV2TableFragment$data,
  BAIAdminUserV2TableFragment$key,
} from '../__generated__/BAIAdminUserV2TableFragment.graphql';
import { useBAIi18n } from '../hooks/useBAIi18n';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import React, { Suspense } from 'react';
import { graphql, useFragment } from 'react-relay';

export type UserV2InList = NonNullable<
  BAIAdminUserV2TableFragment$data[number]
>;

const availableUserV2SorterKeys = [
  'email',
  'username',
  'status',
  'createdAt',
  'modifiedAt',
] as const;

export const availableUserV2SorterValues = [
  ...availableUserV2SorterKeys,
  ...availableUserV2SorterKeys.map((key) => `-${key}` as const),
] as const;

const isEnableSorter = (key: string) => {
  return _.includes(availableUserV2SorterKeys, key);
};

interface BAIAdminUserV2TableProps extends Omit<
  BAITableProps<UserV2InList>,
  'dataSource' | 'columns' | 'onChangeOrder'
> {
  usersFrgmt: BAIAdminUserV2TableFragment$key;
  customizeColumns?: (
    baseColumns: BAIColumnType<UserV2InList>[],
  ) => BAIColumnType<UserV2InList>[];
  disableSorter?: boolean;
  /**
   * Mirrors the fragment's `withProjects` argument. Both must be set together:
   * the argument decides whether the memberships are fetched, this decides
   * whether the column exists, and a project-scoped surface leaves both off.
   */
  withProjects?: boolean;
  onChangeOrder?: (
    order: (typeof availableUserV2SorterValues)[number] | null,
  ) => void;
  /** Fired when a label token is clicked; the surface filters its list by it. */
  onLabelClick?: (label: BAIEntityLabel) => void;
}

const BAIAdminUserV2Table: React.FC<BAIAdminUserV2TableProps> = ({
  usersFrgmt,
  customizeColumns,
  disableSorter,
  withProjects,
  onChangeOrder,
  onLabelClick,
  ...tableProps
}) => {
  const { t } = useBAIi18n();
  const isLabelable = useIsLabelableEntityType('user');

  const users = useFragment(
    graphql`
      fragment BAIAdminUserV2TableFragment on UserV2
      @argumentDefinitions(
        withProjects: { type: "Boolean", defaultValue: false }
      )
      @relay(plural: true) {
        id @required(action: NONE)
        entityId
        basicInfo {
          email
          fullName
          username
          description
          integrationName
        }
        organization {
          domainName
          role
          resourcePolicy
          mainAccessKey
        }
        # limit: 1000 on every UserV2.projects selection: Relay requires
        # identical arguments across the fragments spread on one parent, and
        # the default page (10) truncates a member's list. Opt-in so a
        # project-scoped surface never fetches memberships of OTHER projects.
        projects(limit: 1000) @include(if: $withProjects) {
          edges {
            node {
              id
              basicInfo {
                name
              }
            }
          }
        }
        security {
          # @skipOnClient strips the field from the request text; the standard
          # @skip keeps Relay's own operation in step, so the store is not left
          # permanently missing these fields (which would defeat every
          # store-or-network cache hit).
          totpActivated
            @skipOnClient(if: $isNotSupportTotp)
            @skip(if: $isNotSupportTotp)
          totpActivatedAt
            @skipOnClient(if: $isNotSupportTotp)
            @skip(if: $isNotSupportTotp)
          sudoSessionEnabled
          allowedClientIp
        }
        status {
          status
          statusInfo
          needPasswordChange
        }
        container {
          containerUid
          containerMainGid
          containerGids
        }
        timestamps {
          createdAt
          modifiedAt
        }
      }
    `,
    usersFrgmt,
  );

  const baseColumns = _.map(
    filterOutEmpty<BAIColumnType<UserV2InList>>([
      {
        key: 'email',
        title: t('comp:UserNodes.Email'),
        dataIndex: 'email',
        fixed: true,
        required: true,
        sorter: isEnableSorter('email'),
        render: (__, record) => (
          <BAIText copyable>{record.basicInfo?.email ?? '-'}</BAIText>
        ),
      },
      {
        key: 'id',
        title: t('comp:UserNodes.UserID'),
        exportKey: 'uuid',
        render: (__, record) => (
          <BAIText
            copyable
            ellipsis={{ tooltip: true }}
            monospace
            style={{ maxWidth: 100 }}
          >
            {record.entityId}
          </BAIText>
        ),
      },
      {
        key: 'username',
        title: t('comp:UserNodes.Username'),
        dataIndex: 'username',
        sorter: isEnableSorter('username'),
        render: (__, record) => record.basicInfo?.username || '-',
      },
      {
        key: 'full_name',
        title: t('comp:UserNodes.FullName'),
        exportKey: 'full_name',
        render: (__, record) => record.basicInfo?.fullName || '-',
      },
      {
        key: 'domain_name',
        title: t('comp:UserNodes.DomainName'),
        dataIndex: 'domainName',
        exportKey: 'domain_name',
        sorter: isEnableSorter('domainName'),
        render: (__, record) => record.organization?.domainName || '-',
      },
      withProjects && {
        key: 'projects',
        title: t('comp:UserNodes.Projects'),
        sortKey: 'projectName',
        sorter: isEnableSorter('projectName'),
        defaultHidden: true,
        render: (__, record) => (
          <BAITokenList
            variant="text"
            maxInline={2}
            items={_.compact(
              _.map(
                record.projects?.edges,
                (edge) => edge?.node?.basicInfo?.name,
              ),
            )}
          />
        ),
      },
      {
        key: 'integration_name',
        title: t('comp:UserNodes.IntegrationName'),
        render: (__, record) => record.basicInfo?.integrationName || '-',
      },
      {
        key: 'system_role',
        title: t('comp:UserNodes.Role'),
        exportKey: 'role',
        render: (__, record) => record.organization?.role || '-',
      },
      {
        key: 'resource_policy',
        title: t('comp:UserNodes.ResourcePolicy'),
        exportKey: 'resource_policy_name',
        render: (__, record) => record.organization?.resourcePolicy || '-',
      },
      {
        key: 'main_access_key',
        title: t('comp:UserNodes.MainAccessKey'),
        exportKey: 'main_access_key',
        render: (__, record) =>
          record.organization?.mainAccessKey ? (
            <BAIText
              copyable
              ellipsis={{ tooltip: true }}
              monospace
              style={{ maxWidth: 120 }}
            >
              {record.organization.mainAccessKey}
            </BAIText>
          ) : (
            '-'
          ),
      },
      {
        key: 'sudo_session_enabled',
        title: t('comp:UserNodes.SudoSessionEnabled'),
        render: (__, record) => (
          <BAIBooleanToken
            value={record.security?.sudoSessionEnabled ?? false}
          />
        ),
      },
      {
        key: 'totp_activated',
        title: t('comp:UserNodes.TwoFA'),
        render: (__, record) => (
          <BAIBooleanToken
            value={record.security?.totpActivated ?? false}
            trueLabel={t('comp:UserNodes.Enabled')}
            falseLabel={t('comp:UserNodes.Disabled')}
          />
        ),
      },
      {
        key: 'totp_activated_at',
        title: t('comp:UserNodes.TwoFAActivatedAt'),
        render: (__, record) =>
          record.security?.totpActivatedAt
            ? dayjs(record.security.totpActivatedAt).format('lll')
            : '-',
      },
      {
        key: 'allowed_client_ip',
        title: t('comp:UserNodes.AllowedClientIps'),
        render: (__, record) => (
          <BAITokenList
            variant="text"
            maxInline={1}
            items={record.security?.allowedClientIp ?? []}
          />
        ),
      },
      {
        key: 'status',
        title: t('comp:UserNodes.Status'),
        dataIndex: 'status',
        sorter: isEnableSorter('status'),
        render: (__, record) => record.status?.status || '-',
      },
      {
        key: 'status_info',
        title: t('comp:UserNodes.StatusInfo'),
        render: (__, record) => record.status?.statusInfo || '-',
      },
      {
        key: 'need_password_change',
        title: t('comp:UserNodes.NeedPasswordChange'),
        render: (__, record) => (
          <BAIBooleanToken value={record.status?.needPasswordChange} />
        ),
      },
      {
        key: 'description',
        title: t('comp:UserNodes.Description'),
        render: (__, record) => record.basicInfo?.description || '-',
      },
      {
        key: 'container_uid',
        title: (
          <BAIFlex gap="xxs" align="center">
            {t('comp:UserNodes.ContainerUID')}
            <BAIQuestionIconWithTooltip
              title={t('comp:UserNodes.ContainerUIDTooltip')}
            />
          </BAIFlex>
        ),
        render: (__, record) => record.container?.containerUid ?? '-',
      },
      {
        key: 'container_main_gid',
        title: (
          <BAIFlex gap="xxs" align="center">
            {t('comp:UserNodes.ContainerMainGID')}
            <BAIQuestionIconWithTooltip
              title={t('comp:UserNodes.ContainerMainGIDTooltip')}
            />
          </BAIFlex>
        ),
        render: (__, record) => record.container?.containerMainGid ?? '-',
      },
      {
        key: 'container_gids',
        title: (
          <BAIFlex gap="xxs" align="center">
            {t('comp:UserNodes.ContainerGIDs')}
            <BAIQuestionIconWithTooltip
              title={t('comp:UserNodes.ContainerGIDsTooltip')}
            />
          </BAIFlex>
        ),
        render: (__, record) => (
          <BAITokenList
            variant="text"
            maxInline={1}
            items={record.container?.containerGids ?? []}
          />
        ),
      },
      {
        key: 'created_at',
        title: t('comp:UserNodes.CreatedAt'),
        dataIndex: 'createdAt',
        exportKey: 'created_at',
        sorter: isEnableSorter('createdAt'),
        defaultSortOrder: 'descend',
        render: (__, record) =>
          record.timestamps?.createdAt
            ? dayjs(record.timestamps.createdAt).format('lll')
            : '-',
      },
      {
        key: 'modified_at',
        title: t('comp:UserNodes.ModifiedAt'),
        dataIndex: 'modifiedAt',
        exportKey: 'modified_at',
        sorter: isEnableSorter('modifiedAt'),
        render: (__, record) =>
          record.timestamps?.modifiedAt
            ? dayjs(record.timestamps.modifiedAt).format('lll')
            : '-',
      },
      // UserV2 carries no entityLabels field, so each row loads its own.
      isLabelable && {
        key: 'labels',
        title: t('comp:BAIEntityLabelTokens.Labels'),
        render: (__, record) =>
          record.entityId ? (
            <Suspense fallback={<BAISkeleton variant="input" size="small" />}>
              <BAIEntityLabelTargetCell
                entityType="user"
                entityId={record.entityId}
                name={record.basicInfo?.email ?? undefined}
                onLabelClick={onLabelClick}
              />
            </Suspense>
          ) : (
            '-'
          ),
      },
    ]),
    (column) => {
      return disableSorter ? _.omit(column, 'sorter') : column;
    },
  );

  const allColumns = customizeColumns
    ? customizeColumns(baseColumns)
    : baseColumns;

  return (
    <BAITable<UserV2InList>
      scroll={{ x: 'max-content' }}
      resizable
      rowKey="id"
      size="small"
      dataSource={filterOutNullAndUndefined(users)}
      columns={allColumns}
      onChangeOrder={(order) => {
        onChangeOrder?.(
          (order as (typeof availableUserV2SorterValues)[number]) || null,
        );
      }}
      {...tableProps}
    />
  );
};

export default BAIAdminUserV2Table;
