/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { NamePath } from '../../../form-engine';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import type {
  RevisionSettingChange,
  RevisionSettingGroup,
} from '../helper/revisionSettingsDiff';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { List, ListItem } from '@lablup/ui-common/List';
import { Text } from '@lablup/ui-common/Text';
import * as stylex from '@stylexjs/stylex';
import {
  BAIFlex,
  BAIIconWithTooltip,
  BAISwitch,
  BAITable,
  BAIText,
  type BAIColumnType,
} from 'backend.ai-ui';
import { PencilIcon, SquareDot, SquareMinus, SquarePlus } from 'lucide-react';
import React, { useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  // Values are paths, commands and JSON: break anywhere, keep their line breaks.
  value: { wordBreak: 'break-all', whiteSpace: 'pre-wrap' },
  // A variable or flag name moves to the next line whole, and breaks only when longer.
  name: { overflowWrap: 'anywhere' },
});

const MASKED_VALUE = '••••••';

// The editor pane is not the padded box an Astryx table bleeds out to.
const NO_CONTAINER_BLEED = {
  '--container-padding-inline-start': '0px',
  '--container-padding-inline-end': '0px',
} as CSSProperties;

/** A validation error that keeps the revision from being applied. */
export interface RevisionEditIssue {
  key: string;
  group: RevisionSettingGroup;
  name: NamePath;
  /** The field's own label, when it has one. */
  label?: string;
  message: string;
}

interface DeploymentRevisionEditReviewProps {
  changes: ReadonlyArray<RevisionSettingChange>;
  groupLabels: Record<RevisionSettingGroup, string>;
  /** Absent for a new revision: the review then lists only the values to apply. */
  sourceRevisionNumber?: number | null;
  /** `undefined` while the settings are being validated. */
  issues: ReadonlyArray<RevisionEditIssue> | undefined;
  onFix: (issue: RevisionEditIssue) => void;
  onEdit: (change: RevisionSettingChange) => void;
}

/** One side of a setting in the review: masked, translated or as written. */
const RevisionSettingValue: React.FC<{
  change: RevisionSettingChange;
  value: string | null;
  isRevealed: boolean;
}> = ({ change, value, isRevealed }) => {
  'use memo';
  const { t } = useTranslation();
  if (value === null || value === '') {
    return <Text color="secondary">-</Text>;
  }
  if (change.isSecret && !isRevealed) {
    return <Text color="secondary">{MASKED_VALUE}</Text>;
  }
  if (change.field === 'healthCheck') {
    return (
      <BAIText>
        {value === 'true' ? t('general.Enabled') : t('general.Disabled')}
      </BAIText>
    );
  }
  if (change.field === 'clusterMode') {
    return (
      <BAIText>
        {value === 'SINGLE_NODE'
          ? t('session.launcher.SingleNode')
          : t('session.launcher.MultiNode')}
      </BAIText>
    );
  }
  return <Text xstyle={styles.value}>{value}</Text>;
};

/** The diff status icons of GitHub's Primer octicons, as the compare drawer shows them. */
const RevisionChangeStatusIcon: React.FC<{
  status: RevisionSettingChange['status'];
}> = ({ status }) => {
  'use memo';
  const { t } = useTranslation();
  if (status === 'same') {
    return <SquareDot size="1em" color="transparent" aria-hidden />;
  }
  const { color, Icon, label } = {
    added: {
      color: 'var(--color-success)',
      Icon: SquarePlus,
      label: t('deployment.CompareAdded'),
    },
    removed: {
      color: 'var(--color-error)',
      Icon: SquareMinus,
      label: t('deployment.CompareRemoved'),
    },
    changed: {
      color: 'var(--color-warning)',
      Icon: SquareDot,
      label: t('deployment.CompareChanged'),
    },
  }[status];
  return (
    <BAIIconWithTooltip
      icon={<Icon size="1em" color={color} />}
      content={label}
    />
  );
};

/** The settings editor's last step: what applying changes, and what blocks it. */
const DeploymentRevisionEditReview: React.FC<
  DeploymentRevisionEditReviewProps
