/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentAutoScalingCardDeleteMutation } from '../../../__generated__/DeploymentAutoScalingCardDeleteMutation.graphql';
import { DeploymentAutoScalingCardListQuery } from '../../../__generated__/DeploymentAutoScalingCardListQuery.graphql';
import { DeploymentAutoScalingCardPresetsQuery } from '../../../__generated__/DeploymentAutoScalingCardPresetsQuery.graphql';
import { DeploymentAutoScalingCard_deployment$key } from '../../../__generated__/DeploymentAutoScalingCard_deployment.graphql';
import { App } from '../../../app-shim';
import { isDeploymentTerminationRequested } from '../../../helper/deploymentStatusCategory';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { useBAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import AutoScalingRuleEditorModal from './AutoScalingRuleEditorModal';
import AutoScalingRuleListNodes from './AutoScalingRuleListNodes';
import { Heading } from '@lablup/ui-common/Heading';
import {
  BAISkeleton,
  BAIButton,
  BAICard,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAIUnmountAfterClose,
  filterOutNullAndUndefined,
  isDeploymentInStoppedCategory,
  useMutationWithPromise,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { PlusIcon } from 'lucide-react';
import React, {
  Suspense,
  useDeferredValue,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface DeploymentAutoScalingCardProps {
  deploymentFrgmt: DeploymentAutoScalingCard_deployment$key | null | undefined;
}

/**
 * DeploymentAutoScalingCard — top-level Auto-Scaling card on the Deployment
 * detail page. Owns the section title plus the auto-scaling rules data fetch
 * (lazy `deployment(id:).autoScalingRules`), the metric preset names,
 * pagination, the create-edit flow, and deletion. The rules come newest first
 * with no sort or filter. The table itself is rendered by the presentational
 * `AutoScalingRuleListNodes`.
 *
 * Both the refresh button (`BAIFetchKeyButton`) and the primary "Add rules"
 * button live in the toolbar above the table so the table controls stay
 * grouped together (per Jongeun's feedback).
 */
const DeploymentAutoScalingCard: React.FC<DeploymentAutoScalingCardProps> = ({
  deploymentFrgmt,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [currentUser] = useCurrentUserInfo();

  const deployment = useFragment(
    graphql`
      fragment DeploymentAutoScalingCard_deployment on Deployment {
        entityId
        state
        desiredState
        creator {
          email
        }
      }
    `,
    deploymentFrgmt,
  );

  if (!deployment?.entityId) {
    return null;
  }

  const isEndpointDestroying =
    isDeploymentInStoppedCategory(deployment.state) ||
    isDeploymentTerminationRequested(deployment);
  const creatorEmail = deployment.creator?.email ?? null;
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
          deploymentId={deployment.entityId}
          isEndpointDestroying={isEndpointDestroying}
          isOwnedByCurrentUser={isOwnedByCurrentUser}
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
  deploymentId: string; // deployment UUID
  isEndpointDestroying: boolean;
  isOwnedByCurrentUser: boolean;
}

const DeploymentAutoScalingCardContent: React.FC<
  DeploymentAutoScalingCardContentProps
> = ({ deploymentId, isEndpointDestroying, isOwnedByCurrentUser }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const [isPendingRefetch, startRefetchTransition] = useTransition();

  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [isOpenEditorModal, setIsOpenEditorModal] = useState(false);
  const [deletingRule, setDeletingRule] = useState<{
    id: string;
    fieldId: string;
    label: string;
  } | null>(null);

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.AutoScalingRuleList',
  );

  // Card-local state, not URL state: this card is one section among several on
  // the detail page, so its page is not page-level navigation.
  const {
    variables,
    tablePaginationOption,
    setTablePaginationOption,
    queryOptions,
    updateFetchKey,
  } = useBAIOffsetPageState({ pageSize: 10, orderFields: [] });
  const queryVariables = {
    deploymentId,
    limit: variables.limit,
    offset: variables.offset,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const data = useLazyLoadQuery<DeploymentAutoScalingCardListQuery>(
    graphql`
      query DeploymentAutoScalingCardListQuery(
        $deploymentId: UUID!
        $limit: Int
        $offset: Int
      ) {
        deployment(id: $deploymentId) {
          autoScalingRules(limit: $limit, offset: $offset) {
            totalCount
            items {
              id
              fieldId
              metricPresetId
              ...AutoScalingRuleListNodesFragment
              ...AutoScalingRuleEditorModalFragment
            }
          }
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  const autoScalingRuleNodes = filterOutNullAndUndefined(
    data.deployment?.autoScalingRules.items,
  );

  const totalCount = data.deployment?.autoScalingRules.totalCount ?? 0;

  // Only the presets the page's rules use are read. The limit is the number of distinct ids, since the page default is 10.
  const presetIds = _.uniq(_.map(autoScalingRuleNodes, 'metricPresetId'));
  const { publicMetricPresets } =
    useLazyLoadQuery<DeploymentAutoScalingCardPresetsQuery>(
      graphql`
        query DeploymentAutoScalingCardPresetsQuery(
          $ids: [UUID!]!
          $limit: Int!
          $skip: Boolean!
        ) {
          publicMetricPresets(
            filter: { entityId: { in: $ids } }
            limit: $limit
          ) @skip(if: $skip) {
            items {
              entityId
              name
            }
          }
        }
      `,
      {
        ids: presetIds,
        limit: presetIds.length,
        skip: presetIds.length === 0,
      },
    );
  const presetMap = new Map<string, string>(
    _.map(publicMetricPresets?.items, (preset) => [
      preset.entityId,
      preset.name,
    ]),
  );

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
        purgeDeploymentAutoScalingRule(id: $id) {
          id
        }
      }
    `);

  const handleRefetch = () => {
    startRefetchTransition(() => {
      updateFetchKey();
    });
  };

  const handleDeleteRule = (ruleId: string, label: string) => {
    const rule = _.find(autoScalingRuleNodes, (node) => node.id === ruleId);
    if (!rule) return;
    setDeletingRule({ id: ruleId, fieldId: rule.fieldId, label });
  };

  return (
    <>
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex align="center" justify="end" wrap="wrap" gap="xs">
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
              onClick={() => {
                setEditingRuleId(null);
                setIsOpenEditorModal(true);
              }}
            >
              {t('modelService.AddRules')}
            </BAIButton>
          </BAIFlex>
        </BAIFlex>
        <AutoScalingRuleListNodes
          autoScalingRulesFrgmt={autoScalingRuleNodes}
          presetMap={presetMap}
          loading={
            isPendingRefetch || deferredQueryVariables !== queryVariables
          }
          tableSettings={{
            columnOverrides: columnOverrides,
            onColumnOverridesChange: setColumnOverrides,
          }}
          pagination={{
            pageSize: tablePaginationOption.pageSize,
            current: tablePaginationOption.current,
            total: totalCount,
            onChange: (current, pageSize) => {
              setTablePaginationOption({ current, pageSize });
            },
          }}
          isEndpointDestroying={isEndpointDestroying}
          isOwnedByCurrentUser={isOwnedByCurrentUser}
          onEditRule={(id) => {
            setEditingRuleId(id);
            setIsOpenEditorModal(true);
          }}
          onDeleteRule={handleDeleteRule}
        />
      </BAIFlex>
      <BAIUnmountAfterClose>
        <AutoScalingRuleEditorModal
          open={isOpenEditorModal}
          deploymentId={deploymentId}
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
          }}
          afterClose={() => {
            setEditingRuleId(null);
          }}
        />
      </BAIUnmountAfterClose>
      <BAIDeleteConfirmModal
        open={!!deletingRule}
        title={t('autoScalingRule.DeleteAutoScalingRule')}
        description={t('autoScalingRule.DeleteConfirmation')}
        items={
          deletingRule
            ? [{ key: deletingRule.id, label: deletingRule.label }]
            : []
        }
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
