/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentAccessTokensCardCreateMutation } from '../../../__generated__/DeploymentAccessTokensCardCreateMutation.graphql';
import { DeploymentAccessTokensCardDeleteMutation } from '../../../__generated__/DeploymentAccessTokensCardDeleteMutation.graphql';
import {
  AccessTokenFilter,
  AccessTokenOrderBy,
  DeploymentAccessTokensCardListQuery,
} from '../../../__generated__/DeploymentAccessTokensCardListQuery.graphql';
import { DeploymentAccessTokensCard_deployment$key } from '../../../__generated__/DeploymentAccessTokensCard_deployment.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form } from '../../../form-engine';
import { convertToOrderBy } from '../../../helper';
import { Badge } from '@lablup/ui-common/Badge';
import type { ISODateTimeString } from '@lablup/ui-common/DateTimeInput';
import { Heading } from '@lablup/ui-common/Heading';
import { Text } from '@lablup/ui-common/Text';
import {
  BAISkeleton,
  BAIButton,
  BAICard,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIModal,
  type BAIModalProps,
  BAINameActionCell,
  type BAINameActionCellAction,
  disabledReason,
  BAIQuestionIconWithTooltip,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  filterOutNullAndUndefined,
  useBAILogger,
  useControllableValue,
  useFetchKey,
  useMutationWithPromise,
  BAIDateTimeInput,
  BAISelect,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Trash2, PlusIcon } from 'lucide-react';
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs';
import React, {
  Suspense,
  useDeferredValue,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

interface DeploymentAccessTokensCardProps {
  deploymentFrgmt: DeploymentAccessTokensCard_deployment$key;
  deploymentId: string;
  isOwnedByCurrentUser?: boolean;
  isDeploymentDestroying?: boolean;
  // Optional controlled open state for the create-access-token modal.
  // When omitted, the tab manages its own state via the header "+" button.
  // The deployment detail page passes these so the private-deployment
  // alert can open the same modal without rebuilding the create flow.
  isCreateModalOpen?: boolean;
  onCreateModalOpenChange?: (open: boolean) => void;
  // Called after a token is created or deleted.
  onTokensChange?: () => void;
  /** Changes when the page's refresh button is pressed; the tokens are read again. */
  refreshKey?: string;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

const DeploymentAccessTokensCard: React.FC<DeploymentAccessTokensCardProps> = ({
  deploymentFrgmt,
  deploymentId,
  isOwnedByCurrentUser = true,
  isDeploymentDestroying = false,
  onTokensChange,
  refreshKey,
  cardRef,
  ...controlledModalProps
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { logger } = useBAILogger();
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();

  const [isCreateModalOpen, setIsCreateModalOpen] =
    useControllableValue<boolean>(controlledModalProps, {
      defaultValue: false,
      valuePropName: 'isCreateModalOpen',
      trigger: 'onCreateModalOpenChange',
    });
  const [isCreatingToken, setIsCreatingToken] = useState(false);
  // After successful creation, show the plaintext token once in a modal.
  const [createdToken, setCreatedToken] = useState<{
    token: string;
    expiresAt: string | null;
  } | null>(null);

  // Deferred keys keep the header interactive while the list suspends. A fetch
  // key is the time of its refresh, so the newest one is when the list was read.
  const [mountedAt] = useState(currentTime);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const deferredRefreshKey = useDeferredValue(refreshKey);
  const hasRefreshKey =
    !!deferredRefreshKey && deferredRefreshKey !== INITIAL_FETCH_KEY;
  const listFetchKey = hasRefreshKey
    ? `${deferredFetchKey}:${deferredRefreshKey}`
    : deferredFetchKey;
  const listReadAt = _.max([
    mountedAt,
    deferredFetchKey === INITIAL_FETCH_KEY ? undefined : deferredFetchKey,
    hasRefreshKey ? deferredRefreshKey : undefined,
  ]) as string;

  const deployment = useFragment(
    graphql`
      fragment DeploymentAccessTokensCard_deployment on ModelDeployment {
        id
        entityId
        networkAccess {
          endpointUrl
        }
      }
    `,
    deploymentFrgmt,
  );

  const commitCreateMutation =
    useMutationWithPromise<DeploymentAccessTokensCardCreateMutation>(graphql`
      mutation DeploymentAccessTokensCardCreateMutation(
        $input: CreateAccessTokenInput!
      ) {
        createAccessToken(input: $input) {
          accessToken {
            id
            token
            createdAt
            expiresAt
          }
        }
      }
    `);

  const handleRefetch = () => {
    startRefetchTransition(() => {
      updateFetchKey();
    });
  };

  const hasEndpointUrl = !!deployment.networkAccess?.endpointUrl;
  // The reason rides inside the disabled flag (`BAINameActionCellAction`'s
  // union), so "disabled with no reason" — the FR-3679 defect — cannot be
  // expressed. Ordered most- to least-specific.
  const mutationDisabled: BAINameActionCellAction['disabled'] =
    isDeploymentDestroying
      ? { reason: t('deployment.DeploymentStopped') }
      : !isOwnedByCurrentUser
        ? { reason: t('deployment.accessToken.OnlyOwnerCanManage') }
        : false;
  // Creating is additionally blocked until the manager issues a network
  // endpoint — a token would have nothing to authenticate against.
  const createDisabled: BAINameActionCellAction['disabled'] = mutationDisabled
    ? mutationDisabled
    : !hasEndpointUrl
      ? { reason: t('deployment.accessToken.EndpointNotIssuedYet') }
      : false;

  return (
    <>
      <BAICard
        ref={cardRef}
        title={
          <BAIFlex gap="xs" align="center">
            <Heading level={5}>{t('deployment.tab.AccessTokens')}</Heading>
            <BAIQuestionIconWithTooltip
              title={t('deployment.tab.description.AccessTokens')}
            />
          </BAIFlex>
        }
        extra={
          <BAIFlex gap="xs" align="center">
            <BAIFetchKeyButton
              loading={isPendingRefetch}
              value=""
              onChange={handleRefetch}
            />
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              disabled={!!createDisabled}
              title={disabledReason(createDisabled)}
              onClick={() => setIsCreateModalOpen(true)}
            >
              {t('deployment.accessToken.Create')}
            </BAIButton>
          </BAIFlex>
        }
        styles={{ body: { paddingTop: 0 } }}
      >
        <Suspense fallback={<BAISkeleton />}>
          <DeploymentAccessTokensTable
            deploymentId={deploymentId}
            fetchKey={listFetchKey}
            readAt={listReadAt}
            isPendingRefetch={isPendingRefetch}
            deleteDisabled={mutationDisabled}
            onAfterDelete={() => {
              handleRefetch();
              onTokensChange?.();
            }}
          />
        </Suspense>
      </BAICard>

      <BAIUnmountAfterClose>
        <CreateAccessTokenModal
          open={isCreateModalOpen}
          confirmLoading={isCreatingToken}
          onRequestClose={(result) => {
            if (!result) {
              setIsCreateModalOpen(false);
              return;
            }
            // The modal stays open until the token arrives: leaving the tab
            // meanwhile would drop the dialog that shows the new token.
            setIsCreatingToken(true);
            commitCreateMutation({
              input: {
                modelDeploymentId: deployment.entityId,
                // Schema requires DateTime! (non-null); map "no expiration" to a far-future date.
                expiresAt:
                  result.expiresAt ?? new Date('2099-12-31').toISOString(),
              },
            })
              .then((response) => {
                const created = response.createAccessToken?.accessToken;
                setIsCreateModalOpen(false);
                if (created) {
                  setCreatedToken({
                    token: created.token,
                    expiresAt: created.expiresAt ?? null,
                  });
                }
                message.success({
                  key: 'access-token-created',
                  content: t('deployment.accessToken.Created'),
                });
                handleRefetch();
                onTokensChange?.();
              })
              .catch((error) => {
                const errors = Array.isArray(error) ? error : [error];
                for (const err of errors) {
                  message.error(
                    getErrorMessage(err, t('dialog.ErrorOccurred')),
                  );
                }
                logger.error(error);
              })
              .finally(() => setIsCreatingToken(false));
          }}
        />
      </BAIUnmountAfterClose>

      <BAIUnmountAfterClose>
        <BAIModal
          open={createdToken !== null}
          title={t('deployment.accessToken.Token')}
          onCancel={() => setCreatedToken(null)}
          footer={null}
          width={520}
        >
          <BAIFlex direction="column" align="stretch" gap="sm">
            <Text>{t('deployment.accessToken.Created')}</Text>
            {/* `ellipsis` stays a bare boolean on purpose — a truncate tooltip
                would put the secret behind a hover. Copy is the way. FR-3698. */}
            {createdToken ? (
              <BAIText
                copyable={{ text: createdToken.token }}
                ellipsis
                code
                className="ph-no-capture"
              >
                {createdToken.token}
              </BAIText>
            ) : null}
            {createdToken?.expiresAt ? (
              <Text color="secondary">
                {`${t('deployment.accessToken.Expiration')}: ${dayjs(
                  createdToken.expiresAt,
                ).format('ll LT')}`}
              </Text>
            ) : (
              <Text color="secondary">
                {t('deployment.accessToken.NoExpiration')}
              </Text>
            )}
          </BAIFlex>
        </BAIModal>
      </BAIUnmountAfterClose>
    </>
  );
};

// ---------------------------------------------------------------------------
// Inner table component — owns the data fetch and per-row delete mutation so
// the BAICard header above can remain visible while the list suspends.
// ---------------------------------------------------------------------------

const availableAccessTokenSorterKeys = ['createdAt', 'expiresAt'] as const;
const availableAccessTokenSorterValues = [
  ...availableAccessTokenSorterKeys,
  ...availableAccessTokenSorterKeys.map((key) => `-${key}` as const),
] as const;
type AccessTokenOrderValue = (typeof availableAccessTokenSorterValues)[number];
const isEnableSorter = (key: string) =>
  _.includes(availableAccessTokenSorterKeys, key);
const DEFAULT_ACCESS_TOKEN_ORDER_BY: ReadonlyArray<AccessTokenOrderBy> = [
  { field: 'CREATED_AT', direction: 'DESC' },
];
const accessTokenStatusValues = ['all', 'valid', 'expired'] as const;
type AccessTokenStatus = (typeof accessTokenStatusValues)[number];
const currentTime = () => dayjs().toISOString();
const toAccessTokenFilter = (
  status: AccessTokenStatus,
  now: string,
): AccessTokenFilter | null =>
  status === 'expired'
    ? { expiresAt: { before: now } }
    : status === 'valid'
      ? // TODO(needs-backend): no filter matches a NULL expiresAt, so a token that never expires is left out (BAI-3568)
        { expiresAt: { after: now } }
      : null;

interface DeploymentAccessTokensTableProps {
  deploymentId: string;
  fetchKey: string;
  /** When the list was last read, the time "expired" is measured from. */
  readAt: string;
  isPendingRefetch: boolean;
  /** `{ reason }` disables deleting and says why; `false` enables it. */
  deleteDisabled?: BAINameActionCellAction['disabled'];
  onAfterDelete: () => void;
}

const DeploymentAccessTokensTable: React.FC<
  DeploymentAccessTokensTableProps
> = ({
  deploymentId,
  fetchKey,
  readAt,
  isPendingRefetch,
  deleteDisabled,
  onAfterDelete,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { logger } = useBAILogger();
  const [deletingToken, setDeletingToken] = useState<{
    id: string;
    fieldId: string;
    token: string;
  } | null>(null);

  // First load serves cached tokens immediately + refreshes in the background;
  // an explicit refresh / a just-created token bumps the (deferred) fetchKey so
  // those go network-only. Mirrors DeploymentRevisionHistoryTab / Replicas.
  const isInitialFetch = fetchKey === INITIAL_FETCH_KEY;

  // `at*` keys: the page's tab snapshot (ADR 0021) restores them when the user
  // comes back to this tab. The query falls back to the default order; the
  // table shows only a chosen one, so its sort cycle can reach ascending.
  const [{ current, pageSize, order, status }, setQueryParams] = useQueryStates(
    {
      current: parseAsInteger.withDefault(1),
      pageSize: parseAsInteger.withDefault(10),
      order: parseAsStringLiteral(availableAccessTokenSorterValues),
      status: parseAsStringLiteral(accessTokenStatusValues).withDefault('all'),
    },
    {
      history: 'replace',
      urlKeys: {
        current: 'atCurrent',
        pageSize: 'atPageSize',
        order: 'atOrder',
        status: 'atStatus',
      },
    },
  );
  // Another choice reads the list again, so it moves the time as a refresh does.
  const [choiceAt, setChoiceAt] = useState<string | null>(null);
  // By the minute, as the page's valid token count is measured.
  const expiryNow = dayjs(choiceAt && choiceAt > readAt ? choiceAt : readAt)
    .startOf('minute')
    .toISOString();
  const queryVariables = {
    deploymentId,
    filter: toAccessTokenFilter(status, expiryNow),
    limit: pageSize,
    offset: current > 1 ? (current - 1) * pageSize : 0,
    orderBy:
      convertToOrderBy<AccessTokenOrderBy>(order) ??
      DEFAULT_ACCESS_TOKEN_ORDER_BY,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { deployment: listData } =
    useLazyLoadQuery<DeploymentAccessTokensCardListQuery>(
      graphql`
        query DeploymentAccessTokensCardListQuery(
          $deploymentId: ID!
          $limit: Int!
          $offset: Int!
          $orderBy: [AccessTokenOrderBy!]
          $filter: AccessTokenFilter
        ) {
          deployment(id: $deploymentId) {
            accessTokens(
              filter: $filter
              orderBy: $orderBy
              limit: $limit
              offset: $offset
            ) {
              count
              edges {
                node {
                  id
                  fieldId
                  token
                  createdAt
                  expiresAt
                }
              }
            }
          }
        }
      `,
      deferredQueryVariables,
      {
        fetchKey,
        fetchPolicy: isInitialFetch ? 'store-and-network' : 'network-only',
      },
    );

  type AccessTokenNode = NonNullable<
    NonNullable<
      NonNullable<typeof listData>['accessTokens']
    >['edges'][number]['node']
  >;

  const accessTokens = filterOutNullAndUndefined(
    listData?.accessTokens?.edges?.map((edge) => edge?.node),
  );

  const [commitDelete, isDeletingToken] =
    useMutation<DeploymentAccessTokensCardDeleteMutation>(graphql`
      mutation DeploymentAccessTokensCardDeleteMutation($id: UUID!) {
        purgeAccessToken(id: $id) {
          purgedId
          fieldId
        }
      }
    `);

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex>
        <BAISegmentedControl
          aria-label={t('deployment.accessToken.ExpirationStatus')}
          value={status}
          onChange={(value) => {
            setChoiceAt(currentTime());
            setQueryParams({
              status: value as AccessTokenStatus,
              current: 1,
            });
          }}
        >
          <BAISegmentedControlItem value="all" label={t('general.All')} />
          <BAISegmentedControlItem
            value="valid"
            label={t('deployment.accessToken.Valid')}
          />
          <BAISegmentedControlItem
            value="expired"
            label={t('deployment.accessToken.Expired')}
          />
        </BAISegmentedControl>
      </BAIFlex>
      <BAITable<AccessTokenNode>
        scroll={{ x: 'max-content' }}
        locale={
          status === 'all'
            ? undefined
            : {
                emptyText:
                  status === 'expired'
                    ? t('deployment.accessToken.NoExpiredTokens')
                    : t('deployment.accessToken.NoValidTokens'),
              }
        }
        rowKey="id"
        loading={
          isPendingRefetch ||
          isDeletingToken ||
          deferredQueryVariables !== queryVariables
        }
        dataSource={accessTokens}
        pagination={{
          pageSize,
          current,
          total: listData?.accessTokens?.count ?? 0,
          onChange(nextCurrent, nextPageSize) {
            if (_.isNumber(nextCurrent) && _.isNumber(nextPageSize)) {
              setQueryParams({ current: nextCurrent, pageSize: nextPageSize });
            }
          },
        }}
        resizable
        order={order ?? undefined}
        onChangeOrder={(nextOrder) => {
          setQueryParams({
            order: (nextOrder as AccessTokenOrderValue) ?? null,
            current: 1,
          });
        }}
        columns={[
          {
            key: 'token',
            title: t('deployment.accessToken.Token'),
            dataIndex: 'token',
            render: (_text, row) => {
              if (!row) return '-';
              // `ellipsis` stays a bare boolean on purpose — a truncate tooltip
              // would put the secret behind a hover. Copy is the way. FR-3698.
              return (
                <BAINameActionCell
                  title={
                    <BAIText
                      copyable={{ text: row.token }}
                      ellipsis
                      className="ph-no-capture"
                      style={{ maxWidth: 200 }}
                    >
                      {row.token}
                    </BAIText>
                  }
                  showActions="always"
                  actions={[
                    {
                      key: 'delete',
                      title: t('deployment.accessToken.Delete'),
                      icon: <Trash2 size="1em" />,
                      type: 'danger',
                      disabled: deleteDisabled,
                      onClick: () =>
                        setDeletingToken({
                          id: row.id,
                          fieldId: row.fieldId,
                          token: row.token ?? '',
                        }),
                    },
                  ]}
                />
              );
            },
          },
          {
            key: 'createdAt',
            sorter: isEnableSorter('createdAt'),
            title: t('deployment.CreatedAt'),
            dataIndex: 'createdAt',
            render: (_text, row) =>
              row?.createdAt ? dayjs(row.createdAt).format('ll LT') : '-',
          },
          {
            key: 'expiresAt',
            sorter: isEnableSorter('expiresAt'),
            title: t('deployment.accessToken.Expiration'),
            dataIndex: 'expiresAt',
            render: (_text, row) =>
              row?.expiresAt ? (
                <BAIFlex gap="xs" align="center">
                  {dayjs(row.expiresAt).format('ll LT')}
                  {dayjs(row.expiresAt).isBefore(expiryNow) && (
                    <Badge
                      variant="neutral"
                      label={t('deployment.accessToken.Expired')}
                    />
                  )}
                </BAIFlex>
              ) : (
                t('deployment.accessToken.NoExpiration')
              ),
          },
        ]}
      />
      <BAIDeleteConfirmModal
        open={!!deletingToken}
        title={t('deployment.accessToken.Delete')}
        target={t('deployment.AccessToken')}
        description={t('deployment.accessToken.DeleteRevokesNow')}
        items={
          deletingToken
            ? [{ key: deletingToken.id, label: deletingToken.id }]
            : []
        }
        confirmText={t('data.folders.DeleteForeverConfirmText')}
        requireConfirmInput
        inputProps={{ placeholder: t('data.folders.DeleteForeverConfirmText') }}
        okButtonProps={{ loading: isDeletingToken }}
        onOk={() => {
          if (!deletingToken) return;
          commitDelete({
            variables: { id: deletingToken.fieldId },
            onCompleted: (_res, errors) => {
              if (errors && errors.length > 0) {
                logger.error(errors[0]);
                message.error(errors[0]?.message ?? t('dialog.ErrorOccurred'));
                return;
              }
              message.success(t('deployment.accessToken.Deleted'));
              setDeletingToken(null);
              onAfterDelete();
            },
            onError: (err) => {
              logger.error(err);
              message.error(getErrorMessage(err, t('dialog.ErrorOccurred')));
            },
          });
        }}
        onCancel={() => setDeletingToken(null)}
      />
    </BAIFlex>
  );
};

// ---------------------------------------------------------------------------
// Create Access Token modal — presets (7/30/90 days, custom, no expiration).
// ---------------------------------------------------------------------------

// PILOT-DECISION: antd Select carried number values (7 | 30 | 90) directly;
// Astryx Selector option values are strings, so the day presets become string
// literals and are converted with `Number()` at the submit boundary. The
// public `onRequestClose({ expiresAt })` contract is unchanged.
type ExpiryOption = '7' | '30' | '90' | 'custom' | 'none';

interface CreateAccessTokenFormValues {
  expiryOption: ExpiryOption;
  datetime: dayjs.Dayjs;
}

/**
 * Inline value adapter between the antd form (which stores `datetime` as a
 * dayjs instance — the submit boundary calls `.toISOString()`) and Astryx
 * `DateTimeInput`, which speaks ISO strings. Conversion happens here so the
 * form values keep their existing shape.
 *
 * PILOT-DECISION: antd DatePicker's explicit `format="YYYY-MM-DD HH:mm:ss"`
 * display format is dropped — DateTimeInput renders its own locale-aware
 * date + time fields; `hasSeconds` keeps second precision.
 */
const DayjsDateTimeInput: React.FC<{
  value?: dayjs.Dayjs;
  onChange?: (value: dayjs.Dayjs | undefined) => void;
  label: string;
}> = ({ value, onChange, label }) => {
  return (
    <BAIDateTimeInput
      aria-label={label}
      hasSeconds
      width="100%"
      value={
        value?.isValid()
          ? (value.format('YYYY-MM-DDTHH:mm:ss') as ISODateTimeString)
          : undefined
      }
      onChange={(iso) => onChange?.(iso ? dayjs(iso) : undefined)}
    />
  );
};

interface CreateAccessTokenModalProps extends Pick<
  BAIModalProps,
  'afterOpenChange' | 'afterClose'
> {
  open: boolean;
  confirmLoading?: boolean;
  onRequestClose: (result?: { expiresAt: string | null }) => void;
}

const CreateAccessTokenModal: React.FC<CreateAccessTokenModalProps> = ({
  open,
  confirmLoading,
  onRequestClose,
  afterOpenChange,
  afterClose,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<CreateAccessTokenFormValues>();

  // Form.useWatch re-renders this component when expiryOption changes,
  // replacing the Form.Item dependencies render-prop pattern which only
  // triggers re-validation (not re-render) when a dependency changes.
  const expiryOption = Form.useWatch<ExpiryOption>('expiryOption', form) ?? '7';

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        let expiresAt: string | null;
        if (values.expiryOption === 'none') {
          expiresAt = null;
        } else if (values.expiryOption === 'custom') {
          expiresAt = values.datetime.toISOString();
        } else {
          expiresAt = dayjs()
            .add(Number(values.expiryOption), 'day')
            .toISOString();
        }
        onRequestClose({ expiresAt });
      })
      .catch(() => {
        // validation failures surface inline; do nothing.
      });
  };

  const options: Array<{ value: ExpiryOption; label: string }> = [
    {
      value: '7',
      label: t('general.Days', { num: 7, defaultValue: '7 days' }),
    },
    {
      value: '30',
      label: t('general.Days', { num: 30, defaultValue: '30 days' }),
    },
    {
      value: '90',
      label: t('general.Days', { num: 90, defaultValue: '90 days' }),
    },
    {
      value: 'custom',
      label: t('deployment.accessToken.CustomExpiration'),
    },
    {
      value: 'none',
      label: t('deployment.accessToken.NoExpiration'),
    },
  ];

  return (
    <BAIModal
      open={open}
      centered
      width={420}
      title={t('deployment.accessToken.Create')}
      okText={t('deployment.accessToken.Create')}
      confirmLoading={confirmLoading}
      onOk={handleOk}
      onCancel={() => onRequestClose()}
      afterOpenChange={afterOpenChange}
      afterClose={afterClose}
    >
      <Form<CreateAccessTokenFormValues>
        form={form}
        layout="vertical"
        initialValues={{
          expiryOption: '7' as ExpiryOption,
          datetime: dayjs().add(7, 'day'),
        }}
        validateTrigger={['onChange', 'onBlur']}
      >
        <BAIFormItem
          name="expiryOption"
          label={t('deployment.accessToken.Expiration')}
          rules={[{ required: true }]}
        >
          <BAISelect
            showSearch={false}
            aria-label={t('deployment.accessToken.Expiration')}
            style={{ width: 200 }}
            options={options}
            onChange={(value) => {
              const days = Number(value);
              if (!Number.isNaN(days)) {
                form.setFieldValue('datetime', dayjs().add(days, 'day'));
              }
            }}
          />
        </BAIFormItem>
        {expiryOption === 'custom' && (
          <BAIFormItem
            name="datetime"
            label={t('deployment.accessToken.CustomExpiration')}
            rules={[
              {
                type: 'object' as const,
                required: true,
              },
              () => ({
                validator(_rule, value) {
                  if (value && dayjs(value).isAfter(dayjs())) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t('dialog.ErrorOccurred')));
                },
              }),
            ]}
          >
            <DayjsDateTimeInput
              label={t('deployment.accessToken.CustomExpiration')}
            />
          </BAIFormItem>
        )}
      </Form>
    </BAIModal>
  );
};

export default DeploymentAccessTokensCard;
