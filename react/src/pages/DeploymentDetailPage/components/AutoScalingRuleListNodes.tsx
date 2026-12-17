/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AutoScalingRuleListNodesFragment$data,
  AutoScalingRuleListNodesFragment$key,
} from '../../../__generated__/AutoScalingRuleListNodesFragment.graphql';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIQuestionIconWithTooltip,
  BAIFlex,
  BAINameActionCell,
  BAITable,
  filterOutNullAndUndefined,
} from 'backend.ai-ui';
import type { BAITableProps } from 'backend.ai-ui';
import { default as dayjs } from 'dayjs';
import { Trash2, SquarePenIcon } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export type AutoScalingRuleNode = NonNullable<
  AutoScalingRuleListNodesFragment$data[number]
>;

/**
 * Renders the condition column showing when scaling triggers.
 * Comparator is always `<` — orientation of the metric tag indicates the direction.
 * - maxThreshold only → `[maxThreshold] < [preset]` (scale out)
 * - minThreshold only → `[preset] < [minThreshold]` (scale in)
 * - Both set → stacked rows, one for scale in and one for scale out
 *
 * The tag shows the metric preset name (from presetMap), or the preset UUID
 * when the preset is not in the map.
 */
const getPresetLabel = (
  rule: AutoScalingRuleNode,
  presetMap: Map<string, string>,
) => presetMap.get(rule.metricPresetId) ?? rule.metricPresetId;

const renderCondition = (
  rule: AutoScalingRuleNode,
  t: (key: string) => string,
  presetMap: Map<string, string>,
) => {
  const tagLabel = getPresetLabel(rule, presetMap);
  const minThreshold = rule.minThreshold;
  const maxThreshold = rule.maxThreshold;

  if (minThreshold != null && maxThreshold != null) {
    return (
      <BAIFlex direction="column" gap={'xxs'}>
        <BAIFlex gap={'xs'}>
          <Token label={tagLabel} />
          {' < '}
          {minThreshold}
        </BAIFlex>
        <BAIFlex gap={'xs'}>
          {maxThreshold}
          {' < '}
          <Token label={tagLabel} />
        </BAIFlex>
      </BAIFlex>
    );
  }

  if (maxThreshold != null) {
    return (
      <BAIFlex gap={'xs'}>
        {maxThreshold}
        <Tooltip content={t('autoScalingRule.MaxThreshold')}>
          <span>{'<'}</span>
        </Tooltip>
        <Token label={tagLabel} />
      </BAIFlex>
    );
  }

  if (minThreshold != null) {
    return (
      <BAIFlex gap={'xs'}>
        <Token label={tagLabel} />
        <Tooltip content={t('autoScalingRule.MinThreshold')}>
          <span>{'<'}</span>
        </Tooltip>
        {minThreshold}
      </BAIFlex>
    );
  }

  return '-';
};

interface AutoScalingRuleListNodesProps extends Omit<
  BAITableProps<AutoScalingRuleNode>,
  'dataSource' | 'columns'
> {
  autoScalingRulesFrgmt: AutoScalingRuleListNodesFragment$key;
  presetMap: Map<string, string>;
  isEndpointDestroying: boolean;
  isOwnedByCurrentUser: boolean;
  onEditRule: (id: string) => void;
  onDeleteRule: (id: string, label: string) => void;
}

/**
 * Presentational auto-scaling rules table. Reads the rule nodes from a plural
 * fragment and renders them; the metric preset names are resolved by the
 * parent card and passed down via `presetMap`, so this component owns no data
 * fetching of its own.
 */
