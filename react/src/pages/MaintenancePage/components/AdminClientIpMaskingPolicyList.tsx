/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AdminClientIpMaskingPolicyListPurgeMutation } from '../../../__generated__/AdminClientIpMaskingPolicyListPurgeMutation.graphql';
import {
  AdminClientIpMaskingPolicyListQuery,
  AdminClientIpMaskingPolicyListQuery$data,
  ClientIPMaskingPolicyFilter,
} from '../../../__generated__/AdminClientIpMaskingPolicyListQuery.graphql';
import { ClientIpMaskingPolicySettingModalFragment$key } from '../../../__generated__/ClientIpMaskingPolicySettingModalFragment.graphql';
import { App } from '../../../app-shim';
import ClientIpMaskingPolicySettingModal, {
  CLIENT_IP_MASKING_MODES,
  CLIENT_IP_MASKING_TARGETS,
  DEFAULT_IPV4_PREFIX,
  DEFAULT_IPV6_PREFIX,
} from './ClientIpMaskingPolicySettingModal';
import {
  BAIAlert,
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAITable,
  BAIText,
  filterOutNullAndUndefined,
  useUpdatableState,
  type BAIColumnType,
  type GraphQLFilter,
  BAIUnmountAfterClose,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { PlusIcon, SquarePenIcon, Trash2 } from 'lucide-react';
import { parseAsJson, useQueryState } from 'nuqs';
import React, { useDeferredValue, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

type ClientIpMaskingPolicyNode = NonNullable<
  NonNullable<
    AdminClientIpMaskingPolicyListQuery$data['adminClientIpMaskingPolicies']
  >['edges'][number]['node']
>;

export const CLIENT_IP_MASKING_FILTER_KEYS = ['targetType', 'mode'] as const;

const clientIpMaskingFilterParser = parseAsJson<ClientIPMaskingPolicyFilter>(
  (value) =>
    _.pick(value as ClientIPMaskingPolicyFilter, CLIENT_IP_MASKING_FILTER_KEYS),
);

/** The prefix length a truncating policy keeps; the other modes have none. */
const PolicyPrefix: React.FC<{
  policy: ClientIpMaskingPolicyNode;
  prefix: number | null | undefined;
  defaultPrefix: number;
}> = ({ policy, prefix, defaultPrefix }) => {
  const { t } = useTranslation();
  if (policy.mode !== 'TRUNCATE') {
    return <BAIText type="secondary">-</BAIText>;
  }
  return _.isNumber(prefix) ? (
    `/${prefix}`
  ) : (
    <BAIText type="secondary">
      {t('clientIpMasking.DefaultPrefix', { prefix: defaultPrefix })}
    </BAIText>
  );
};

const AdminClientIpMaskingPolicyList: React.FC = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [isRefetchPending, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useUpdatableState('initial-fetch');
  const [isOpenSettingModal, setIsOpenSettingModal] = useState(false);
  const [editingPolicy, setEditingPolicy] =
    useState<ClientIpMaskingPolicySettingModalFragment$key | null>(null);
  const [deletingPolicy, setDeletingPolicy] =
    useState<ClientIpMaskingPolicyNode | null>(null);
  const [filterParam, setFilterParam] = useQueryState(
    'filter',
    clientIpMaskingFilterParser.withOptions({ history: 'replace' }),
  );
  const filter = _.isEmpty(filterParam) ? null : filterParam;
  const setFilter = (next: ClientIPMaskingPolicyFilter | null) => {
    setFilterParam(_.isEmpty(next) ? null : next);
  };
  const deferredFilter = useDeferredValue(filter);
  const isFilterPending = !_.isEqual(deferredFilter, filter);

  const { adminClientIpMaskingPolicies } =
    useLazyLoadQuery<AdminClientIpMaskingPolicyListQuery>(
      graphql`
        query AdminClientIpMaskingPolicyListQuery(
          $filter: ClientIPMaskingPolicyFilter
          $orderBy: [ClientIPMaskingPolicyOrderBy!]
          $limit: Int
        ) {
          adminClientIpMaskingPolicies(
            filter: $filter
            orderBy: $orderBy
            limit: $limit
          ) {
            count
            edges {
              node {
                id
                entityId
                targetType
                mode
                ipv4Prefix
                ipv6Prefix
                updatedAt
                ...ClientIpMaskingPolicySettingModalFragment
              }
            }
          }
        }
      `,
      {
        filter: deferredFilter,
        orderBy: [{ field: 'TARGET_TYPE', direction: 'ASC' }],
        // One policy per target at most, so a single page holds them all.
        limit: CLIENT_IP_MASKING_TARGETS.length,
      },
      {
        fetchPolicy:
          fetchKey === 'initial-fetch' ? 'store-and-network' : 'network-only',
        fetchKey,
      },
    );

  const [commitPurge, isInFlightPurge] =
    useMutation<AdminClientIpMaskingPolicyListPurgeMutation>(graphql`
      mutation AdminClientIpMaskingPolicyListPurgeMutation($id: UUID!) {
        purgeClientIpMaskingPolicy(id: $id) {
          purgedId
          entityId
        }
      }
    `);

  const refetch = () => {
    startRefetchTransition(() => {
      updateFetchKey();
    });
  };

  const policies = filterOutNullAndUndefined(
    _.map(adminClientIpMaskingPolicies?.edges, (edge) => edge?.node),
  );

  const targetLabel = (target: string) =>
    t(`clientIpMasking.targets.${target}`, { defaultValue: target });

  const purgePolicy = (policy: ClientIpMaskingPolicyNode) => {
    commitPurge({
      variables: { id: policy.entityId },
      onCompleted: (_res, errors) => {
        if (errors && errors.length > 0) {
          _.forEach(errors, (err) => message.error(err.message));
          return;
        }
        setDeletingPolicy(null);
        message.success(t('clientIpMasking.SuccessfullyDeleted'));
        refetch();
      },
      onError: (error) => {
        message.error(getErrorMessage(error));
      },
    });
  };

  const columns: Array<BAIColumnType<ClientIpMaskingPolicyNode>> = [
    {
      title: t('clientIpMasking.Target'),
      dataIndex: 'targetType',
      key: 'targetType',
      fixed: 'left',
      required: true,
      render: (__, row) => (
        <BAINameActionCell
          title={targetLabel(row.targetType)}
          showActions="always"
          actions={[
            {
              key: 'edit',
              title: t('button.Edit'),
              icon: <SquarePenIcon />,
              onClick: () => {
                setEditingPolicy(row);
                setIsOpenSettingModal(true);
              },
            },
            {
              key: 'delete',
              title: t('button.Delete'),
              icon: <Trash2 size="1em" />,
              type: 'danger',
              onClick: () => setDeletingPolicy(row),
            },
          ]}
        />
      ),
    },
    {
      title: t('clientIpMasking.Mode'),
      dataIndex: 'mode',
      key: 'mode',
      render: (__, row) =>
        t(`clientIpMasking.modes.${row.mode}`, { defaultValue: row.mode }),
    },
    {
      title: t('clientIpMasking.IPv4Prefix'),
      dataIndex: 'ipv4Prefix',
      key: 'ipv4Prefix',
      render: (__, row) => (
        <PolicyPrefix
          policy={row}
          prefix={row.ipv4Prefix}
          defaultPrefix={DEFAULT_IPV4_PREFIX}
        />
      ),
    },
    {
      title: t('clientIpMasking.IPv6Prefix'),
      dataIndex: 'ipv6Prefix',
      key: 'ipv6Prefix',
      render: (__, row) => (
        <PolicyPrefix
          policy={row}
          prefix={row.ipv6Prefix}
          defaultPrefix={DEFAULT_IPV6_PREFIX}
        />
      ),
    },
    {
      title: t('general.UpdatedAt'),
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (__, row) => dayjs(row.updatedAt).format('lll'),
    },
  ];

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIAlert type="info" description={t('clientIpMasking.Description')} />
      <BAIFlex justify="between" align="start" wrap="wrap" gap="sm">
        <BAIGraphQLPropertyFilter<GraphQLFilter>
          style={{ flex: 1 }}
          singleCondition
          value={filter ?? undefined}
          onChange={(next) => {
            const nextFilter: ClientIPMaskingPolicyFilter = next?.AND
              ? _.assign({}, ..._.castArray(next.AND))
              : (next ?? {});
            setFilter(_.isEmpty(nextFilter) ? null : nextFilter);
          }}
          filterProperties={[
            {
              key: 'targetType',
              propertyLabel: t('clientIpMasking.Target'),
              type: 'enum',
              valueMode: 'scalar',
              fixedOperator: 'equals',
              strictSelection: true,
              options: _.map(CLIENT_IP_MASKING_TARGETS, (target) => ({
                label: targetLabel(target),
                value: target,
              })),
            },
            {
              key: 'mode',
              propertyLabel: t('clientIpMasking.Mode'),
              type: 'enum',
              valueMode: 'scalar',
              fixedOperator: 'equals',
              strictSelection: true,
              options: _.map(CLIENT_IP_MASKING_MODES, (mode) => ({
                label: t(`clientIpMasking.modes.${mode}`, {
                  defaultValue: mode,
                }),
                value: mode,
              })),
            },
          ]}
        />
        <BAIFlex gap="xs">
          <BAIFetchKeyButton
            loading={isRefetchPending}
            value={fetchKey}
            onChange={refetch}
          />
          <BAIButton
            type="primary"
            icon={<PlusIcon />}
            onClick={() => {
              setEditingPolicy(null);
              setIsOpenSettingModal(true);
            }}
          >
            {t('clientIpMasking.CreatePolicy')}
          </BAIButton>
        </BAIFlex>
      </BAIFlex>
      <BAITable<ClientIpMaskingPolicyNode>
        scroll={{ x: 'max-content' }}
        size="small"
        rowKey="entityId"
        loading={isRefetchPending || isFilterPending}
        dataSource={policies}
        columns={columns}
        pagination={false}
      />
      <BAIUnmountAfterClose>
        <ClientIpMaskingPolicySettingModal
          open={isOpenSettingModal}
          policyFrgmt={editingPolicy}
          onViewExistingPolicy={(targetType) => {
            setIsOpenSettingModal(false);
            setFilter({ targetType });
            refetch();
          }}
          onRequestClose={(success) => {
            setIsOpenSettingModal(false);
            if (success && editingPolicy === null) {
              refetch();
            }
          }}
        />
      </BAIUnmountAfterClose>
      <BAIDeleteConfirmModal
        open={!!deletingPolicy}
        title={t('clientIpMasking.DeletePolicy')}
        description={
          deletingPolicy
            ? t(
                deletingPolicy.targetType === 'DEFAULT'
                  ? 'clientIpMasking.DeleteDefaultPolicyDescription'
                  : 'clientIpMasking.DeletePolicyDescription',
                { target: targetLabel(deletingPolicy.targetType) },
              )
            : undefined
        }
        items={
          deletingPolicy
            ? [
                {
                  key: deletingPolicy.entityId,
                  label: targetLabel(deletingPolicy.targetType),
                },
              ]
            : []
        }
        confirmText={
          deletingPolicy ? targetLabel(deletingPolicy.targetType) : ''
        }
        requireConfirmInput
        confirmLoading={isInFlightPurge}
        onOk={() => {
          if (deletingPolicy) purgePolicy(deletingPolicy);
        }}
        onCancel={() => setDeletingPolicy(null)}
      />
    </BAIFlex>
  );
};

export default AdminClientIpMaskingPolicyList;
