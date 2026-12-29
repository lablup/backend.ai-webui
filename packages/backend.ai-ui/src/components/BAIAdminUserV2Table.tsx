import type {
  BAIAdminUserV2TableFragment$data,
  BAIAdminUserV2TableFragment$key,
} from '../__generated__/BAIAdminUserV2TableFragment.graphql';
import { filterOutEmpty, filterOutNullAndUndefined } from '../helper';
import { useBAIi18n } from '../hooks/useBAIi18n';
import { useIsLabelableEntityType } from '../hooks/useLabelableEntityTypes';
import BAIBooleanToken from './BAIBooleanToken';
import BAIFlex from './BAIFlex';
import BAIQuestionIconWithTooltip from './BAIQuestionIconWithTooltip';
import BAIText from './BAIText';
import BAITokenList from './BAITokenList';
import BAITable, { type BAITableProps } from './Table/BAITable';
import type { BAIColumnType } from './Table/tableTypes';
import BAIEntityLabelCell from './fragments/BAIEntityLabelCell';
import BAIEntityLabelSettingModal from './fragments/BAIEntityLabelSettingModal';
import type { BAIEntityLabel } from './fragments/BAIEntityLabelTokens';
import useReloadEntityLabels from './fragments/useReloadEntityLabels';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import React, { useState } from 'react';
import { graphql, useFragment } from 'react-relay';

export type UserV2InList = NonNullable<
  BAIAdminUserV2TableFragment$data[number]
>;

