/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentRevisionCompareDrawer_revision$data,
  DeploymentRevisionCompareDrawer_revision$key,
} from '../../../__generated__/DeploymentRevisionCompareDrawer_revision.graphql';
import { diffRevisions } from '../helper/revisionDiff';
import RevisionDiffTables from './RevisionDiffTables';
import { Badge } from '@lablup/ui-common/Badge';
import { Button } from '@lablup/ui-common/Button';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIDrawer,
  type BAIDrawerProps,
  BAIFlex,
  BAIPopconfirm,
  BAISwitch,
} from 'backend.ai-ui';
import { CirclePlay } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export const revisionCompareFragment = graphql`
  fragment DeploymentRevisionCompareDrawer_revision on ModelRevision {
    fieldId
    revisionNumber
    clusterConfig {
      mode
      size
    }
    resourceSlots {
      slotName
      quantity
    }
    resourceConfig {
      resourceGroupName
      resourceOpts {
        entries {
          name
          value
        }
      }
    }
    modelRuntimeConfig {
      runtimeVariant {
        name
      }
      inferenceRuntimeConfig
      environ {
        entries {
          name
          value
        }
      }
      runtimeVariantPresetValues {
        presetId
        value
        preset {
          name
          displayName
          targetSpec {
            key
          }
        }
      }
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
    extraMounts {
      vfolderId
      mountDestination
      mountPerm
      vfolder {
        name
      }
    }
    imageV2 {
      identity {
        canonicalName
        architecture
      }
    }
    modelDefinition {
      models {
        name
        modelPath
        service {
          command
          startCommand
          shell
          port
          healthCheck {
            enable
            path
            interval
            maxRetries
            maxWaitTime
            expectedStatusCode
            initialDelay
          }
          preStartActions {
            action
            args
          }
        }
      }
    }
  }
`;

type RevisionData = DeploymentRevisionCompareDrawer_revision$data;

export interface DeploymentRevisionCompareDrawerProps extends Omit<
  BAIDrawerProps,
  'title' | 'children' | 'extra'
> {
  /** The baseline, usually the current revision. */
  leftRevisionFrgmt?: DeploymentRevisionCompareDrawer_revision$key | null;
  /** The revision Apply switches to. */
  rightRevisionFrgmt?: DeploymentRevisionCompareDrawer_revision$key | null;
  currentRevisionId?: string | null;
  deployingRevisionId?: string | null;
  applyDisabledReason?: string;
  onApply?: () => Promise<unknown>;
  showsUnchanged: boolean;
  onShowsUnchangedChange: (showsUnchanged: boolean) => void;
}

const DeploymentRevisionCompareDrawer: React.FC<
  DeploymentRevisionCompareDrawerProps
> = ({
  leftRevisionFrgmt,
  rightRevisionFrgmt,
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
  const [revealsSecrets, setRevealsSecrets] = useState(false);

  const left = useFragment(revisionCompareFragment, leftRevisionFrgmt);
  const right = useFragment(revisionCompareFragment, rightRevisionFrgmt);

  const rows = diffRevisions(left, right);
  const changedCount = rows.filter((row) => row.status !== 'same').length;
  const visibleRows = showsUnchanged
    ? rows
    : rows.filter((row) => row.status !== 'same');
  const hasSecretRows = visibleRows.some((row) => row.isSecret);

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
            description={
              <BAIFlex direction="column" align="start" gap="xs">
                {t('deployment.ApplyConfirm', {
                  revisionNumber: right.revisionNumber,
                })}
                <Text color="secondary">
                  {t('deployment.RollingUpdateKeepsEndpoint')}
                </Text>
              </BAIFlex>
            }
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
        {visibleRows.length === 0 ? (
          <Text color="secondary">{t('deployment.CompareNoDifferences')}</Text>
        ) : (
          <RevisionDiffTables
            rows={visibleRows}
            allRows={rows}
            leftTitle={revisionTitle(left)}
            rightTitle={revisionTitle(right)}
            revealsSecrets={revealsSecrets}
          />
        )}
      </BAIFlex>
    </BAIDrawer>
  );
};

export default DeploymentRevisionCompareDrawer;
