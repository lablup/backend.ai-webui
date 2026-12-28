/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerRegistryListCreateDomainRegistryRelationMutation } from '../../../__generated__/ContainerRegistryListCreateDomainRegistryRelationMutation.graphql';
import { ContainerRegistryListEditingRegistryQuery } from '../../../__generated__/ContainerRegistryListEditingRegistryQuery.graphql';
import { ContainerRegistryListPurgeDomainRegistryRelationMutation } from '../../../__generated__/ContainerRegistryListPurgeDomainRegistryRelationMutation.graphql';
import { ContainerRegistryListPurgeMutation } from '../../../__generated__/ContainerRegistryListPurgeMutation.graphql';
import {
  ContainerRegistryListQuery as ContainerRegistryListQueryType,
  ContainerRegistryListQuery$data,
  ContainerRegistryV2Filter,
  ContainerRegistryV2OrderBy,
} from '../../../__generated__/ContainerRegistryListQuery.graphql';
import { App } from '../../../app-shim';
import ContainerRegistryEditorModal, {
  toLegacyRegistryType,
} from '../../../components/ContainerRegistryEditorModal';
import TableColumnsSettingModal from '../../../components/TableColumnsSettingModal';
import { convertToOrderBy } from '../../../helper';
import {
  useEventWhileMounted,
  useSuspendedBackendaiClient,
} from '../../../hooks';
import { useSetBAINotification } from '../../../hooks/useBAINotification';
import { useHiddenColumnKeysSetting } from '../../../hooks/useHiddenColumnKeysSetting';
import { usePainKiller } from '../../../hooks/usePainKiller';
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
  filterOutNullAndUndefined,
  toGlobalId,
  type BAIColumnType,
  type BAIColumnsType,
  useBAILogger,
  BAISwitch,
  useErrorMessageResolver,
  BAIUnmountAfterClose,
  useBAITableSettingModal,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  Trash2,
  RotateCw,
  Settings,
  RefreshCw,
  PlusIcon,
  SquarePenIcon,
} from 'lucide-react';
import React, { useState, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useMutation,
  usePreloadedQuery,
  useQueryLoader,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

const EditingRegistryQuery = graphql`
  query ContainerRegistryListEditingRegistryQuery($id: String!) {
    container_registry_node(id: $id) {
      ...ContainerRegistryEditorModalFragment
    }
  }
`;

/** How many allowed projects a row shows before the "and N more" indicator; also the `first:` on `projects`. */
export const ALLOWED_PROJECT_PREVIEW_COUNT = 3;

type ContainerRegistry = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<ContainerRegistryListQuery$data>['adminContainerRegistriesV2']
    >['edges'][number]
  >['node']
>;

type EditorModalProps = Omit<
  React.ComponentProps<typeof ContainerRegistryEditorModal>,
  'containerRegistryFrgmt'
>;

/** The editor still saves through the legacy node, so it loads that node for the V2 row being edited. */
const EditingRegistryModal: React.FC<
  EditorModalProps & {
    queryRef: PreloadedQuery<ContainerRegistryListEditingRegistryQuery>;
  }
> = ({ queryRef, ...modalProps }) => {
  const { container_registry_node } =
    usePreloadedQuery<ContainerRegistryListEditingRegistryQuery>(
      EditingRegistryQuery,
      queryRef,
    );
  return (
    <ContainerRegistryEditorModal
      containerRegistryFrgmt={container_registry_node}
      {...modalProps}
    />
  );
};

export const ContainerRegistryListQuery = graphql`
  query ContainerRegistryListQuery(
    $domain: String!
    $filter: ContainerRegistryV2Filter
    $orderBy: [ContainerRegistryV2OrderBy!]
    $limit: Int
    $offset: Int
    $allowedProjectPreviewCount: Int
  ) {
    adminContainerRegistriesV2(
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      count
      edges {
        node {
          id
          entityId
          registryName
          url
          type
          project
          username
          password
          # Enabled = related to the current domain.
          currentDomain: domains(filter: { name: { equals: $domain } }) {
            count
          }
          projects(first: $allowedProjectPreviewCount) {
            count
            edges {
              node {
                id
                basicInfo {
                  name
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const CONTAINER_REGISTRY_LIST_DEFAULT_PAGE_SIZE = 20;

interface ContainerRegistryListProps {
  queryRef: PreloadedQuery<ContainerRegistryListQueryType>;
  onReload: (
    variables: ContainerRegistryListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
  style?: React.CSSProperties;
}

const ContainerRegistryList: React.FC<ContainerRegistryListProps> = ({
  queryRef,
  onReload,
  style,
}) => {
  const { logger } = useBAILogger();
  const baiClient = useSuspendedBackendaiClient();
  const painKiller = usePainKiller();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { upsertNotification } = useSetBAINotification();
  const columnSetting = useBAITableSettingModal();

  const variables = queryRef.variables;
  const pageSize = variables.limit ?? CONTAINER_REGISTRY_LIST_DEFAULT_PAGE_SIZE;
  const current = Math.floor((variables.offset ?? 0) / pageSize) + 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;
  const refreshList = useEventWhileMounted(() =>
    onReload(queryRef.variables, { fetchPolicy: 'network-only' }),
  );

  const { adminContainerRegistriesV2 } =
    usePreloadedQuery<ContainerRegistryListQueryType>(
      ContainerRegistryListQuery,
      deferredQueryRef,
    );
  const containerRegistries = _.map(adminContainerRegistriesV2?.edges, 'node');

  const [commitPurgeMutation, isInFlightPurgeMutation] =
    useMutation<ContainerRegistryListPurgeMutation>(graphql`
      mutation ContainerRegistryListPurgeMutation($id: UUID!) {
        adminPurgeContainerRegistryV2(id: $id) {
          purgedId
        }
      }
    `);

  const [commitCreateRelationMutation, isInFlightCreateRelationMutation] =
    useMutation<ContainerRegistryListCreateDomainRegistryRelationMutation>(
      graphql`
        mutation ContainerRegistryListCreateDomainRegistryRelationMutation(
          $domainId: UUID!
          $containerRegistryId: UUID!
        ) {
          createDomainContainerRegistryRelations(
            input: {
              items: [
                {
                  domainId: $domainId
                  containerRegistryId: $containerRegistryId
                }
              ]
            }
          ) {
            items {
              domainId
              containerRegistryId
            }
          }
        }
      `,
    );

  const [commitPurgeRelationMutation, isInFlightPurgeRelationMutation] =
    useMutation<ContainerRegistryListPurgeDomainRegistryRelationMutation>(
      graphql`
        mutation ContainerRegistryListPurgeDomainRegistryRelationMutation(
          $domainId: UUID!
          $containerRegistryId: UUID!
        ) {
          purgeDomainContainerRegistryRelations(
            input: {
              items: [
                {
                  domainId: $domainId
                  containerRegistryId: $containerRegistryId
                }
              ]
            }
          ) {
            items {
              domainId
              containerRegistryId
            }
          }
        }
      `,
    );

  const { t } = useTranslation();
  const [editingRegistry, setEditingRegistry] =
    useState<ContainerRegistry | null>();
  const [
    editingRegistryQueryRef,
    loadEditingRegistryQuery,
    disposeEditingRegistryQuery,
  ] =
    useQueryLoader<ContainerRegistryListEditingRegistryQuery>(
      EditingRegistryQuery,
    );
  const [deletingRegistry, setDeletingRegistry] =
    useState<ContainerRegistry | null>();
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  const [inFlightRowKey, setInFlightRowKey] = useState<string>();

  const editorModalProps: EditorModalProps = {
    open: !!editingRegistry || isNewModalOpen,
    // The table reads V2 records, which the legacy save does not patch.
    onOk: (type) => {
      message.success({
        key: type === 'create' ? 'registry-added' : 'registry-modified',
        content:
          type === 'create'
            ? t('registry.RegistrySuccessfullyAdded')
            : t('registry.RegistrySuccessfullyModified'),
      });
      refreshList();
      setEditingRegistry(null);
      setIsNewModalOpen(false);
      disposeEditingRegistryQuery();
    },
    onCancel: () => {
      setEditingRegistry(null);
      setIsNewModalOpen(false);
      disposeEditingRegistryQuery();
    },
    centered: false,
  };

  const rescanImage = async (
    registry_name: string,
    project: string | undefined | null,
  ) => {
    const notiKey = upsertNotification({
      message: `${t('maintenance.RescanImages')}: ${registry_name}${project ? `/${project}` : ''}`,
      description: t('registry.UpdatingRegistryInfo'),
      open: true,
      backgroundTask: {
        status: 'pending',
      },
      duration: 0,
    });
    const handleReScanError = (err: any) => {
      logger.error(err);
      upsertNotification({
        key: notiKey,
        backgroundTask: {
          status: 'rejected',
        },
        duration: 1,
      });
      if (err && err.message) {
        document.dispatchEvent(
          new CustomEvent('add-bai-notification', {
            detail: {
              open: true,
              type: 'error',
              message: painKiller.relieve(err.title),
              description: err.message,
            },
          }),
        );
      }
    };
    baiClient.maintenance
      .rescan_images(registry_name, project ?? undefined)
      .then(({ rescan_images }: any) => {
        if (rescan_images.ok) {
          upsertNotification({
            key: notiKey,
            backgroundTask: {
              status: 'pending',
              percent: 0,
              taskId: rescan_images.task_id,
              onChange: {
                pending: t('registry.RescanImages'),
                resolved: t('registry.RegistryUpdateFinished'),
                rejected: t('registry.RegistryUpdateFailed'),
              },
            },
          });
        } else {
          upsertNotification({
            key: notiKey,
            backgroundTask: {
              status: 'rejected',
            },
            duration: 1,
          });
        }
      })
      .catch(handleReScanError);
  };

  const enabledColumn: BAIColumnType<ContainerRegistry> = {
    key: 'enabled',
    title: t('general.Enabled'),
    render: (_value, record) => {
      const isEnabled = (record.currentDomain?.count ?? 0) > 0;
      const isInFlightRelationMutation =
        isInFlightCreateRelationMutation || isInFlightPurgeRelationMutation;
      return (
        // antd Switch checked/loading/disabled -> Astryx Switch
        // value/isLoading/isDisabled; `label` is required, hidden here
        // because the column header already names the control (P2).
        <BAISwitch
          aria-label={t('general.Enabled')}
          value={
            inFlightRowKey === `${record.id}${deferredQueryRef.fetchKey}`
              ? !isEnabled
              : isEnabled
          }
          disabled={isPending || isInFlightRelationMutation}
          isLoading={
            (isPending || isInFlightRelationMutation) &&
            inFlightRowKey === `${record.id}${deferredQueryRef.fetchKey}`
          }
          onChange={(isOn) => {
            setInFlightRowKey(`${record.id}${deferredQueryRef.fetchKey}`);
            (isOn ? commitCreateRelationMutation : commitPurgeRelationMutation)(
              {
                variables: {
                  domainId: baiClient._config.domainId,
                  containerRegistryId: record.entityId,
                },
                onCompleted: (_res, errors) => {
                  if (errors && errors?.length > 0) {
                    const errorMsgList = _.map(
                      errors,
                      (error) => error.message,
                    );
                    for (const error of errorMsgList) {
                      message.error(error);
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
                  refreshList();
                },
                onError: (error) => {
                  message.error(getErrorMessage(error));
                  refreshList();
                },
              },
            );
          }}
        />
      );
    },
  };

  const columns: BAIColumnsType<ContainerRegistry> = [
    {
      key: 'registry_name',
      title: t('registry.RegistryName'),
      dataIndex: 'registryName',
      sorter: true,
      fixed: 'left',
      render: (name: string, record) => (
        <BAINameActionCell
          title={name}
          showActions="always"
          actions={[
            {
              key: 'edit',
              title: t('button.Edit'),
              icon: <SquarePenIcon />,
              action: async () => {
                const variables = {
                  id: toGlobalId('ContainerRegistryNode', record.entityId),
                };
                loadEditingRegistryQuery(variables, {
                  fetchPolicy: 'network-only',
                });
                setEditingRegistry(record);
              },
            },
            {
              key: 'delete',
              title: t('button.Delete'),
              icon: <Trash2 size="1em" />,
              type: 'danger',
              onClick: () => {
                setDeletingRegistry(record);
              },
            },
            {
              key: 'rescan',
              title: t('maintenance.RescanImages'),
              icon: <RefreshCw size="1em" />,
              onClick: () => {
                rescanImage(record.registryName, record.project);
              },
            },
          ]}
        />
      ),
    },
    {
      key: 'url',
      title: t('registry.RegistryURL'),
      dataIndex: 'url',
    },
    {
      key: 'type',
      title: t('registry.Type'),
      dataIndex: 'type',
      render: (value: string) => toLegacyRegistryType(value),
    },
    {
      key: 'project',
      title: t('registry.Project'),
      dataIndex: 'project',
      render: (value) => {
        return value ? <Token key={value} label={value} /> : null;
      },
    },
    {
      key: 'username',
      title: t('registry.Username'),
      dataIndex: 'username',
    },
    {
      key: 'password',
      title: t('registry.Password'),
      dataIndex: 'password',
    },
    {
      key: 'allowed_groups',
      title: t('registry.AllowedProjects'),
      render: (_value, record) => {
        const projects = filterOutNullAndUndefined(
          _.map(record.projects?.edges, (edge) => edge?.node),
        );
        return (
          <BAITokenRow
            items={_.map(projects, (project) => ({
              key: project.id,
              label: project.basicInfo.name,
            }))}
            maxCount={ALLOWED_PROJECT_PREVIEW_COUNT}
            totalCount={record.projects?.count ?? undefined}
          />
        );
      },
    },
    enabledColumn,
  ];

  const [storedHiddenColumnKeys, setHiddenColumnKeys] =
    useHiddenColumnKeysSetting('ContainerRegistryList');
  const hiddenColumnKeys = storedHiddenColumnKeys ?? [];

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="sm"
      style={{
        flex: 1,
        ...style,
        // height: 'calc(100vh - 183px)',
      }}
    >
      <BAIFlex
        direction="row"
        justify="between"
        gap={'sm'}
        align="start"
        wrap="wrap"
      >
        <BAIGraphQLPropertyFilter<ContainerRegistryV2Filter>
          filterProperties={[
            {
              key: 'registryName',
              propertyLabel: t('registry.RegistryName'),
              type: 'string',
            },
          ]}
          value={variables.filter ?? undefined}
          onChange={(value) => {
            onReload({ ...variables, filter: value ?? null });
          }}
        />
        <BAIFlex gap="xs">
          <IconButton
            label={t('button.Refresh')}
            tooltip={t('button.Refresh')}
            isLoading={isPending}
            icon={<RotateCw size="1em" />}
            onClick={() => {
              refreshList();
            }}
          />
          <Button
            variant="primary"
            icon={<PlusIcon />}
            label={t('registry.AddRegistry')}
            onClick={() => {
              setIsNewModalOpen(true);
            }}
          />
        </BAIFlex>
      </BAIFlex>
      <BAITable
        scroll={{ x: 'max-content' }}
        rowKey={(record) => record.id}
        pagination={{
          pageSize,
          total: adminContainerRegistriesV2?.count ?? 0,
          current,
          onChange(current, pageSize) {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              onReload({
                ...variables,
                limit: pageSize,
                offset: (current - 1) * pageSize,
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
        onChangeOrder={(order) => {
          onReload({
            ...variables,
            orderBy:
              convertToOrderBy<ContainerRegistryV2OrderBy>(order) ?? null,
          });
        }}
        loading={isPending}
        dataSource={filterOutNullAndUndefined(containerRegistries)}
        columns={
          _.filter(
            columns,
            (column) => !_.includes(hiddenColumnKeys, _.toString(column?.key)),
          ) as BAIColumnType<ContainerRegistry>[]
        }
      />
      {editingRegistry && editingRegistryQueryRef ? (
        <EditingRegistryModal
          queryRef={editingRegistryQueryRef}
          {...editorModalProps}
        />
      ) : (
        <BAIUnmountAfterClose>
          <ContainerRegistryEditorModal {...editorModalProps} />
        </BAIUnmountAfterClose>
      )}
      <BAIDeleteConfirmModal
        open={!!deletingRegistry}
        title={t('dialog.title.DeleteSomething', {
          name: deletingRegistry?.registryName,
        })}
        target={t('general.ContainerRegistry')}
        items={
          deletingRegistry
            ? [
                {
                  key: deletingRegistry.id,
                  label: deletingRegistry.registryName,
                },
              ]
            : []
        }
        confirmText={deletingRegistry?.registryName ?? ''}
        requireConfirmInput
        confirmLoading={isInFlightPurgeMutation}
        onOk={() => {
          if (deletingRegistry) {
            commitPurgeMutation({
              variables: {
                id: deletingRegistry.entityId,
              },
              onCompleted: (_res, error) => {
                if (error) {
                  setDeletingRegistry(null);
                  message.error({
                    key: 'registry-deletion-failed',
                    content: t('dialog.ErrorOccurred'),
                  });
                } else {
                  refreshList();
                  message.success({
                    key: 'registry-deleted',
                    content: t('registry.RegistrySuccessfullyDeleted'),
                  });
                  setDeletingRegistry(null);
                }
              },
              onError: (error) => {
                message.error({
                  key: 'registry-deletion-failed',
                  content: getErrorMessage(error, t('dialog.ErrorOccurred')),
                });
              },
            });
          } else {
            setDeletingRegistry(null);
          }
        }}
        onCancel={() => {
          setDeletingRegistry(null);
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