const availableUserV2SorterKeys = [
  'email',
  'username',
  'createdAt',
  'updatedAt',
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
  'use memo';
  const { t } = useBAIi18n();
  const isLabelable = useIsLabelableEntityType('user');
  const reloadEntityLabels = useReloadEntityLabels();
  const [labelingUser, setLabelingUser] = useState<UserV2InList | null>(null);

  const users = useFragment(
    graphql`
      fragment BAIAdminUserV2TableFragment on User
      @argumentDefinitions(
        withProjects: { type: "Boolean", defaultValue: false }
      )
      @relay(plural: true) {
        id @required(action: NONE)
        entityId
        email
        username
        fullName
        description
        integrationName
        role
        isActive
        state
        desiredState
        allowedClientIps
        totp {
          activated
          activatedAt
        }
        password {
          changeRequired
        }
        container {
          uid
          mainGid
        }
        createdAt
        updatedAt
        domain {
          name
        }
        resourcePolicy {
          entityId
          name
          allowSudo
        }
        storagePolicy {
          entityId
          name
        }
        # limit: 100 on every User.projects selection: Relay requires
        # identical arguments across the fragments spread on one parent, and
        # the default page (10) truncates a member's list. Opt-in so a
        # project-scoped surface never fetches memberships of OTHER projects.
        projects(limit: 100) @include(if: $withProjects) {
          items {
            id
            entityId
            name
          }
        }
        entityLabels(orderBy: [{ key: ASC }], limit: 100) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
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
          <BAIText copyable>{record.email ?? '-'}</BAIText>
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
        render: (__, record) => record.username || '-',
      },
      {
        key: 'full_name',
        title: t('comp:UserNodes.FullName'),
        exportKey: 'full_name',
        render: (__, record) => record.fullName || '-',
      },
      {
        key: 'domain_name',
        title: t('comp:UserNodes.DomainName'),
        exportKey: 'domain_name',
        render: (__, record) => record.domain?.name || '-',
      },
      withProjects && {
        key: 'projects',
        title: t('comp:UserNodes.Projects'),
        defaultHidden: true,
        render: (__, record) => (
          <BAITokenList
            variant="text"
            maxInline={2}
            items={_.compact(_.map(record.projects?.items, 'name'))}
          />
        ),
      },
      {
        key: 'integration_name',
        title: t('comp:UserNodes.IntegrationName'),
        render: (__, record) => record.integrationName || '-',
      },
      {
        key: 'system_role',
        title: t('comp:UserNodes.Role'),
        exportKey: 'role',
        render: (__, record) => record.role || '-',
      },
      {
        key: 'resource_policy',
        title: t('comp:UserNodes.ResourcePolicy'),
        exportKey: 'resource_policy_name',
        render: (__, record) => record.resourcePolicy?.name || '-',
      },
      {
        key: 'storage_policy',
        title: t('comp:UserNodes.StoragePolicy'),
        render: (__, record) => record.storagePolicy?.name || '-',
      },
      {
        // The sudo permission comes from the resource policy of the user, so
        // the column shows that policy's value and nothing here edits it.
        key: 'sudo_session_enabled',
        title: t('comp:UserNodes.SudoSessionEnabled'),
        render: (__, record) => (
          <BAIBooleanToken value={record.resourcePolicy?.allowSudo ?? false} />
        ),
      },
      {
        key: 'totp_activated',
        title: t('comp:UserNodes.TwoFA'),
        render: (__, record) => (
          <BAIBooleanToken
            value={record.totp.activated}
            trueLabel={t('comp:UserNodes.Enabled')}
            falseLabel={t('comp:UserNodes.Disabled')}
          />
        ),
      },
      {
        key: 'totp_activated_at',
        title: t('comp:UserNodes.TwoFAActivatedAt'),
        render: (__, record) =>
          record.totp.activatedAt
            ? dayjs(record.totp.activatedAt).format('lll')
            : '-',
      },
      {
        key: 'allowed_client_ip',
        title: t('comp:UserNodes.AllowedClientIps'),
        render: (__, record) => (
          <BAITokenList
            variant="text"
            maxInline={1}
            items={record.allowedClientIps ?? []}
          />
        ),
      },
      {
        key: 'status',
        title: t('comp:UserNodes.Status'),
        render: (__, record) => {
          if (record.state === 'PURGING' || record.desiredState === 'PURGED') {
            return t('comp:UserNodes.Purging');
          }
          if (record.state === 'DELETED') {
            return t('comp:UserNodes.Deleted');
          }
          return record.isActive
            ? t('comp:UserNodes.Active')
            : t('comp:UserNodes.Inactive');
        },
      },
      {
        key: 'need_password_change',
        title: t('comp:UserNodes.NeedPasswordChange'),
        render: (__, record) => (
          <BAIBooleanToken value={record.password?.changeRequired ?? false} />
        ),
      },
      {
        key: 'description',
        title: t('comp:UserNodes.Description'),
        render: (__, record) => record.description || '-',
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
        render: (__, record) => record.container.uid ?? '-',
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
        render: (__, record) => record.container.mainGid ?? '-',
      },
      {
        key: 'created_at',
        title: t('comp:UserNodes.CreatedAt'),
        dataIndex: 'createdAt',
        exportKey: 'created_at',
        sorter: isEnableSorter('createdAt'),
        defaultSortOrder: 'descend',
        render: (__, record) =>
          record.createdAt ? dayjs(record.createdAt).format('lll') : '-',
      },
      {
        key: 'modified_at',
        title: t('comp:UserNodes.ModifiedAt'),
        dataIndex: 'updatedAt',
        exportKey: 'modified_at',
        sorter: isEnableSorter('updatedAt'),
        render: (__, record) =>
          record.updatedAt ? dayjs(record.updatedAt).format('lll') : '-',
      },
      isLabelable && {
        key: 'labels',
        title: t('comp:BAIEntityLabelTokens.Labels'),
        render: (__, record) => (
          <BAIEntityLabelCell
            entityLabelsFrgmt={record.entityLabels}
            onEdit={() => setLabelingUser(record)}
            onLabelClick={onLabelClick}
          />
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
    <>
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
      <BAIEntityLabelSettingModal
        open={!!labelingUser}
        entityType="user"
        targets={
          labelingUser
            ? [
                {
                  entityId: labelingUser.entityId,
                  name: labelingUser.email ?? undefined,
                },
              ]
            : []
        }
        entityLabelsFrgmt={labelingUser?.entityLabels}
        onRequestClose={(success) => {
          if (success && labelingUser) reloadEntityLabels(labelingUser.id);
          setLabelingUser(null);
        }}
      />
    </>
  );
};

export default BAIAdminUserV2Table;
