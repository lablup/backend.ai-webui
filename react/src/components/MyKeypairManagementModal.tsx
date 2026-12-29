/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { MyKeypairManagementModalDeactivateMyKeypairMutation } from '../__generated__/MyKeypairManagementModalDeactivateMyKeypairMutation.graphql';
import { MyKeypairManagementModalIssueMyKeypairMutation } from '../__generated__/MyKeypairManagementModalIssueMyKeypairMutation.graphql';
import {
  KeypairOrderBy,
  MyKeypairManagementModalQuery,
  MyKeypairManagementModalQuery$data,
} from '../__generated__/MyKeypairManagementModalQuery.graphql';
import { MyKeypairManagementModalRevokeMyKeypairMutation } from '../__generated__/MyKeypairManagementModalRevokeMyKeypairMutation.graphql';
import { MyKeypairManagementModalSwitchMainKeyMutation } from '../__generated__/MyKeypairManagementModalSwitchMainKeyMutation.graphql';
import { App } from '../app-shim';
import { convertToOrderBy } from '../helper';
import { csvLiteral, downloadCSV, escapeCsvValue } from '../helper/csv-util';
import { useEventWhileMounted } from '../hooks';
import { useBAIPaginationOptionState } from '../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../hooks/useBAISetting';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { IconButton } from '@lablup/ui-common/IconButton';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIIconWithTooltip,
  BAIModal,
  BAIModalProps,
  BAIPopconfirm,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITable,
  BAIText,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useBAILogger,
  useErrorMessageResolver,
  useFetchKey,
  type GraphQLFilter,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import {
  BanIcon,
  DownloadIcon,
  KeyRoundIcon,
  PlusIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UndoIcon,
} from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  PreloadedQuery,
  useMutation,
  usePreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

export const MyKeypairManagementQuery = graphql`
  query MyKeypairManagementModalQuery(
    $filter: KeypairFilter
    $orderBy: [KeypairOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    myKeypairs(
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      edges {
        node {
          id
          accessKey
          isActive
          isAdmin
          isDefault
          createdAt
          modifiedAt
          lastUsed
          rateLimit
          numQueries
          resourcePolicy
          sshPublicKey
        }
      }
      count
    }
    # The banner shows the main key even when the table page or filter
    # leaves it out, so it is read on its own.
    defaultKeypair: myKeypairs(filter: { isDefault: true }, limit: 1) {
      edges {
        node {
          id
          accessKey
        }
      }
    }
  }
`;

type ActiveFilter = 'active' | 'inactive';

type KeypairNode = NonNullable<
  NonNullable<MyKeypairManagementModalQuery$data['myKeypairs']>['edges'][number]
>['node'];

interface KeypairCredential {
  accessKey: string;
  secretKey: string;
  sshPublicKey: string;
}

interface MyKeypairManagementModalProps extends BAIModalProps {
  queryRef: PreloadedQuery<MyKeypairManagementModalQuery>;
  onReload: (
    variables: MyKeypairManagementModalQuery['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
  onRequestClose: () => void;
}

type KeypairSorterValue =
  | 'accessKey'
  | 'resourcePolicy'
  | 'createdAt'
  | 'lastUsed'
  | '-accessKey'
  | '-resourcePolicy'
  | '-createdAt'
  | '-lastUsed';

// Keypair credentials are assembled client-side; switch to the useCSVExport
// hook once server-side CSV export supports them.
const downloadCredentialCSV = (credential: KeypairCredential) => {
  const header = 'access_key,secret_key,ssh_public_key';
  // The secret key is base64url (it can start with "-") and is pasted into CLI
  // configs, so it must reach the file unmodified.
  const row = [
    credential.accessKey,
    csvLiteral(credential.secretKey),
    credential.sshPublicKey,
  ]
    .map(escapeCsvValue)
    .join(',');

  const csvContent = `${header}\n${row}\n`;
  downloadCSV(csvContent, `keypair_${credential.accessKey}.csv`);
};

const MyKeypairManagementModal: React.FC<MyKeypairManagementModalProps> = ({
  queryRef,
  onReload,
  onRequestClose,
  ...baiModalProps
}) => {
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message, modal } = App.useApp();
  const { logger } = useBAILogger();
  const { getErrorMessage } = useErrorMessageResolver();

  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('active');
  const [fetchKey, updateFetchKey] = useFetchKey();
  const [credentialResult, setCredentialResult] =
    useState<KeypairCredential | null>(null);
  const [deletingKeypairAccessKey, setDeletingKeypairAccessKey] = useState<
    string | null
  >(null);
  const [order, setOrder] = useState<KeypairSorterValue | null>('-createdAt');
  const [graphqlFilter, setGraphqlFilter] = useState<
    GraphQLFilter | undefined
  >();
  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.MyKeypairManagementModal',
  );