> = ({ changes, groupLabels, sourceRevisionNumber, issues, onFix, onEdit }) => {
  'use memo';
  const { t } = useTranslation();
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const [showsUnchanged, setShowsUnchanged] = useState(false);
  const [revealsSecrets, setRevealsSecrets] = useState(false);

  const hasSource = sourceRevisionNumber != null;
  const changedCount = changes.filter((c) => c.status !== 'same').length;
  const visibleChanges = showsUnchanged
    ? changes
    : changes.filter((c) => c.status !== 'same');
  const hasSecretRows = visibleChanges.some((c) => c.isSecret);

  const fieldLabel = (change: RevisionSettingChange): string => {
    switch (change.field) {
      case 'modelFolder':
        return t('deployment.ModelFolder');
      case 'modelMountDestination':
        return t('modelService.ModelMountDestination');
      case 'modelSubpath':
        return t('modelService.Subpath');
      case 'runtimeVariant':
        return t('deployment.RuntimeVariant');
      case 'runtimeArg':
        return t('modelService.RuntimeParamTitle');
      case 'image':
        return t('deployment.Image');
      case 'environ':
        return t('deployment.Environ');
      case 'clusterMode':
        return t('deployment.ClusterMode');
      case 'clusterSize':
        return t('deployment.ClusterSize');
      case 'cpu':
        return t('session.launcher.CPU');
      case 'mem':
        return t('session.launcher.Memory');
      case 'shmem':
        return t('resourcePreset.SharedMemory');
      case 'accelerator':
        return (
          (change.name &&
            mergedResourceSlots?.[change.name]?.human_readable_name) ||
          t('session.launcher.AIAccelerator')
        );
      case 'command':
        return t('modelService.StartCommand');
      case 'shell':
        return t('modelService.Shell');
      case 'port':
        return t('modelService.Port');
      case 'healthCheck':
        return t('modelService.EnableHealthCheck');
      case 'healthCheckPath':
        return t('modelService.HealthCheck');
      case 'healthCheckInterval':
        return t('modelService.Interval');
      case 'healthCheckMaxRetries':
        return t('modelService.MaxRetries');
      case 'healthCheckMaxWaitTime':
        return t('modelService.MaxWaitTime');
      case 'healthCheckExpectedStatusCode':
        return t('modelService.ExpectedStatusCode');
      case 'healthCheckInitialDelay':
        return t('modelService.InitialDelay');
      case 'preStartActions':
        return t('modelService.PreStartActions');
      case 'definitionPath':
        return t('deployment.ModelDefinitionPath');
      case 'extraMount':
        return t('modelService.AdditionalMounts');
    }
  };

  // Only the short columns are fixed, so the two values share the rest of the
  // pane and stay on screen in a 900px-wide window.
  const columns: BAIColumnType<RevisionSettingChange>[] = [
    {
      key: 'field',
      title: t('deployment.CompareField'),
      width: 200,
      render: (_value, change) => (
        <BAIFlex gap="xs" align="start" wrap="nowrap">
          {hasSource ? (
            <RevisionChangeStatusIcon status={change.status} />
          ) : null}
          <BAIFlex
            direction="column"
            align="start"
            gap={0}
            style={{ flex: 1, minWidth: 0 }}
          >
            <Text>
              {fieldLabel(change)}
              {change.name && change.field !== 'accelerator' ? (
                <Text color="secondary" xstyle={styles.name}>
                  {` ${change.name}`}
                </Text>
              ) : null}
            </Text>
            <Text type="supporting" color="secondary">
              {groupLabels[change.group]}
            </Text>
          </BAIFlex>
        </BAIFlex>
      ),
    },
    {
      key: 'before',
      title: `#${sourceRevisionNumber}`,
      minWidth: 120,
      render: (_value, change) => (
        <RevisionSettingValue
          change={change}
          value={change.before}
          isRevealed={revealsSecrets}
        />
      ),
    },
    {
      key: 'after',
      title: t('deployment.editSettings.ValueToApply'),
      minWidth: 120,
      render: (_value, change) => (
        <RevisionSettingValue
          change={change}
          value={change.after}
          isRevealed={revealsSecrets}
        />
      ),
    },
    {
      key: 'action',
      width: 56,
      render: (_value, change) =>
        change.status === 'same' ? null : (
          <IconButton
            size="sm"
            variant="ghost"
            icon={<PencilIcon size="1em" />}
            label={t('button.Edit')}
            tooltip={t('button.Edit')}
            onClick={() => onEdit(change)}
          />
        ),
    },
  ];

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="md"
      style={NO_CONTAINER_BLEED}
    >
      {issues && issues.length > 0 ? (
        <Banner
          role="alert"
          status="error"
          collapsible={false}
          title={t('deployment.editSettings.BlockingIssues', {
            count: issues.length,
          })}
        >
          <List density="compact">
            {issues.map((issue) => (
              <ListItem
                key={issue.key}
                label={issue.message}
                description={
                  issue.label
                    ? `${groupLabels[issue.group]} · ${issue.label}`
                    : groupLabels[issue.group]
                }
                endContent={
                  <Button
                    size="sm"
                    label={t('deployment.editSettings.Fix')}
                    onClick={() => onFix(issue)}
                  />
                }
              />
            ))}
          </List>
        </Banner>
      ) : null}
      {hasSource ? (
        <Text color="secondary">
          {t('deployment.editSettings.ApplyCreatesRevision', {
            revisionNumber: sourceRevisionNumber,
          })}
        </Text>
      ) : null}
      <BAIFlex gap="md" align="center" justify="between" wrap="wrap">
        <Text color="secondary">
          {hasSource
            ? t('deployment.CompareChangedCount', { count: changedCount })
            : null}
        </Text>
        <BAIFlex gap="md" align="center" wrap="wrap">
          {hasSecretRows ? (
            <BAISwitch value={revealsSecrets} onChange={setRevealsSecrets}>
              {t('deployment.CompareRevealValues')}
            </BAISwitch>
          ) : null}
          {hasSource ? (
            <BAISwitch value={showsUnchanged} onChange={setShowsUnchanged}>
              {t('deployment.CompareShowUnchanged')}
            </BAISwitch>
          ) : null}
        </BAIFlex>
      </BAIFlex>
      {visibleChanges.length === 0 ? (
        <Text color="secondary">{t('deployment.CompareNoDifferences')}</Text>
      ) : (
        <BAITable
          size="small"
          rowKey="key"
          pagination={false}
          textOverflow="wrap"
          dataSource={visibleChanges as RevisionSettingChange[]}
          columns={
            hasSource ? columns : columns.filter((c) => c.key !== 'before')
          }
        />
      )}
    </BAIFlex>
  );
};

export default DeploymentRevisionEditReview;
