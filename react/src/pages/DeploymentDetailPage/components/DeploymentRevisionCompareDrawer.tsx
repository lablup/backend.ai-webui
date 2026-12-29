/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionCompareDrawer_modelRevision$key } from '../../../__generated__/DeploymentRevisionCompareDrawer_modelRevision.graphql';
import type {
  DeploymentRevisionCompareDrawer_revision$data,
  DeploymentRevisionCompareDrawer_revision$key,
} from '../../../__generated__/DeploymentRevisionCompareDrawer_revision.graphql';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import {
  diffRevisions,
  MODEL_SETTING_FIELDS,
  REVISION_DIFF_GROUPS,
  type RevisionDiffGroup,
  type RevisionDiffRow,
} from '../helper/revisionDiff';
import { Badge } from '@lablup/ui-common/Badge';
import { Button } from '@lablup/ui-common/Button';
import { Text } from '@lablup/ui-common/Text';
import * as stylex from '@stylexjs/stylex';
import {
  BAIDrawer,
  BAIAlert,
  BAIIconWithTooltip,
  type BAIDrawerProps,
  BAIFlex,
  BAIPopconfirm,
  BAIResourceNumberWithIcon,
  BAISwitch,
  BAITable,
  BAIText,
  type BAIColumnType,
  convertToBinaryUnit,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CirclePlay, SquareDot, SquareMinus, SquarePlus } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const revisionFragment = graphql`
  fragment DeploymentRevisionCompareDrawer_revision on DeploymentRevision {
    fieldId
    revisionNumber
    clusterMode
    clusterSize
    resourceSlots {
      slotName
      quantity
    }
    resourceOpts
    resourceGroup {
      name
    }
    environ
    mounts {
      vfolderId
      mountDestination
      mountPermission
    }
    image {
      name
      architecture
    }
  }
`;

const modelRevisionFragment = graphql`
  fragment DeploymentRevisionCompareDrawer_modelRevision on ModelRevision {
    runtimeVariant {
      name
      presets(limit: 100) {
        items {
          entityId
          name
          displayName
          key
        }
      }
    }
    presetValues {
      runtimeVariantPresetId
      key
      value
    }
    modelMountConfig {
      vfolderId
      mountDestination
      definitionPath
      subpath
      vfolder {
        name
      }
    }
    modelDefinitionOverride
  }
`;

type RevisionData = DeploymentRevisionCompareDrawer_revision$data;

const styles = stylex.create({
  // Values are paths, commands and JSON: break anywhere, keep their line breaks.
  value: { wordBreak: 'break-all', whiteSpace: 'pre-wrap' },
});

export interface DeploymentRevisionCompareDrawerProps extends Omit<
  BAIDrawerProps,
  'title' | 'children' | 'extra'
> {
  /** The baseline, usually the current revision. */
  leftRevisionFrgmt?: DeploymentRevisionCompareDrawer_revision$key | null;
  /** The revision Apply switches to. */
  rightRevisionFrgmt?: DeploymentRevisionCompareDrawer_revision$key | null;
  /** The model revisions of the two; a general deployment has none. */
  leftModelRevisionFrgmt?: DeploymentRevisionCompareDrawer_modelRevision$key | null;
  rightModelRevisionFrgmt?: DeploymentRevisionCompareDrawer_modelRevision$key | null;
  isModelDeployment?: boolean;
  currentRevisionId?: string | null;
  deployingRevisionId?: string | null;
  applyDisabledReason?: string;
  onApply?: () => Promise<unknown>;
  showsUnchanged: boolean;
  onShowsUnchangedChange: (showsUnchanged: boolean) => void;
}

const MASKED_VALUE = '••••••';

const DeploymentRevisionCompareDrawer: React.FC<
  DeploymentRevisionCompareDrawerProps