  const { tablePaginationOption, setTablePaginationOption } =
    useBAIPaginationOptionState({
      current: 1,
      pageSize: 10,
    });

  const [issueMyKeypair, isIssuingKeypair] =
    useMutation<MyKeypairManagementModalIssueMyKeypairMutation>(graphql`
      mutation MyKeypairManagementModalIssueMyKeypairMutation {
        issueMyKeypair {
          keypair {
            accessKey
            sshPublicKey
          }
          secretKey
        }
      }
    `);

  const [switchMainKey] =
    useMutation<MyKeypairManagementModalSwitchMainKeyMutation>(graphql`
      mutation MyKeypairManagementModalSwitchMainKeyMutation(
        $input: SwitchMyMainAccessKeyInput!
      ) {
        switchMyMainAccessKey(input: $input) {
          success
        }
      }
    `);

  const [updateMyKeypair] =
    useMutation<MyKeypairManagementModalDeactivateMyKeypairMutation>(graphql`
      mutation MyKeypairManagementModalDeactivateMyKeypairMutation(
        $input: UpdateMyKeypairInput!
      ) {
        updateMyKeypair(input: $input) {
          keypair {
            isActive
          }
        }
      }
    `);

  const [revokeKeypair] =
    useMutation<MyKeypairManagementModalRevokeMyKeypairMutation>(graphql`
      mutation MyKeypairManagementModalRevokeMyKeypairMutation(
        $input: RevokeMyKeypairInput!
      ) {
        revokeMyKeypair(input: $input) {
          success
        }
      }
    `);

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;
  // Row-level UI (Controls cell, empty text) follows the rendered dataset,
  // not the pending filter.
  const deferredActiveFilter: ActiveFilter = deferredQueryRef.variables.filter
    ?.isActive
    ? 'active'
    : 'inactive';

  const data = usePreloadedQuery<MyKeypairManagementModalQuery>(
    MyKeypairManagementQuery,
    deferredQueryRef,
  );

  const refreshList = useEventWhileMounted(() =>
    onReload(queryRef.variables, { fetchPolicy: 'network-only' }),
  );

  const mainAccessKey = data.defaultKeypair?.edges?.[0]?.node?.accessKey;
  const keypairNodes = filterOutNullAndUndefined(
    data.myKeypairs?.edges?.map((edge) => edge?.node),
  );

  const handleIssueKeypair = () => {
    issueMyKeypair({
      onCompleted: (
        result: MyKeypairManagementModalIssueMyKeypairMutation['response'],
      ) => {
        const payload = result.issueMyKeypair;
        if (!payload) {
          message.error(t('error.UnknownError'));
          return;
        }
        setCredentialResult({
          accessKey: payload.keypair.accessKey,
          secretKey: payload.secretKey,
          sshPublicKey: payload.keypair.sshPublicKey ?? '',
        });
        message.success(t('credential.KeypairCreated'));
      },
      onError: (error) => {
        logger.error(error);
        message.error(getErrorMessage(error));
      },
      variables: {},
    });
  };

  const handleSwitchMainKey = (accessKey: string) => {
    switchMainKey({
      variables: { input: { accessKey } },
      onCompleted: () => {
        modal.info({
          title: t('credential.ReLoginRequired'),
          content: t('credential.MainKeyChangedNeedRelogin'),
          okText: t('button.Confirm'),
          centered: true,
          closable: false,
          maskClosable: false,
          keyboard: false,
          onOk: () => {
            document.dispatchEvent(new CustomEvent('backend-ai-logout'));
          },
        });
      },
      onError: (error) => {
        logger.error(error);
        message.error(getErrorMessage(error));
      },
    });
  };

  const handleDeactivateKeypair = (accessKey: string) => {
    updateMyKeypair({
      variables: {
        input: { accessKey, isActive: false },
      },
      onCompleted: () => {
        refreshList();
        message.success(t('credential.KeypairDeactivated'));
      },
      onError: (error) => {
        logger.error(error);
        message.error(getErrorMessage(error));
      },
    });
  };

  const handleActivateKeypair = (accessKey: string) => {
    updateMyKeypair({
      variables: {
        input: { accessKey, isActive: true },
      },
      onCompleted: () => {
        refreshList();
        message.success(t('credential.KeypairRestored'));
      },
      onError: (error) => {
        logger.error(error);
        message.error(getErrorMessage(error));
      },
    });
  };