const AutoScalingRuleListNodes: React.FC<AutoScalingRuleListNodesProps> = ({
  autoScalingRulesFrgmt,
  presetMap,
  isEndpointDestroying,
  isOwnedByCurrentUser,
  onEditRule,
  onDeleteRule,
  ...tableProps
}) => {
  'use memo';
  const { t } = useTranslation();

  const autoScalingRules = filterOutNullAndUndefined(
    useFragment(
      graphql`
        fragment AutoScalingRuleListNodesFragment on DeploymentAutoScalingRule
        @relay(plural: true) {
          id @required(action: NONE)
          metricPresetId
          minThreshold
          maxThreshold
          stepSize
          cooldownSeconds
          minReplicas
          maxReplicas
          createdAt
          lastTriggeredAt
          ...AutoScalingRuleEditorModalFragment
        }
      `,
      autoScalingRulesFrgmt,
    ),
  );

  return (
    <BAITable<AutoScalingRuleNode>
      scroll={{ x: 'max-content' }}
      rowKey="id"
      columns={[
        {
          key: 'condition',
          title: (
            <BAIFlex gap="xxs" align="center">
              {t('autoScalingRule.Condition')}
              <BAIQuestionIconWithTooltip
                title={t('autoScalingRule.ConditionTooltip')}
              />
            </BAIFlex>
          ),
          fixed: 'left',
          render: (_text, row) => {
            if (!row) return '-';
            return (
              <BAINameActionCell
                title={renderCondition(row, t, presetMap)}
                showActions="always"
                actions={[
                  {
                    key: 'edit',
                    title: t('button.Edit'),
                    icon: <SquarePenIcon />,
                    disabled: isEndpointDestroying || !isOwnedByCurrentUser,
                    onClick: () => onEditRule(row.id),
                  },
                  {
                    key: 'delete',
                    title: t('button.Delete'),
                    icon: <Trash2 size="1em" />,
                    type: 'danger',
                    disabled: isEndpointDestroying || !isOwnedByCurrentUser,
                    onClick: () =>
                      onDeleteRule(row.id, getPresetLabel(row, presetMap)),
                  },
                ]}
              />
            );
          },
        },
        {
          key: 'cooldownSeconds',
          title: (
            <BAIFlex gap="xxs" align="center">
              {t('autoScalingRule.CoolDownSeconds')}
              <BAIQuestionIconWithTooltip
                title={t('autoScalingRule.CoolDownTooltip')}
              />
            </BAIFlex>
          ),
          dataIndex: 'cooldownSeconds',
          render: (value: number) =>
            value != null
              ? t('autoScalingRule.CoolDownSecondsValue', { value })
              : '-',
        },
        {
          key: 'stepSize',
          title: (
            <BAIFlex gap="xxs" align="center">
              {t('autoScalingRule.StepSize')}
              <BAIQuestionIconWithTooltip
                title={t('autoScalingRule.StepSizeTooltip')}
              />
            </BAIFlex>
          ),
          dataIndex: 'stepSize',
          render: (_text, row) => {
            if (!row?.stepSize) return '-';
            const hasMin = row.minThreshold != null;
            const hasMax = row.maxThreshold != null;
            if (!hasMin && !hasMax) return '-';
            const sign = hasMin && hasMax ? '±' : hasMax ? '+' : '−';
            return (
              <BAIFlex gap={'xs'}>
                <Text>{sign}</Text>
                <Text>{Math.abs(row.stepSize)}</Text>
              </BAIFlex>
            );
          },
        },
        {
          key: 'minMaxReplicas',
          title: (
            <BAIFlex gap="xxs" align="center">
              {t('autoScalingRule.MIN/MAXReplicas')}
              <BAIQuestionIconWithTooltip
                title={t('autoScalingRule.MinMaxReplicasTooltip')}
              />
            </BAIFlex>
          ),
          render: (_text, row) => {
            if (!row?.stepSize) return '-';
            const hasMin = row.minThreshold != null;
            const hasMax = row.maxThreshold != null;
            if (hasMin && hasMax) {
              return (
                <span>
                  {t('autoScalingRule.MinReplicasValue', {
                    value: row?.minReplicas,
                  })}
                  {' / '}
                  {t('autoScalingRule.MaxReplicasValue', {
                    value: row?.maxReplicas,
                  })}
                </span>
              );
            }
            if (hasMax) {
              return (
                <span>
                  {t('autoScalingRule.MaxReplicasValue', {
                    value: row?.maxReplicas,
                  })}
                </span>
              );
            }
            return (
              <span>
                {t('autoScalingRule.MinReplicasValue', {
                  value: row?.minReplicas,
                })}
              </span>
            );
          },
        },
        {
          key: 'createdAt',
          title: t('autoScalingRule.CreatedAt'),
          dataIndex: 'createdAt',
          render: (_text, row) => (
            <span>
              {row?.createdAt ? dayjs(row.createdAt).format('ll LT') : '-'}
            </span>
          ),
        },
        {
          key: 'lastTriggeredAt',
          title: (
            <BAIFlex gap="xxs" align="center">
              {t('autoScalingRule.LastTriggered')}
              <BAIQuestionIconWithTooltip
                title={t('autoScalingRule.LastTriggeredTooltip')}
              />
            </BAIFlex>
          ),
          render: (_text, row) => (
            <span>
              {row?.lastTriggeredAt
                ? dayjs.utc(row.lastTriggeredAt).tz().format('ll LTS')
                : '-'}
            </span>
          ),
        },
      ]}
      dataSource={autoScalingRules}
      {...tableProps}
    />
  );
};

export default AutoScalingRuleListNodes;