> = ({
  leftRevisionFrgmt,
  rightRevisionFrgmt,
  leftModelRevisionFrgmt,
  rightModelRevisionFrgmt,
  isModelDeployment,
  currentRevisionId,
  deployingRevisionId,
  applyDisabledReason,
  onApply,
  showsUnchanged,
  onShowsUnchangedChange,
  ...drawerProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const [revealsSecrets, setRevealsSecrets] = useState(false);

  const left = useFragment(revisionFragment, leftRevisionFrgmt);
  const right = useFragment(revisionFragment, rightRevisionFrgmt);
  const leftModel = useFragment(modelRevisionFragment, leftModelRevisionFrgmt);
  const rightModel = useFragment(
    modelRevisionFragment,
    rightModelRevisionFrgmt,
  );

  const skipsModelFields = isModelDeployment && (!leftModel || !rightModel);
  const rows = diffRevisions(
    {
      ...left,
      runtimeVariant: leftModel?.runtimeVariant,
      presetValues: leftModel?.presetValues,
      modelMountConfig: leftModel?.modelMountConfig,
      modelDefinition: leftModel?.modelDefinitionOverride,
    },
    {
      ...right,
      runtimeVariant: rightModel?.runtimeVariant,
      presetValues: rightModel?.presetValues,
      modelMountConfig: rightModel?.modelMountConfig,
      modelDefinition: rightModel?.modelDefinitionOverride,
    },
    { skipsModelFields },
  );
  const changedCount = rows.filter((row) => row.status !== 'same').length;
  const visibleRows = showsUnchanged
    ? rows
    : rows.filter((row) => row.status !== 'same');
  const hasSecretRows = visibleRows.some((row) => row.isSecret);

  const groupLabels: Record<RevisionDiffGroup, string> = {
    image: t('deployment.Image'),
    resources: t('deployment.Resources'),
    runtime: t('modelService.RuntimeConfiguration'),
    environ: t('deployment.Environ'),
    mounts: t('deployment.CompareMounts'),
    modelDefinition: t('modelService.ModelDefinition'),
  };

  // The add-revision modal's own labels, so a field reads the same in both places.
  const healthCheckLabels: Record<string, string> = {
    enable: t('modelService.EnableHealthCheck'),
    path: t('modelService.HealthCheck'),
    interval: t('modelService.Interval'),
    maxRetries: t('modelService.MaxRetries'),
    maxWaitTime: t('modelService.MaxWaitTime'),
    expectedStatusCode: t('modelService.ExpectedStatusCode'),
    initialDelay: t('modelService.InitialDelay'),
  };
  // A model's name is its own row; it tags the other rows only when there are several.
  const hasSeveralModels =
    rows.filter((row) => row.field === 'modelName').length > 1;

  const fieldLabel = (row: RevisionDiffRow): string => {
    switch (row.field) {
      case 'image':
        return t('deployment.Image');
      case 'resourceGroup':
        return t('deployment.ResourceGroup');
      case 'clusterMode':
        return t('deployment.ClusterMode');
      case 'clusterSize':
        return t('deployment.ClusterSize');
      case 'runtimeVariant':
        return t('deployment.RuntimeVariant');
      case 'resourceSlot':
        return (
          (row.name && mergedResourceSlots?.[row.name]?.human_readable_name) ??
          row.name ??
          '-'
        );
      case 'resourceOpt':
        return row.name === 'shmem'
          ? t('resourcePreset.SharedMemory')
          : (row.name ?? '-');
      case 'modelFolder':
        return t('deployment.ModelFolder');
      case 'mountDestination':
        return t('modelService.ModelMountDestination');
      case 'definitionPath':
        return t('deployment.ModelDefinitionPath');
      case 'subpath':
        return t('modelService.Subpath');
      case 'modelName':
        return t('modelStore.ModelName');
      case 'modelPath':
        return t('modelStore.ModelPath');
      case 'command':
        return t('modelService.StartCommand');
      case 'shell':
        return t('modelService.Shell');
      case 'port':
        return t('modelService.Port');
      case 'healthCheck':
        return row.path && healthCheckLabels[row.path]
          ? healthCheckLabels[row.path]
          : `${t('adminDeploymentPreset.SectionHealthCheck')} ${row.path ?? ''}`;
      case 'preStartActions':
        return t('modelService.PreStartActions');
      default:
        return row.name ?? row.field;
    }
  };

  // The diff status icons of GitHub's Primer octicons: added, removed, modified.
  const statusMarker = (row: RevisionDiffRow) => {
    // An unchanged row keeps an invisible glyph so its label lines up with the others.
    if (row.status === 'same') {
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
    }[row.status];
    return (
      <BAIIconWithTooltip
        icon={<Icon size="1em" color={color} />}
        content={label}
      />
    );
  };

  const renderValue = (row: RevisionDiffRow, value: string | null) => {
    if (value === null) return <Text color="secondary">-</Text>;
    if (row.isSecret && !revealsSecrets) {
      return <Text color="secondary">{MASKED_VALUE}</Text>;
    }
    // An empty string is set, unlike a missing value.
    if (value === '') return <Text color="secondary">{'""'}</Text>;
    if (row.field === 'resourceSlot' && row.name) {
      return (
        <BAIResourceNumberWithIcon
          type={row.name}
          // Quantities arrive as "1.000000"; the chip converts memory itself.
          value={String(parseFloat(value))}
        />
      );
    }
    if (row.field === 'resourceOpt' && row.name === 'shmem') {
      return (
        <BAIText>
          {convertToBinaryUnit(value, 'auto')?.displayValue ?? value}
        </BAIText>
      );
    }
    return <Text xstyle={styles.value}>{value}</Text>;
  };

  const revisionTitle = (revision: RevisionData | null | undefined) => {
    if (!revision) return '-';
    const isCurrent = revision.fieldId === currentRevisionId;
    const isDeploying = !isCurrent && revision.fieldId === deployingRevisionId;
    return (
      <BAIFlex gap="xs" align="center" wrap="nowrap">
        {`#${revision.revisionNumber}`}
        {isCurrent ? (
          <Badge variant="success" label={t('deployment.Current')} />
        ) : null}
        {isDeploying ? (
          <Badge variant="warning" label={t('deployment.Applying')} />
        ) : null}
      </BAIFlex>
    );
  };

  const columns: BAIColumnType<RevisionDiffRow>[] = [
    {
      key: 'field',
      title: t('deployment.CompareField'),
      width: 240,
      render: (_value, row) => (
        <BAIFlex gap="xs" align="center" wrap="nowrap">
          {statusMarker(row)}
          <BAIText ellipsis={{ tooltip: true }}>{fieldLabel(row)}</BAIText>
          {hasSeveralModels && MODEL_SETTING_FIELDS.has(row.field) ? (
            <BAIText type="secondary" ellipsis={{ tooltip: true }}>
              {row.name}
            </BAIText>
          ) : null}
        </BAIFlex>
      ),
    },
    {
      key: 'left',
      title: revisionTitle(left),
      render: (_value, row) => renderValue(row, row.left),
    },
    {
      key: 'right',
      title: revisionTitle(right),
      render: (_value, row) => renderValue(row, row.right),
    },
  ];

  const groupedRows = _.groupBy(visibleRows, 'group');

  return (
    <BAIDrawer
      {...drawerProps}
      side="end"
      size={960}
      title={t('deployment.CompareRevisions')}
      extra={
        right && onApply ? (
          <BAIPopconfirm
            title={t('deployment.ApplyRevision')}
            description={t('deployment.ApplyConfirm', {
              revisionNumber: right.revisionNumber,
            })}
            okText={t('deployment.Apply')}
            cancelText={t('button.Cancel')}
            isDanger
            onConfirm={async () => {
              await onApply();
            }}
          >
            {(triggerProps) => (
              <Button
                {...triggerProps}
                // A disabled primary keeps its orange fill; a disabled secondary does not.
                variant={applyDisabledReason ? 'secondary' : 'primary'}
                icon={<CirclePlay size="1em" />}
                label={t('deployment.ApplyRevisionNumber', {
                  revisionNumber: right.revisionNumber,
                })}
                isDisabled={!!applyDisabledReason}
                tooltip={applyDisabledReason}
              />
            )}
          </BAIPopconfirm>
        ) : undefined
      }
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <BAIFlex gap="md" align="center" justify="between" wrap="wrap">
          <Text color="secondary">
            {t('deployment.CompareChangedCount', { count: changedCount })}
          </Text>
          <BAIFlex gap="md" align="center" wrap="wrap">
            {hasSecretRows ? (
              <BAISwitch value={revealsSecrets} onChange={setRevealsSecrets}>
                {t('deployment.CompareRevealValues')}
              </BAISwitch>
            ) : null}
            <BAISwitch value={showsUnchanged} onChange={onShowsUnchangedChange}>
              {t('deployment.CompareShowUnchanged')}
            </BAISwitch>
          </BAIFlex>
        </BAIFlex>
        {skipsModelFields ? (
          <BAIAlert
            type="warning"
            showIcon
            title={t('deployment.CompareModelNotCompared')}
          />
        ) : null}
        {visibleRows.length === 0 ? (
          // Without the model values, "no differences" is not known.
          skipsModelFields ? null : (
            <Text color="secondary">
              {t('deployment.CompareNoDifferences')}
            </Text>
          )
        ) : (
          REVISION_DIFF_GROUPS.filter(
            (group) => groupedRows[group]?.length,
          ).map((group) => (
            <BAIFlex key={group} direction="column" align="stretch" gap="xs">
              <Text weight="semibold">{groupLabels[group]}</Text>
              <BAITable
                size="small"
                rowKey="key"
                pagination={false}
                dataSource={groupedRows[group]}
                columns={columns}
              />
            </BAIFlex>
          ))
        )}
      </BAIFlex>
    </BAIDrawer>
  );
};

export default DeploymentRevisionCompareDrawer;
