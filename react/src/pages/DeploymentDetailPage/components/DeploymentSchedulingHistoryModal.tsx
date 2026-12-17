import {
  DeploymentSchedulingHistoryModalQuery,
  ScopedTransitionHistoryFilter,
} from '../../../__generated__/DeploymentSchedulingHistoryModalQuery.graphql';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import {
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIModal,
  BAIModalProps,
  BAISchedulingHistoryNodes,
  useFetchKey,
} from 'backend.ai-ui';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  PreloadedQuery,
  usePreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

// Exported so the opener can `loadQuery` it in the click event (render-as-you-
// fetch). Operation name must match the generated artifact; the const name only
// differs to avoid clashing with the imported generated type.
export const DeploymentSchedulingHistoryQuery = graphql`
  query DeploymentSchedulingHistoryModalQuery(
    $deploymentId: UUID!
    $filter: ScopedTransitionHistoryFilter
    $limit: Int
    $offset: Int
  ) {
    scopedTransitionHistories(
      target: { type: "deployment", id: $deploymentId }
      filter: $filter
      limit: $limit
      offset: $offset
    ) {
      totalCount
      items {
        ...BAISchedulingHistoryNodesFragment
      }
    }
  }
`;

interface DeploymentSchedulingHistoryModalProps extends Omit<
  BAIModalProps,
  'children' | 'title'
> {
  /** Preloaded query reference produced by the opener via `useQueryLoader`. */
  queryRef: PreloadedQuery<DeploymentSchedulingHistoryModalQuery>;
  /**
   * Re-run the query when filter / refresh changes. Same signature as
   * `useQueryLoader`'s `loadQuery`, so the opener can pass it directly.
   */
  onReload: (
    variables: DeploymentSchedulingHistoryModalQuery['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const DeploymentSchedulingHistoryModal = ({
  open,
  queryRef,
  onReload,
  onCancel,
  ...modalProps
}: DeploymentSchedulingHistoryModalProps) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const [filter, setFilter] = useState<ScopedTransitionHistoryFilter>();
  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.DeploymentSchedulingHistory',
  );
  const { tablePaginationOption, setTablePaginationOption } =
    useBAIPaginationOptionState({ current: 1, pageSize: 10 });

  // Re-fetches happen from event handlers (filter / refresh), never from
  // render or an effect. We carry the existing variables forward via
  // `...queryRef.variables` (the target id already lives there) and override
  // only what changed, so no separate variable builder is needed.

  // Keep the previous result visible while the next one loads so re-fetches show
  // the old data with an inline loading indicator instead of flashing the
  // Suspense fallback. `deferredQueryRef !== queryRef` is the "additional
  // loading in progress" signal.
  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetchingInTransition = deferredQueryRef !== queryRef;

  const data = usePreloadedQuery<DeploymentSchedulingHistoryModalQuery>(
    DeploymentSchedulingHistoryQuery,
    deferredQueryRef,
  );

  return (
    <BAIModal
      title={t('deployment.DeploymentSchedulingHistory')}
      open={open}
      variant="fullscreen"
      footer={null}
      onCancel={onCancel}
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex justify="between" wrap="wrap" gap="sm">
          <BAIGraphQLPropertyFilter<ScopedTransitionHistoryFilter>
            value={filter}
            onChange={(next) => {
              setFilter(next);
              setTablePaginationOption({ current: 1 });
              onReload(
                { ...queryRef.variables, filter: next, offset: 0 },
                { fetchPolicy: 'network-only' },
              );
            }}
            filterProperties={[
              {
                key: 'category',
                propertyLabel: t('deployment.Category'),
                type: 'enum',
                strictSelection: true,
                options: [
                  { label: 'DESIRED_STATE', value: 'DESIRED_STATE' },
                  { label: 'STATE', value: 'STATE' },
                  { label: 'OBSERVED_STATE', value: 'OBSERVED_STATE' },
                ],
              },
              {
                key: 'result',
                propertyLabel: t('deployment.Result'),
                type: 'enum',
                strictSelection: true,
                options: [
                  { label: 'SUCCESS', value: 'SUCCESS' },
                  { label: 'FAILURE', value: 'FAILURE' },
                ],
              },
              {
                key: 'fromState',
                propertyLabel: t('deployment.FromStatus'),
                type: 'string',
                fixedOperator: 'equals',
              },
              {
                key: 'toState',
                propertyLabel: t('deployment.ToStatus'),
                type: 'string',
                fixedOperator: 'equals',
              },
              {
                key: 'actorType',
                propertyLabel: t('deployment.Actor'),
                type: 'enum',
                strictSelection: true,
                options: [
                  { label: 'USER', value: 'USER' },
                  { label: 'WORKER', value: 'WORKER' },
                ],
              },
              {
                key: 'createdAt',
                propertyLabel: t('deployment.CreatedAt'),
                type: 'datetime',
                defaultOperator: 'after',
              },
            ]}
          />
          <BAIFlex>
            <BAIFetchKeyButton
              value={fetchKey}
              onChange={(key) => {
                updateFetchKey(key);
                onReload(queryRef.variables, { fetchPolicy: 'network-only' });
              }}
              loading={isRefetchingInTransition}
              autoUpdateDelay={null}
            />
          </BAIFlex>
        </BAIFlex>
        <BAISchedulingHistoryNodes
          resizable
          loading={isRefetchingInTransition}
          tableSettings={{
            columnOverrides,
            onColumnOverridesChange: setColumnOverrides,
          }}
          pagination={{
            pageSize: tablePaginationOption.pageSize,
            current: tablePaginationOption.current,
            total: data.scopedTransitionHistories.totalCount,
            onChange: (current, pageSize) => {
              setTablePaginationOption({ current, pageSize });
              onReload(
                {
                  ...queryRef.variables,
                  limit: pageSize,
                  offset: current > 1 ? (current - 1) * pageSize : 0,
                },
                { fetchPolicy: 'network-only' },
              );
            },
          }}
          schedulingHistoryFrgmt={data.scopedTransitionHistories.items}
        />
      </BAIFlex>
    </BAIModal>
  );
};

export default DeploymentSchedulingHistoryModal;
