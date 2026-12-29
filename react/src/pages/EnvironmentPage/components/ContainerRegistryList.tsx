/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerRegistryListDomainRelationsQuery } from '../../../__generated__/ContainerRegistryListDomainRelationsQuery.graphql';
import { ContainerRegistryListLinkDomainMutation } from '../../../__generated__/ContainerRegistryListLinkDomainMutation.graphql';
import { ContainerRegistryListPurgeNamespaceMutation } from '../../../__generated__/ContainerRegistryListPurgeNamespaceMutation.graphql';
import { ContainerRegistryListPurgeServerMutation } from '../../../__generated__/ContainerRegistryListPurgeServerMutation.graphql';
import {
  AdminContainerRegistryNamespaceFilter,
  ContainerRegistryListQuery,
  ContainerRegistryListQuery$data,
  ContainerRegistryNamespaceOrderBy,
} from '../../../__generated__/ContainerRegistryListQuery.graphql';
import { ContainerRegistryListServersQuery } from '../../../__generated__/ContainerRegistryListServersQuery.graphql';
import { ContainerRegistryListUnlinkDomainMutation } from '../../../__generated__/ContainerRegistryListUnlinkDomainMutation.graphql';
import { App } from '../../../app-shim';
import ContainerRegistryCredentialModal from '../../../components/ContainerRegistryCredentialModal';
import ContainerRegistryNamespaceModal from '../../../components/ContainerRegistryNamespaceModal';
import ContainerRegistryServerModal from '../../../components/ContainerRegistryServerModal';
import TableColumnsSettingModal from '../../../components/TableColumnsSettingModal';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useSetBAINotification } from '../../../hooks/useBAINotification';
import { useHiddenColumnKeysSetting } from '../../../hooks/useHiddenColumnKeysSetting';
import {
  useDescribeScanImageError,
  useScanContainerRegistryNamespace,
  type FinishedScan,
} from '../../../hooks/useScanImage';
import { useLastPageFallback } from '../../ProjectPage/hooks/useLastPageFallback';
import { Badge } from '@lablup/ui-common/Badge';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Token } from '@lablup/ui-common/Token';
import {
  BAITokenRow,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAINameActionCell,
  BAIGraphQLPropertyFilter,
  BAITable,
  BAISelect,
  BAISwitch,
  BAIText,
  BAIUnmountAfterClose,
  combineFilters,
  filterOutNullAndUndefined,
  type BAIColumnType,
  type BAIColumnsType,
  useBAITableSettingModal,
  useErrorMessageResolver,
  useStatusPolling,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  KeyRoundIcon,
  PlusIcon,
  RefreshCw,
  RotateCw,
  ServerIcon,
  Settings,
  SquarePenIcon,
  Trash2,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

/** How many allowed projects a row shows before the "and N more" indicator. */
const ALLOWED_PROJECT_PREVIEW_COUNT = 3;
/** The servers the server filter lists, and the domain relations read, are at most this many. */
const SERVER_LIMIT = 100;

/** A row of the list: a registry namespace with its server. */
export type ContainerRegistry = NonNullable<
  NonNullable<
    ContainerRegistryListQuery$data['adminContainerRegistryNamespaces']
  >['items'][number]
>;

type EditingModal = 'namespace' | 'server' | 'credential';

// A server purge reaches its namespaces only when the worker takes it up.
const isPurging = (record: ContainerRegistry) =>
  record.state === 'PURGING' ||
  record.desiredState != null ||
  record.registry?.state === 'PURGING' ||
  record.registry?.desiredState != null;

const toDisplayName = (record: ContainerRegistry) =>
  [record.registry?.registryName, record.namespace].filter(Boolean).join('/');

const ContainerRegistryList: React.FC<{
  style?: React.CSSProperties;
}> = ({ style }) => {
  'use memo';
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { upsertNotification } = useSetBAINotification();
  const columnSetting = useBAITableSettingModal();
  const [{ domainId }] = useCurrentUserInfo();
  const scanNamespace = useScanContainerRegistryNamespace();
  const describeScanError = useDescribeScanImageError();
  const { t } = useTranslation();

  const [registryId, setRegistryId] = useQueryState(
    'registryId',
    parseAsString,
  );

  const {
    variables,
    queryOptions,
    order,
    setOrder,
    filter,
    setFilter,
    ...page
  } = useBAIOffsetPageStateOnSearchParam<
    AdminContainerRegistryNamespaceFilter,
    ContainerRegistryNamespaceOrderBy
  >({
    pageSize: 20,
    order: '-createdAt',
    orderFields: ['namespace', 'isGlobal', 'createdAt', 'updatedAt'],
  });

  const { adminContainerRegistries: servers } =
    useLazyLoadQuery<ContainerRegistryListServersQuery>(
      graphql`
        query ContainerRegistryListServersQuery($limit: Int!) {
          adminContainerRegistries(
            orderBy: [{ registryName: ASC }]
            limit: $limit
          ) {
            items {
              entityId
              registryName
            }
          }
        }
      `,
      { limit: SERVER_LIMIT },
      queryOptions,
    );

  const { adminContainerRegistryNamespaces } =
    useLazyLoadQuery<ContainerRegistryListQuery>(
      graphql`
        query ContainerRegistryListQuery(
          $filter: AdminContainerRegistryNamespaceFilter
          $orderBy: [ContainerRegistryNamespaceOrderBy!] = [{ namespace: ASC }]
          $limit: Int!
          $offset: Int!
        ) {
          adminContainerRegistryNamespaces(
            filter: $filter
            orderBy: $orderBy
            limit: $limit
            offset: $offset
          ) {
            totalCount
            items {
              id
              entityId
              registryId
              namespace
              isGlobal
              state
              desiredState
              registry {
                id
                entityId
                state
                desiredState
                registryName
                url
                type
                credentials(orderBy: [{ name: ASC }], limit: 1) {
                  items {
                    id
                    entityId
                    name
                    settings
                    secretFields
                    ...ContainerRegistryCredentialModalFragment
                  }
                }
                ...ContainerRegistryServerModalFragment
              }
              projects(limit: 100) {
                totalCount
                items {
                  id
                  project {
                    id
                    name
                  }
                }
              }
              ...ContainerRegistryNamespaceModalFragment
            }
          }
        }
      `,
      {
        filter: combineFilters<AdminContainerRegistryNamespaceFilter>([
          // Without a condition on `state` the server lists only READY rows.
          { state: { in: ['READY', 'PURGING'] } },
          registryId ? { registryId: { equals: registryId } } : undefined,
          variables.filter,
        ]),
        orderBy: variables.orderBy,
        limit: variables.limit,
        offset: variables.offset,
      },
      queryOptions,
    );
  const namespaces = adminContainerRegistryNamespaces?.items ?? [];
  const pageNamespaceIds = _.map(namespaces, 'entityId');

  // Enabled = the domain is related to the namespace. Only the namespaces of
  // this page are asked about.
  const { adminDomainContainerRegistries } =
    useLazyLoadQuery<ContainerRegistryListDomainRelationsQuery>(
      graphql`
        query ContainerRegistryListDomainRelationsQuery(
          $filter: AdminDomainContainerRegistryFilter
          $limit: Int!
          $skip: Boolean!
        ) {
          adminDomainContainerRegistries(filter: $filter, limit: $limit)
            @skip(if: $skip) {
            items {
              id
              containerRegistryId
            }
          }
        }
      `,
      {
        filter: {
          domainId: { equals: domainId },
          containerRegistryId: { in: pageNamespaceIds },
        },
        limit: Math.max(pageNamespaceIds.length, 1),
        skip: _.isEmpty(pageNamespaceIds),
      },
      queryOptions,
    );
  const enabledNamespaceIds = new Set(
    _.map(adminDomainContainerRegistries?.items, 'containerRegistryId'),
  );

  const [commitPurgeNamespace, isInFlightPurgeNamespace] =
    useMutation<ContainerRegistryListPurgeNamespaceMutation>(graphql`
      mutation ContainerRegistryListPurgeNamespaceMutation($id: UUID!) {
        purgeContainerRegistryNamespace(id: $id) {
          id
          state
          desiredState
        }
      }
    `);

  const [commitPurgeServer, isInFlightPurgeServer] =
    useMutation<ContainerRegistryListPurgeServerMutation>(graphql`
      mutation ContainerRegistryListPurgeServerMutation($id: UUID!) {
        purgeContainerRegistry(id: $id) {
          id
          state
          desiredState
        }
      }
    `);

  const [commitLinkDomain, isInFlightLinkDomain] =
    useMutation<ContainerRegistryListLinkDomainMutation>(graphql`
      mutation ContainerRegistryListLinkDomainMutation(
        $input: DomainContainerRegistryPairInput!
      ) {
        linkDomainContainerRegistry(input: $input) {
          id
          domainId
          containerRegistryId
        }
      }
    `);

  const [commitUnlinkDomain, isInFlightUnlinkDomain] =
    useMutation<ContainerRegistryListUnlinkDomainMutation>(graphql`
      mutation ContainerRegistryListUnlinkDomainMutation(
        $input: DomainContainerRegistryPairInput!
      ) {
        unlinkDomainContainerRegistry(input: $input) {
          purgedId
          domainId
          containerRegistryId
        }
      }
    `);

  const [editing, setEditing] = useState<{
    modal: EditingModal;
    record: ContainerRegistry;
  } | null>(null);
  const [isNewNamespaceModalOpen, setIsNewNamespaceModalOpen] = useState(false);
  const [isNewServerModalOpen, setIsNewServerModalOpen] = useState(false);
  const [deletingNamespace, setDeletingNamespace] =
    useState<ContainerRegistry | null>(null);
  const [deletingServer, setDeletingServer] =
    useState<ContainerRegistry | null>(null);
  const [inFlightRowKey, setInFlightRowKey] = useState<string>();

  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount: adminContainerRegistryNamespaces?.totalCount ?? 0,
    isStale: queryOptions.fetchKey !== page.fetchKey,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  // The worker purges later: the rows being purged are re-read until they go.
  useStatusPolling({
    nodesQuery: graphql`
      query ContainerRegistryListPurgingQuery($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on ContainerRegistryNamespace {
            id
            state
            desiredState
            registry {
              id
              state
              desiredState
            }
          }
        }
      }
    `,
    transitionIds: _.map(_.filter(namespaces, isPurging), 'id'),
    onStableTick: _.noop,
    onVanished: () => {
      page.updateFetchKey();
    },
  });

  const closeModals = () => {
    setEditing(null);
    setIsNewNamespaceModalOpen(false);
    setIsNewServerModalOpen(false);
  };
  const modalProps = {
    centered: false,
    onCancel: closeModals,
  };
  const handleSaved = (type: 'create' | 'modify') => {
    message.success({
      key: type === 'create' ? 'registry-added' : 'registry-modified',
      content:
        type === 'create'
          ? t('registry.RegistrySuccessfullyAdded')
          : t('registry.RegistrySuccessfullyModified'),
    });
    page.updateFetchKey();
    closeModals();
  };

  const rescanNamespace = (record: ContainerRegistry) => {
    upsertNotification({
      message: `${t('maintenance.RescanImages')}: ${toDisplayName(record)}`,
      description: t('registry.UpdatingRegistryInfo'),
      open: true,
      backgroundTask: {
        status: 'pending',
        // The notification outlives the list, so no `signal`; a hidden tab still pauses.
        promise: scanNamespace({
          namespaceId: record.entityId,
          pauseWhenHidden: true,
        }),
        onChange: {
          pending: t('registry.RescanImages'),
          resolved: (scan: FinishedScan) => {
            page.updateFetchKey();
            // A namespace scan that ends `SUCCEEDED` can still have skipped
            // images it failed to read.
            return scan?.failedCount > 0
              ? t('environment.ImageScanSomeFailed', {
                  count: scan.failedCount,
                })
              : t('registry.RegistryUpdateFinished');
          },
          rejected: (error) =>
            describeScanError(error, {
              notFound: t('registry.RegistryUpdateFailed'),
              forbidden: t('registry.RegistryUpdateFailed'),
            }),
        },
      },
      duration: 0,
    });
  };

  const enabledColumn: BAIColumnType<ContainerRegistry> = {
    key: 'enabled',
    title: t('general.Enabled'),
    render: (_value, record) => {
      const isEnabled = enabledNamespaceIds.has(record.entityId);
      const isInFlightRelationMutation =
        isInFlightLinkDomain || isInFlightUnlinkDomain;
      return (
        // antd Switch checked/loading/disabled -> Astryx Switch
        // value/isLoading/isDisabled; `label` is required, hidden here
        // because the column header already names the control (P2).
        <BAISwitch
          aria-label={t('general.Enabled')}
          value={
            inFlightRowKey === record.id + queryOptions.fetchKey
              ? !isEnabled
              : isEnabled
          }
          disabled={
            isPurging(record) ||
            queryOptions.fetchKey !== page.fetchKey ||
            isInFlightRelationMutation
          }
          isLoading={
            (queryOptions.fetchKey !== page.fetchKey ||
              isInFlightRelationMutation) &&
            inFlightRowKey === record.id + queryOptions.fetchKey
          }
          onChange={(isOn) => {
            setInFlightRowKey(record.id + queryOptions.fetchKey);
            const onCompleted = (
              _res: unknown,
              errors: ReadonlyArray<{ message: string }> | null,
            ) => {
              if (errors && errors.length > 0) {
                for (const error of errors) {
                  message.error(error.message);
                }
              } else {
                message.success({
                  key: 'registry-enabled',
                  content: isOn
                    ? t('registry.RegistryTurnedOn')
                    : t('registry.RegistryTurnedOff'),
                });
              }
              // The refetch also recovers the optimistically-toggled
              // switch when the manager returned GraphQL errors.
              page.updateFetchKey();
            };
            const onError = (error: Error) => {
              message.error(getErrorMessage(error));
              page.updateFetchKey();
            };
            const variables = {
              input: {
                domainId,
                containerRegistryId: record.entityId,
              },
            };
            if (isOn) {
              commitLinkDomain({ variables, onCompleted, onError });
            } else {
              commitUnlinkDomain({ variables, onCompleted, onError });
            }
          }}
        />
      );
    },
  };

  const columns: BAIColumnsType<ContainerRegistry> = [
    {
      key: 'registry_name',
      title: t('registry.RegistryName'),
      render: (_value, record) => (
        <BAINameActionCell
          title={
            isPurging(record) ? (
              <BAIFlex gap="xs">
                <BAIText ellipsis={{ tooltip: true }}>
                  {record.registry?.registryName ?? record.registryId}
                </BAIText>
                <Badge variant="warning" label={t('general.Deleting')} />
              </BAIFlex>
            ) : (
              (record.registry?.registryName ?? record.registryId)
            )
          }
          showActions="always"
          actions={
            isPurging(record)
              ? []
              : _.compact([
                  {
                    key: 'edit',
                    title: t('registry.ModifyNamespace'),
                    icon: <SquarePenIcon />,
                    onClick: () => {
                      setEditing({ modal: 'namespace', record });
                    },
                  },
                  record.registry && {
                    key: 'server',
                    title: t('registry.ModifyServer'),
                    icon: <ServerIcon size="1em" />,
                    onClick: () => {
                      setEditing({ modal: 'server', record });
                    },
                  },
                  record.registry && {
                    key: 'credential',
                    title: _.first(record.registry.credentials.items)
                      ? t('registry.ModifyCredential')
                      : t('registry.AddCredential'),
                    icon: <KeyRoundIcon size="1em" />,
                    onClick: () => {
                      setEditing({ modal: 'credential', record });
                    },
                  },
                  {
                    key: 'rescan',
                    title: t('maintenance.RescanImages'),
                    icon: <RefreshCw size="1em" />,
                    onClick: () => {
                      rescanNamespace(record);
                    },
                  },
                  {
                    key: 'delete',
                    title: t('button.Delete'),
                    icon: <Trash2 size="1em" />,
                    type: 'danger' as const,
                    onClick: () => {
                      setDeletingNamespace(record);
                    },
                  },
                  record.registry && {
                    key: 'delete-server',
                    title: t('registry.DeleteServer'),
                    icon: <Trash2 size="1em" />,
                    type: 'danger' as const,
                    onClick: () => {
                      setDeletingServer(record);
                    },
                  },
                ])
          }
        />
      ),
    },
    {
      key: 'url',
      title: t('registry.RegistryURL'),
      render: (_value, record) => record.registry?.url,
    },
    {
      key: 'type',
      title: t('registry.Type'),
      render: (_value, record) => record.registry?.type,
    },
    {
      key: 'namespace',
      title: t('environment.Namespace'),
      dataIndex: 'namespace',
      sorter: true,
      render: (value: string) =>
        value ? <Token key={value} label={value} /> : null,
    },
    {
      key: 'username',
      title: t('registry.Username'),
      render: (_value, record) =>
        (
          _.first(record.registry?.credentials.items)?.settings as
            { username?: string } | undefined
        )?.username,
    },
    {
      key: 'password',
      title: t('registry.Password'),
      render: (_value, record) =>
        _.isEmpty(_.first(record.registry?.credentials.items)?.secretFields)
          ? null
          : '********',
    },
    {
      key: 'allowed_groups',
      title: t('registry.AllowedProjects'),
      render: (_value, record) => (
        <BAITokenRow
          items={_.map(record.projects.items, (item) => ({
            key: item.id,
            label: item.project?.name ?? '',
          }))}
          maxCount={ALLOWED_PROJECT_PREVIEW_COUNT}
          totalCount={record.projects.totalCount}
        />
      ),
    },
    enabledColumn,
  ];

  const [storedHiddenColumnKeys, setHiddenColumnKeys] =
    useHiddenColumnKeysSetting('ContainerRegistryList');
  const hiddenColumnKeys = storedHiddenColumnKeys ?? [];

  const editingRegistry = editing?.record;

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="sm"
      style={{
        flex: 1,
        ...style,
      }}
    >
      <BAIFlex
        direction="row"
        justify="between"
        gap={'sm'}
        align="start"
        wrap="wrap"
      >
        <BAIFlex gap="xs" align="center" wrap="wrap">
          <BAISelect
            aria-label={t('registry.Server')}
            placeholder={t('registry.AllServers')}
            allowClear
            showSearch={false}
            style={{ minWidth: 180 }}
            value={registryId ?? undefined}
            onChange={(value) => {
              void setRegistryId(value ?? null);
              page.setTablePaginationOption({ current: 1 });
            }}
            options={_.map(servers.items, (server) => ({
              value: server.entityId,
              label: server.registryName,
            }))}
          />
          <BAIGraphQLPropertyFilter<AdminContainerRegistryNamespaceFilter>
            filterProperties={[
              {
                key: 'namespace',
                propertyLabel: t('environment.Namespace'),
                type: 'string',
              },
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value ?? null);
            }}
          />
        </BAIFlex>
        <BAIFlex gap="xs">
          <IconButton
            label={t('button.Refresh')}
            tooltip={t('button.Refresh')}
            isLoading={queryOptions.fetchKey !== page.fetchKey}
            icon={<RotateCw size="1em" />}
            onClick={() => {
              page.updateFetchKey();
            }}
          />
          <Button
            variant="secondary"
            icon={<PlusIcon />}
            label={t('registry.AddServer')}
            onClick={() => {
              setIsNewServerModalOpen(true);
            }}
          />
          <Button
            variant="primary"
            icon={<PlusIcon />}
            label={t('registry.AddNamespace')}
            onClick={() => {
              setIsNewNamespaceModalOpen(true);
            }}
          />
        </BAIFlex>
      </BAIFlex>
      <BAITable
        scroll={{ x: 'max-content' }}
        rowKey={(record) => record.id}
        pagination={{
          pageSize: page.tablePaginationOption.pageSize,
          total: adminContainerRegistryNamespaces?.totalCount ?? 0,
          current: page.tablePaginationOption.current,
          onChange(current, pageSize) {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              page.setTablePaginationOption({
                current,
                pageSize,
              });
            }
          },
          extraContent: (
            <IconButton
              variant="ghost"
              icon={<Settings size="1em" />}
              label={t('table.SettingTable')}
              {...columnSetting.triggerProps}
            />
          ),
        }}
        order={order}
        onChangeOrder={(nextOrder) => {
          setOrder(nextOrder);
        }}
        loading={queryOptions.fetchKey !== page.fetchKey}
        dataSource={filterOutNullAndUndefined(namespaces)}
        columns={
          _.filter(
            columns,
            (column) => !_.includes(hiddenColumnKeys, _.toString(column?.key)),
          ) as BAIColumnType<ContainerRegistry>[]
        }
      />
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <ContainerRegistryNamespaceModal
            {...modalProps}
            open={editing?.modal === 'namespace' || isNewNamespaceModalOpen}
            namespaceFrgmt={
              editing?.modal === 'namespace' ? editingRegistry : null
            }
            onOk={handleSaved}
            onCancel={(saved) => {
              // An unfinished save still stored the namespace.
              if (saved) page.updateFetchKey();
              closeModals();
            }}
          />
        </BAIUnmountAfterClose>
      </Suspense>
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <ContainerRegistryServerModal
            {...modalProps}
            open={editing?.modal === 'server' || isNewServerModalOpen}
            serverFrgmt={
              editing?.modal === 'server' ? editingRegistry?.registry : null
            }
            onOk={handleSaved}
          />
        </BAIUnmountAfterClose>
      </Suspense>
      {editing?.modal === 'credential' && editingRegistry?.registry ? (
        <Suspense fallback={null}>
          <ContainerRegistryCredentialModal
            {...modalProps}
            open
            registryId={editingRegistry.registryId}
            credentialFrgmt={_.first(
              editingRegistry.registry.credentials.items,
            )}
            onOk={handleSaved}
          />
        </Suspense>
      ) : null}
      <BAIDeleteConfirmModal
        open={!!deletingNamespace}
        title={t('dialog.title.DeleteSomething', {
          name: deletingNamespace ? toDisplayName(deletingNamespace) : '',
        })}
        target={t('general.ContainerRegistry')}
        items={
          deletingNamespace
            ? [
                {
                  key: deletingNamespace.id,
                  label: toDisplayName(deletingNamespace),
                },
              ]
            : []
        }
        confirmText={deletingNamespace ? toDisplayName(deletingNamespace) : ''}
        requireConfirmInput
        confirmLoading={isInFlightPurgeNamespace}
        onOk={() => {
          if (deletingNamespace) {
            commitPurgeNamespace({
              variables: {
                id: deletingNamespace.entityId,
              },
              onCompleted: (_res, error) => {
                if (error) {
                  setDeletingNamespace(null);
                  message.error({
                    key: 'registry-deletion-failed',
                    content: t('dialog.ErrorOccurred'),
                  });
                } else {
                  page.updateFetchKey();
                  message.success({
                    key: 'registry-deleted',
                    content: t('registry.RegistryPurgeRequested'),
                  });
                  setDeletingNamespace(null);
                }
              },
              onError: () => {
                message.error({
                  key: 'registry-deletion-failed',
                  content: t('dialog.ErrorOccurred'),
                });
              },
            });
          } else {
            setDeletingNamespace(null);
          }
        }}
        onCancel={() => {
          setDeletingNamespace(null);
        }}
      />
      <BAIDeleteConfirmModal
        open={!!deletingServer}
        title={t('dialog.title.DeleteSomething', {
          name: deletingServer?.registry?.registryName,
        })}
        target={t('registry.Server')}
        items={
          deletingServer?.registry
            ? [
                {
                  key: deletingServer.registry.id,
                  label: deletingServer.registry.registryName,
                },
              ]
            : []
        }
        confirmText={deletingServer?.registry?.registryName ?? ''}
        requireConfirmInput
        confirmLoading={isInFlightPurgeServer}
        onOk={() => {
          if (deletingServer?.registry) {
            commitPurgeServer({
              variables: {
                id: deletingServer.registry.entityId,
              },
              onCompleted: (_res, error) => {
                if (error) {
                  setDeletingServer(null);
                  message.error({
                    key: 'registry-deletion-failed',
                    content: t('dialog.ErrorOccurred'),
                  });
                } else {
                  page.updateFetchKey();
                  message.success({
                    key: 'registry-deleted',
                    content: t('registry.RegistryPurgeRequested'),
                  });
                  setDeletingServer(null);
                }
              },
              onError: () => {
                message.error({
                  key: 'registry-deletion-failed',
                  content: t('dialog.ErrorOccurred'),
                });
              },
            });
          } else {
            setDeletingServer(null);
          }
        }}
        onCancel={() => {
          setDeletingServer(null);
        }}
      />
      <TableColumnsSettingModal
        open={columnSetting.open}
        onRequestClose={(values) => {
          values?.selectedColumnKeys &&
            setHiddenColumnKeys(
              _.difference(
                columns.map((column) => _.toString(column.key)),
                values?.selectedColumnKeys,
              ),
            );
          columnSetting.close();
        }}
        columns={columns}
        hiddenColumnKeys={hiddenColumnKeys}
      />
    </BAIFlex>
  );
};

export default ContainerRegistryList;
