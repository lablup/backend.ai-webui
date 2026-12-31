/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AutoScalingRuleEditorModalPresetsQuery } from '../../../__generated__/AutoScalingRuleEditorModalPresetsQuery.graphql';
import { DeploymentAutoScalingCardDeleteMutation } from '../../../__generated__/DeploymentAutoScalingCardDeleteMutation.graphql';
import {
  AutoScalingRuleFilter,
  AutoScalingRuleOrderBy,
  DeploymentAutoScalingCardListQuery,
} from '../../../__generated__/DeploymentAutoScalingCardListQuery.graphql';
import { DeploymentAutoScalingCardPresetsQuery } from '../../../__generated__/DeploymentAutoScalingCardPresetsQuery.graphql';
import { DeploymentAutoScalingCard_deployment$key } from '../../../__generated__/DeploymentAutoScalingCard_deployment.graphql';
import { App } from '../../../app-shim';
import { convertToOrderBy } from '../../../helper';
import { CATALOG_FETCH_LIMIT } from '../../../helper/const-vars';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import AutoScalingRuleEditorModal, {
  AutoScalingRuleEditorPresetsQuery,
} from './AutoScalingRuleEditorModal';
import AutoScalingRuleListNodes from './AutoScalingRuleListNodes';
import { Heading } from '@lablup/ui-common/Heading';
import {
  BAISkeleton,
  BAIButton,
  BAICard,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIQuestionIconWithTooltip,
  filterOutNullAndUndefined,
  isDeploymentInStoppedCategory,
  useFetchKey,
  useMutationWithPromise,
  useErrorMessageResolver,
  useRefreshedLazyLoadQuery,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { PlusIcon } from 'lucide-react';
import {
  parseAsInteger,
  parseAsJson,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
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
  useQueryLoader,
} from 'react-relay';

interface DeploymentAutoScalingCardProps {
  deploymentFrgmt: DeploymentAutoScalingCard_deployment$key | null | undefined;
  /** Changes when the page's refresh button is pressed; the rules are read again. */
  refreshKey?: string;
}

/**
 * DeploymentAutoScalingCard — top-level Auto-Scaling card on the Deployment
 * detail page. Owns the section title plus the auto-scaling rules data fetch
 * (lazy `deployment(id:).autoScalingRules`), the Prometheus preset lookup,
 * filter / sort / pagination, the create-edit flow, and deletion. The table
 * itself is rendered by the presentational `AutoScalingRuleListNodes`.
 *
 * Both the refresh button (`BAIFetchKeyButton`) and the primary "Add rules"
 * button live in the toolbar next to the property filter so the table controls
 * stay grouped together (per Jongeun's feedback).
 */
const DeploymentAutoScalingCard: React.FC<DeploymentAutoScalingCardProps> = ({
  deploymentFrgmt,
  refreshKey,
}) => {
  const { t } = useTranslation();
  const [currentUser] = useCurrentUserInfo();

  const deployment = useFragment(
    graphql`
      fragment DeploymentAutoScalingCard_deployment on ModelDeployment {
        id
        entityId
        metadata {
          status
        }
        creator {
          basicInfo {
            email
          }
        }
      }
    `,
    deploymentFrgmt,
  );

  if (!deployment?.id) {
    return null;
  }

  const status = deployment.metadata?.status;
  const isEndpointDestroying = isDeploymentInStoppedCategory(status);
  const creatorEmail = deployment.creator?.basicInfo?.email ?? null;
  const isOwnedByCurrentUser =
    !creatorEmail || creatorEmail === currentUser.email;

  return (
    <BAICard
      title={
        <BAIFlex gap="xs" align="center">
          <Heading level={5}>{t('deployment.tab.AutoScaling')}</Heading>
          <BAIQuestionIconWithTooltip
            title={t('deployment.tab.description.AutoScaling')}
          />
        </BAIFlex>
      }
      styles={{ body: { paddingTop: 0 } }}
    >
      <Suspense fallback={<BAISkeleton />}>
        <DeploymentAutoScalingCardContent
          deploymentId={deployment.id}
          deploymentEntityId={deployment.entityId}
          isEndpointDestroying={isEndpointDestroying}
          isOwnedByCurrentUser={isOwnedByCurrentUser}
          refreshKey={refreshKey}
        />
      </Suspense>
    </BAICard>
  );
};

// ---------------------------------------------------------------------------
// Inner content component — owns the lazy auto-scaling rules / presets queries
// so the BAICard header above stays visible while the list suspends.
// ---------------------------------------------------------------------------

interface DeploymentAutoScalingCardContentProps {
  deploymentId: string; // Relay global ID (e.g., toGlobalId('ModelDeployment', uuid))
  deploymentEntityId: string;
  isEndpointDestroying: boolean;
  isOwnedByCurrentUser: boolean;
  refreshKey?: string;
}

const DeploymentAutoScalingCardContent: React.FC<
  DeploymentAutoScalingCardContentProps
> = ({
  deploymentId,
  deploymentEntityId,
  isEndpointDestroying,
  isOwnedByCurrentUser,
  refreshKey,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();

  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [isOpenEditorModal, setIsOpenEditorModal] = useState(false);
  const [
    editorPresetsQueryRef,
    loadEditorPresetsQuery,
    disposeEditorPresetsQuery,
  ] = useQueryLoader<AutoScalingRuleEditorModalPresetsQuery>(
    AutoScalingRuleEditorPresetsQuery,
  );
  const openEditorModal = async (ruleId: string | null) => {
    loadEditorPresetsQuery(
      { limit: CATALOG_FETCH_LIMIT },
      { fetchPolicy: 'network-only' },
    );
    setEditingRuleId(ruleId);
    setIsOpenEditorModal(true);
  };
  const [deletingRule, setDeletingRule] = useState<{
    id: string;
    fieldId: string;
    metricName: string;
  } | null>(null);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.AutoScalingRuleList',
  );

  // `as*` keys: the page's tab snapshot (ADR 0021) restores them when the user
  // comes back to this tab. The query falls back to the default order; the
  // table shows only a chosen one, so its sort cycle can leave it.
  const [queryParams, setQueryParams] = useQueryStates(
    {
      current: parseAsInteger.withDefault(1),
      pageSize: parseAsInteger.withDefault(10),
      order: parseAsStringLiteral(['createdAt', '-createdAt'] as const),
      filter: parseAsJson<AutoScalingRuleFilter>((value) =>
        typeof value === 'object' && value !== null && !Array.isArray(value)
          ? (value as AutoScalingRuleFilter)
          : null,
      ),
    },
    {
      history: 'replace',
      urlKeys: {
        current: 'asCurrent',
        pageSize: 'asPageSize',
        order: 'asOrder',
        filter: 'asFilter',
      },
    },
  );
  const { current, pageSize } = queryParams;

  const queryVariables = {
    deploymentId,
    offset: current > 1 ? (current - 1) * pageSize : 0,
    limit: pageSize,
    orderBy: convertToOrderBy<AutoScalingRuleOrderBy>(
      queryParams.order ?? '-createdAt',
    ),
    filter: queryParams.filter ?? null,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const data = useLazyLoadQuery<DeploymentAutoScalingCardListQuery>(
    graphql`
      query DeploymentAutoScalingCardListQuery(
        $deploymentId: ID!
        $offset: Int
        $limit: Int
        $orderBy: [AutoScalingRuleOrderBy!]
        $filter: AutoScalingRuleFilter
      ) {
        deployment(id: $deploymentId) {
          autoScalingRules(
            offset: $offset
            limit: $limit
            orderBy: $orderBy
            filter: $filter
          ) {
            count
            edges {
              node {
                id
                fieldId
                metricName
                ...AutoScalingRuleListNodesFragment
                ...AutoScalingRuleEditorModalFragment
              }
            }
          }
        }
      }
    `,
    deferredQueryVariables,
    {
      fetchPolicy: 'store-and-network',
      fetchKey: refreshKey ? `${fetchKey}:${refreshKey}` : fetchKey,
    },
  );

  const { prometheusQueryPresets } =
    useRefreshedLazyLoadQuery<DeploymentAutoScalingCardPresetsQuery>(
      graphql`
        query DeploymentAutoScalingCardPresetsQuery($limit: Int!) {
          prometheusQueryPresets(limit: $limit) {
            edges {
              node {
                id
                entityId
                name
              }
            }
          }
        }
      `,
      { limit: CATALOG_FETCH_LIMIT },
    );

  const presetMap = (() => {
    const map = new Map<string, string>();
    if (prometheusQueryPresets?.edges) {
      for (const edge of prometheusQueryPresets.edges) {
        if (edge?.node) {
          map.set(edge.node.entityId, edge.node.name);
        }
      }
    }
    return map;
  })();

  const autoScalingRuleNodes = filterOutNullAndUndefined(
    _.map(data?.deployment?.autoScalingRules?.edges, 'node'),
  );

  const totalCount = data?.deployment?.autoScalingRules?.count ?? 0;

  // The reason IS the flag (FR-3679): `undefined` enables, a string disables
  // and names why, so "disabled with no reason" cannot be expressed.
  const addRuleDisabledReason = isEndpointDestroying
    ? t('deployment.DeploymentStopped')
    : !isOwnedByCurrentUser
      ? t('deployment.OnlyOwnerCanManage')
      : undefined;

  const commitDeleteMutation =
    useMutationWithPromise<DeploymentAutoScalingCardDeleteMutation>(graphql`
      mutation DeploymentAutoScalingCardDeleteMutation($id: UUID!) {
        purgeAutoScalingRule(id: $id) {
          purgedId
          fieldId
        }
      }
    `);

  const handleRefetch = () => {
    startRefetchTransition(() => {
      updateFetchKey();
    });
  };

  const handleDeleteRule = (ruleId: string, metricName: string) => {
    const rule = _.find(autoScalingRuleNodes, (node) => node.id === ruleId);
    if (!rule) return;
    setDeletingRule({ id: ruleId, fieldId: rule.fieldId, metricName });
  };

  return (
    <>
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex align="center" justify="between" wrap="wrap" gap="xs">
          <BAIGraphQLPropertyFilter<AutoScalingRuleFilter>
            style={{ flexShrink: 1 }}
            filterProperties={[
              {
                key: 'createdAt',
                propertyLabel: t('autoScalingRule.CreatedAt'),
                type: 'datetime',
                operators: ['after', 'before'],
                defaultOperator: 'after',
              },
              {
                key: 'lastTriggeredAt',
                propertyLabel: t('autoScalingRule.LastTriggered'),
                type: 'datetime',
                operators: ['after', 'before'],
                defaultOperator: 'after',
              },
            ]}
            value={queryParams.filter ?? undefined}
            onChange={(filter) => {
              startRefetchTransition(() => {
                setQueryParams({
                  filter: filter && !_.isEmpty(filter) ? filter : null,
                  current: 1,
                });
              });
            }}
          />
          <BAIFlex align="center" gap="xs">
            <BAIFetchKeyButton
              loading={isPendingRefetch}
              value=""
              onChange={() => {
                startRefetchTransition(() => updateFetchKey());
              }}
            />
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              disabled={!!addRuleDisabledReason}
              title={addRuleDisabledReason}
              action={() => openEditorModal(null)}
            >
              {t('modelService.AddRules')}
            </BAIButton>
          </BAIFlex>
        </BAIFlex>
        <AutoScalingRuleListNodes
          autoScalingRulesFrgmt={autoScalingRuleNodes}
          presetMap={presetMap}
          order={queryParams.order ?? undefined}
          loading={
            isPendingRefetch || deferredQueryVariables !== queryVariables
          }
          tableSettings={{
            columnOverrides: columnOverrides,
            onColumnOverridesChange: setColumnOverrides,
          }}
          onChangeOrder={(order) => {
            startRefetchTransition(() => {
              setQueryParams({
                order: order ? (order as 'createdAt' | '-createdAt') : null,
                current: 1,
              });
            });
          }}
          pagination={{
            pageSize,
            current,
            total: totalCount,
            onChange: (nextCurrent, nextPageSize) => {
              setQueryParams({ current: nextCurrent, pageSize: nextPageSize });
            },
          }}
          isEndpointDestroying={isEndpointDestroying}
          isOwnedByCurrentUser={isOwnedByCurrentUser}
          onEditRule={openEditorModal}
          onDeleteRule={handleDeleteRule}
        />
      </BAIFlex>
      {editorPresetsQueryRef != null && (
        <AutoScalingRuleEditorModal
          queryRef={editorPresetsQueryRef}
          open={isOpenEditorModal}
          modelDeploymentId={deploymentEntityId}
          autoScalingRuleFrgmt={
            editingRuleId
              ? (autoScalingRuleNodes.find((r) => r.id === editingRuleId) ??
                null)
              : null
          }
          onRequestClose={(success) => {
            if (success && !editingRuleId) {
              handleRefetch();
            }
            setIsOpenEditorModal(false);
            setEditingRuleId(null);
            disposeEditorPresetsQuery();
          }}
        />
      )}
      <BAIDeleteConfirmModal
        open={!!deletingRule}
        title={t('autoScalingRule.DeleteAutoScalingRule')}
        description={t('autoScalingRule.DeleteConfirmation')}
        items={
          deletingRule
            ? [{ key: deletingRule.id, label: deletingRule.metricName }]
            : []
        }
        reversible
        onOk={() => {
          if (!deletingRule) return;
          return commitDeleteMutation({ id: deletingRule.fieldId })
            .then(() => {
              setDeletingRule(null);
              handleRefetch();
              message.success({
                key: 'autoscaling-rule-deleted',
                content: t('autoScalingRule.SuccessfullyDeleted'),
              });
            })
            .catch((error) => {
              const errors = Array.isArray(error) ? error : [error];
              for (const err of errors) {
                message.error(getErrorMessage(err, t('dialog.ErrorOccurred')));
              }
            });
        }}
        onCancel={() => setDeletingRule(null)}
      />
    </>
  );
};

export default DeploymentAutoScalingCard;
