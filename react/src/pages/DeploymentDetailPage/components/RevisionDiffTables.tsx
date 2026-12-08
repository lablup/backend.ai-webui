/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { convertToBinaryUnit } from '../../../helper';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import {
  MODEL_SETTING_FIELDS,
  REVISION_DIFF_GROUPS,
  type RevisionDiffGroup,
  type RevisionDiffRow,
} from '../helper/revisionDiff';
import { Text } from '@lablup/ui-common/Text';
import * as stylex from '@stylexjs/stylex';
import {
  BAIFlex,
  BAIIconWithTooltip,
  BAIResourceNumberWithIcon,
  BAITable,
  BAIText,
  type BAIColumnType,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { SquareDot, SquareMinus, SquarePlus } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  // Values are paths, commands and JSON: break anywhere, keep their line breaks.
  value: { wordBreak: 'break-all', whiteSpace: 'pre-wrap' },
});

const MASKED_VALUE = '••••••';

export interface RevisionDiffTablesProps {
  /** The rows to show, already filtered. */
  rows: ReadonlyArray<RevisionDiffRow>;
  /** Every row of the diff, to tell whether several models are compared. */
  allRows?: ReadonlyArray<RevisionDiffRow>;
  leftTitle: React.ReactNode;
  rightTitle: React.ReactNode;
  revealsSecrets: boolean;
}

/** One table per setting group, with the baseline on the left. */
const RevisionDiffTables: React.FC<RevisionDiffTablesProps> = ({
  rows,
  allRows = rows,
  leftTitle,
  rightTitle,
  revealsSecrets,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { mergedResourceSlots } = useResourceSlotsDetails();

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
    allRows.filter((row) => row.field === 'modelName').length > 1;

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
      case 'inferenceRuntimeConfig':
        return row.name || t('modelService.RuntimeConfiguration');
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
      title: leftTitle,
      render: (_value, row) => renderValue(row, row.left),
    },
    {
      key: 'right',
      title: rightTitle,
      render: (_value, row) => renderValue(row, row.right),
    },
  ];

  const groupedRows = _.groupBy(rows, 'group');

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      {REVISION_DIFF_GROUPS.filter((group) => groupedRows[group]?.length).map(
        (group) => (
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
        ),
      )}
    </BAIFlex>
  );
};

export default RevisionDiffTables;