  const handleDeleteKeypair = (accessKey: string) => {
    revokeKeypair({
      variables: {
        input: { accessKey },
      },
      onCompleted: () => {
        refreshList();
        message.success(t('credential.KeypairDeleted'));
      },
      onError: (error) => {
        logger.error(error);
        message.error(getErrorMessage(error));
      },
    });
  };

  return (
    <>
      <BAIModal
        {...baiModalProps}
        title={t('credential.MyKeypairManagement')}
        centered
        onCancel={onRequestClose}
        confirmLoading={isIssuingKeypair || credentialResult !== null}
        width={1100}
        footer={null}
      >
        <BAIFlex direction="column" align="stretch" gap="sm">
          {mainAccessKey && (
            <Banner
              role="status"
              status="info"
              icon={
                <KeyRoundIcon
                  style={{
                    width: token('--font-size-lg'),
                    height: token('--font-size-lg'),
                  }}
                />
              }
              title={
                <BAIFlex gap="xs" align="center">
                  <BAIText>{t('credential.MainAccessKey')}:</BAIText>
                  <BAIText monospace copyable>
                    {mainAccessKey}
                  </BAIText>
                </BAIFlex>
              }
            />
          )}
          <BAIFlex
            justify="between"
            align="start"
            gap="sm"
            wrap="wrap"
            style={{ marginBottom: token('--spacing-3') }}
          >
            <BAIFlex
              gap="xs"
              align="start"
              wrap="wrap"
              style={{ flexShrink: 1 }}
            >
              <BAISegmentedControl
                value={activeFilter}
                onChange={(value) => {
                  setActiveFilter(value as ActiveFilter);
                  setTablePaginationOption({ current: 1 });
                  onReload(
                    {
                      ...queryRef.variables,
                      filter: {
                        isActive: value === 'active',
                        ...graphqlFilter,
                      },
                      offset: 0,
                    },
                    { fetchPolicy: 'store-and-network' },
                  );
                }}
              >
                <BAISegmentedControlItem
                  value="active"
                  label={t('general.Active')}
                />
                <BAISegmentedControlItem
                  value="inactive"
                  label={t('general.Inactive')}
                />
              </BAISegmentedControl>
              <BAIGraphQLPropertyFilter
                filterProperties={[
                  {
                    key: 'accessKey',
                    propertyLabel: t('credential.AccessKey'),
                    type: 'string',
                  },
                  {
                    key: 'resourcePolicy',
                    propertyLabel: t('credential.ResourcePolicy'),
                    type: 'string',
                  },
                ]}
                value={graphqlFilter}
                onChange={(value) => {
                  setGraphqlFilter(value ?? undefined);
                  setTablePaginationOption({ current: 1 });
                  onReload(
                    {
                      ...queryRef.variables,
                      filter: {
                        isActive: activeFilter === 'active',
                        ...value,
                      },
                      offset: 0,
                    },
                    { fetchPolicy: 'store-and-network' },
                  );
                }}
              />
            </BAIFlex>
            <BAIFlex gap="xs">
              <BAIFetchKeyButton
                loading={isRefetching}
                value={fetchKey}
                onChange={(newFetchKey) => {
                  updateFetchKey(newFetchKey);
                  onReload(queryRef.variables, {
                    fetchPolicy: 'network-only',
                  });
                }}
              />
              <Button
                variant="primary"
                icon={<PlusIcon size="1em" />}
                label={t('credential.IssueNewKeypair')}
                isLoading={isIssuingKeypair}
                onClick={handleIssueKeypair}
              />
            </BAIFlex>
          </BAIFlex>
          <BAITable<KeypairNode>
            scroll={{ x: 'max-content' }}
            rowKey="id"
            loading={isRefetching}
            dataSource={keypairNodes}
            order={order}
            onChangeOrder={(newOrder) => {
              setOrder(newOrder as KeypairSorterValue);
              setTablePaginationOption({ current: 1 });
              onReload(
                {
                  ...queryRef.variables,
                  orderBy: convertToOrderBy<Required<KeypairOrderBy>>(
                    newOrder as KeypairSorterValue,
                  ),
                  offset: 0,
                },
                { fetchPolicy: 'store-and-network' },
              );
            }}
            tableSettings={{
              columnOverrides,
              onColumnOverridesChange: setColumnOverrides,
            }}
            columns={filterOutEmpty([
              {
                key: 'accessKey',
                title: t('credential.AccessKey'),
                dataIndex: 'accessKey',
                sorter: true,
                render: (value: string, record: KeypairNode) => (
                  <BAIFlex gap="xs" align="center">
                    <BAIText monospace copyable>
                      {value}
                    </BAIText>
                    {record.isDefault && (
                      <BAIIconWithTooltip
                        content={t('credential.MainAccessKey')}
                        icon={
                          <KeyRoundIcon
                            size="1em"
                            style={{ color: token('--color-text-secondary') }}
                          />
                        }
                        style={{ cursor: 'default' }}
                      />
                    )}
                  </BAIFlex>
                ),
              },
              {
                key: 'actions',
                title: t('credential.Controls'),
                fixed: 'right' as const,
                render: (_: unknown, record: KeypairNode) => {
                  if (deferredActiveFilter === 'active') {
                    const isMain = record.isDefault;
                    return (
                      <BAIFlex gap="xxs">
                        {!isMain && (
                          <BAIPopconfirm
                            title={t('credential.SetAsMain')}
                            description={t('credential.SetAsMainConfirm')}
                            okText={t('button.Confirm')}
                            cancelText={t('button.Cancel')}
                            placement="start"
                            onConfirm={() =>
                              handleSwitchMainKey(record.accessKey ?? '')
                            }
                          >
                            {/* PILOT-DECISION: antd's `color: token('--color-info')`
                                icon tint has no ghost-`IconButton` colour
                                escape hatch (P5, closed variant enum) —
                                dropped, default ghost styling.
                                QA-FINDINGS Q-37 — SUPERSEDED. The escape hatch
                                is `className`, not `variant`: legacy was
                                `BAIButton type="text" style={{ color:
                                token('--color-info') }}`, and `--color-text-accent`
                                carries that hue per route without a token read.
                                This control is one of two identical-looking
                                glyphs in the row (the other is the disabled
                                `BanIcon` on the main key), so an accented,
                                obviously-actionable one also separates them.
                                See `packages/backend.ai-ui/src/styles/actionAccent.css`. */}
                            <IconButton
                              className="bai-action-accent"
                              icon={<KeyRoundIcon size="1em" />}
                              label={t('credential.SetAsMain')}
                              tooltip={t('credential.SetAsMain')}
                              variant="ghost"
                              size="sm"
                            />
                          </BAIPopconfirm>
                        )}
                        {isMain ? (
                          // PILOT-DECISION (P18, ticket-18 precedent): antd's
                          // `Tooltip` wrapping a `disabled` icon button has no
                          // Astryx destination — `IconButton` has no
                          // `disabledMessage`. The hover explanation is
                          // dropped; the disabled state itself is preserved.
                          <IconButton
                            icon={<BanIcon size="1em" />}
                            label={t('credential.MainKeyCannotDeactivate')}
                            variant="destructive"
                            size="sm"
                            isDisabled
                          />
                        ) : (
                          <BAIPopconfirm
                            title={t('credential.Deactivate')}
                            description={t('credential.DeactivateConfirm')}
                            okText={t('button.Confirm')}
                            isDanger
                            cancelText={t('button.Cancel')}
                            placement="start"
                            onConfirm={() =>
                              handleDeactivateKeypair(record.accessKey ?? '')
                            }
                          >
                            <IconButton
                              icon={<BanIcon size="1em" />}
                              label={t('credential.Deactivate')}
                              tooltip={t('credential.Deactivate')}
                              variant="destructive"
                              size="sm"
                            />
                          </BAIPopconfirm>
                        )}
                      </BAIFlex>
                    );
                  }
                  return (
                    <BAIFlex gap="xxs">
                      <BAIPopconfirm
                        title={t('credential.Restore')}
                        description={t('credential.RestoreConfirm')}
                        okText={t('button.Confirm')}
                        cancelText={t('button.Cancel')}
                        placement="start"
                        onConfirm={() =>
                          handleActivateKeypair(record.accessKey ?? '')
                        }
                      >
                        <IconButton
                          icon={<UndoIcon size="1em" />}
                          label={t('credential.Restore')}
                          tooltip={t('credential.Restore')}
                          variant="ghost"
                          size="sm"
                        />
                      </BAIPopconfirm>
                      <IconButton
                        icon={<Trash2Icon size="1em" />}
                        label={t('credential.DeleteKeypair')}
                        tooltip={t('credential.DeleteKeypair')}
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                          setDeletingKeypairAccessKey(record.accessKey ?? null)
                        }
                      />
                    </BAIFlex>
                  );
                },
              },
              {
                key: 'resourcePolicy',
                title: t('credential.ResourcePolicy'),
                dataIndex: 'resourcePolicy',
                sorter: true,
              },
              {
                key: 'createdAt',
                title: t('credential.CreatedAt'),
                dataIndex: 'createdAt',
                sorter: true,
                render: (value: string) =>
                  value ? dayjs(value).format('lll') : '-',
              },
              {
                key: 'lastUsed',
                title: t('credential.LastUsed'),
                dataIndex: 'lastUsed',
                sorter: true,
                render: (value: string) =>
                  value ? dayjs(value).format('lll') : '-',
              },
              {
                key: 'modifiedAt',
                title: t('credential.ModifiedAt'),
                dataIndex: 'modifiedAt',
                defaultHidden: true,
                render: (value: string) =>
                  value ? dayjs(value).format('lll') : '-',
              },
            ])}
            locale={{
              emptyText: (
                <EmptyState
                  title={
                    deferredActiveFilter === 'active'
                      ? t('credential.NoActiveKeypairs')
                      : t('credential.NoInactiveKeypairs')
                  }
                  isCompact
                />
              ),
            }}
            pagination={{
              pageSize: tablePaginationOption.pageSize,
              current: tablePaginationOption.current,
              total: data.myKeypairs?.count ?? 0,
              onChange: (current, pageSize) => {
                setTablePaginationOption({ current, pageSize });
                onReload(
                  {
                    ...queryRef.variables,
                    limit: pageSize,
                    offset: current > 1 ? (current - 1) * pageSize : 0,
                  },
                  { fetchPolicy: 'store-and-network' },
                );
              },
            }}
          />
        </BAIFlex>
      </BAIModal>
      <BAIModal
        open={credentialResult !== null}
        title={t('credential.KeypairCredentialInfo')}
        keyboard={false}
        onCancel={() => {
          setCredentialResult(null);
          setActiveFilter('active');
          onReload(
            {
              ...queryRef.variables,
              filter: { isActive: true, ...graphqlFilter },
            },
            { fetchPolicy: 'network-only' },
          );
        }}
        width={640}
        okText={t('credential.DownloadCSV')}
        okButtonProps={{ icon: <DownloadIcon size="1em" /> }}
        onOk={() => {
          if (credentialResult) {
            downloadCredentialCSV(credentialResult);
          }
        }}
        footer={(_originNode, { OkBtn }) => (
          <BAIFlex justify="end">
            <OkBtn />
          </BAIFlex>
        )}
      >
        <BAIFlex direction="column" gap="sm">
          <Banner
            role="alert"
            status="warning"
            icon={
              <TriangleAlertIcon
                style={{
                  width: token('--font-size-lg'),
                  height: token('--font-size-lg'),
                }}
              />
            }
            title={t('credential.CannotViewAgainWarning')}
            style={{ width: '100%' }}
          />
          <BAIFlex direction="column" gap="xs">
            <BAIText type="secondary">{t('credential.AccessKey')}</BAIText>
            <BAIText copyable code ellipsis={{ tooltip: true }}>
              {credentialResult?.accessKey}
            </BAIText>
          </BAIFlex>
          <BAIFlex direction="column" gap="xs">
            <BAIText type="secondary">{t('credential.SecretKey')}</BAIText>
            <BAIText
              copyable
              code
              ellipsis={{ tooltip: true }}
              className="ph-no-capture"
            >
              {credentialResult?.secretKey}
            </BAIText>
          </BAIFlex>
          <BAIFlex
            direction="column"
            gap="xs"
            style={{ overflow: 'hidden', width: '100%' }}
          >
            <BAIText type="secondary">{t('credential.SSHPublicKey')}</BAIText>
            <BAIText copyable code ellipsis={{ tooltip: true }}>
              {credentialResult?.sshPublicKey}
            </BAIText>
          </BAIFlex>
        </BAIFlex>
      </BAIModal>
      <BAIDeleteConfirmModal
        open={!!deletingKeypairAccessKey}
        title={t('credential.DeleteKeypair')}
        target={t('general.Keypair')}
        items={
          deletingKeypairAccessKey
            ? [
                {
                  key: deletingKeypairAccessKey,
                  label: deletingKeypairAccessKey,
                },
              ]
            : []
        }
        confirmText={t('credential.PermanentlyDelete')}
        requireConfirmInput
        inputProps={{
          placeholder: t('credential.PermanentlyDelete'),
        }}
        cancelText={t('button.Cancel')}
        onOk={() => {
          if (deletingKeypairAccessKey) {
            handleDeleteKeypair(deletingKeypairAccessKey);
          }
          setDeletingKeypairAccessKey(null);
        }}
        onCancel={() => {
          setDeletingKeypairAccessKey(null);
        }}
      />
    </>
  );
};

export default MyKeypairManagementModal;
