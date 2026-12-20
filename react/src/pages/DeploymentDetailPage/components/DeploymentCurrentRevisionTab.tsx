/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddRevisionModal_revisionSource$key } from '../../../__generated__/DeploymentAddRevisionModal_revisionSource.graphql';
import type { DeploymentCurrentRevisionTab_deployment$key } from '../../../__generated__/DeploymentCurrentRevisionTab_deployment.graphql';
import type { DeploymentRevisionDetail_revision$key } from '../../../__generated__/DeploymentRevisionDetail_revision.graphql';
import DeploymentRevisionDetail, {
  type RevisionDetailItem,
} from '../../../components/DeploymentRevisionDetail';
import DeploymentRevisionDetailDrawer from '../../../components/DeploymentRevisionDetailDrawer';
import { useFormatSlotAmount } from '../../../hooks/useFormatSlotAmount';
import type { RevisionSettingGroup } from '../helper/revisionSettingsDiff';
import DeploymentRevisionSettingGroups from './DeploymentRevisionSettingGroups';
import DeploymentRevisionSettingsSource from './DeploymentRevisionSettingsSource';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Heading } from '@lablup/ui-common/Heading';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  convertToBinaryUnit,
  BAIFlex,
  BAIId,
  BAIQuestionIconWithTooltip,
  BAIResourceNumberWithIcon,
  BAITextInput,
  BAIUnmountAfterClose,
  useBAIResourceSlots,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { LoaderCircle, Pencil, Search } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DeploymentCurrentRevisionTabProps {
  deploymentFrgmt:
    DeploymentCurrentRevisionTab_deployment$key | null | undefined;
  /** Why editing is unavailable; `undefined` enables it (FR-3679). */
  editDisabledReason?: string;
  /** Opens the revision editor, starting from the given revision. */
  onEditRevision: (
    source: DeploymentAddRevisionModal_revisionSource$key,
    group?: RevisionSettingGroup,
  ) => void;
}

/**
 * Content of the "Current revision" tab inside `DeploymentRevisionCard`: the
 * current revision's settings in three searchable groups, and the "applying"
 * banner while another revision rolls out. The page's refresh button polls the
 * rollout, so it keeps running when this tab unmounts.
 */
const DeploymentCurrentRevisionTab: React.FC<
  DeploymentCurrentRevisionTabProps
> = ({ deploymentFrgmt, editDisabledReason, onEditRevision }) => {
  const { t } = useTranslation();
  const { token } = useTheme();
  const { mergedResourceSlots } = useBAIResourceSlots();
  const formatSlotAmount = useFormatSlotAmount();

  const deployment = useFragment(
    graphql`
      fragment DeploymentCurrentRevisionTab_deployment on ModelDeployment {
        id
        replicaState {
          desiredReplicaCount
        }
        currentRevision {
          id
          fieldId
          revisionNumber
          createdAt
          revisionPresetId
          clusterConfig {
            size
          }
          resourceSlots {
            slotName
            quantity
          }
          resourceConfig {
            resourceOpts {
              entries {
                name
                value
              }
            }
          }
          ...DeploymentRevisionSettingsSource_revision
          ...DeploymentRevisionDetail_revision
          ...DeploymentAddRevisionModal_revisionSource
        }
        deployingRevision {
          id
          fieldId
          revisionNumber
          ...DeploymentRevisionDetail_revision
        }
      }
    `,
    deploymentFrgmt,
  );

  const [drawerState, setDrawerState] = useState<{
    revisionFrgmt: DeploymentRevisionDetail_revision$key;
    status?: 'current' | 'deploying' | 'none';
    title?: string;
  } | null>(null);
  const [settingKeyword, setSettingKeyword] = useState('');

  const currentRevision = deployment?.currentRevision;
  const deployingRevision = deployment?.deployingRevision;
  const isDeployingDifferentRevision =
    !!deployingRevision && deployingRevision.id !== currentRevision?.id;

  // Slots are per container and a replica runs `clusterConfig.size` containers.
  const desiredReplicaCount =
    deployment?.replicaState?.desiredReplicaCount ?? 0;
  const containersPerReplica = currentRevision?.clusterConfig?.size ?? 1;
  const totalSlots = _.filter(
    currentRevision?.resourceSlots,
    (slot): slot is typeof slot & { slotName: string } => !!slot.slotName,
  ).map((slot) => {
    const multiplier = containersPerReplica * desiredReplicaCount;
    const rawValue = String(slot.quantity);
    return {
      slotName: slot.slotName,
      value:
        slot.slotName === 'mem'
          ? String(
              (convertToBinaryUnit(rawValue, '')?.number ?? 0) * multiplier,
            )
          : String(_.round(parseFloat(rawValue) * multiplier, 4)),
    };
  });

  // Shared memory is allocated per container, beside the slots.
  const shmemPerContainer = _.find(
    currentRevision?.resourceConfig?.resourceOpts?.entries,
    (entry) => entry.name === 'shmem',
  )?.value;
  const totalShmem = shmemPerContainer
    ? convertToBinaryUnit(
        String(
          (convertToBinaryUnit(shmemPerContainer, '')?.number ?? 0) *
            containersPerReplica *
            desiredReplicaCount,
        ),
        'auto',
      )?.displayValue
    : undefined;
  const totalShmemText = totalShmem
    ? `(${t('resourcePreset.SharedMemory')} ${totalShmem})`
    : undefined;

  const totalItem: RevisionDetailItem | null =
    desiredReplicaCount > 0 && totalSlots.length > 0
      ? {
          key: 'resource-total',
          group: 'environmentAndResources',
          label: t('deployment.revisionSettings.TotalForReplicas', {
            replicaCount: desiredReplicaCount,
          }),
          searchText: [
            ...totalSlots.map((slot) =>
              [
                slot.slotName,
                mergedResourceSlots[slot.slotName]?.human_readable_name,
                formatSlotAmount(slot.slotName, slot.value),
              ].join(' '),
            ),
            totalShmemText,
            containersPerReplica > 1
              ? t('deployment.revisionSettings.ContainersPerReplica', {
                  containerCount: containersPerReplica,
                })
              : undefined,
          ].join(' '),
          children: (
            <BAIFlex direction="column" align="start" gap="xxs">
              <BAIFlex gap="sm" wrap="wrap">
                {totalSlots.map((slot) => (
                  <BAIResourceNumberWithIcon
                    key={slot.slotName}
                    type={slot.slotName}
                    value={slot.value}
                  />
                ))}
              </BAIFlex>
              {totalShmemText && (
                <Text color="secondary">{totalShmemText}</Text>
              )}
              {containersPerReplica > 1 && (
                <Text color="secondary">
                  {t('deployment.revisionSettings.ContainersPerReplica', {
                    containerCount: containersPerReplica,
                  })}
                </Text>
              )}
            </BAIFlex>
          ),
        }
      : null;

  return (
    <>
      {isDeployingDifferentRevision && (
        <Banner
          role="status"
          status="info"
          icon={<LoaderCircle className="bai-icon-spin" size="1em" />}
          style={{ marginBottom: token('--spacing-5') }}
          title={t('deployment.ApplyingRevision', {
            revisionNumber:
              deployingRevision.revisionNumber != null
                ? `#${deployingRevision.revisionNumber}`
                : deployingRevision.fieldId,
          })}
          endContent={
            <Button
              variant="secondary"
              label={t('deployment.ViewRevision')}
              onClick={() =>
                setDrawerState({
                  revisionFrgmt: deployingRevision,
                  status: 'deploying',
                  title: t('deployment.ApplyingRevisionDetail'),
                })
              }
            />
          }
        />
      )}
      {currentRevision ? (
        <BAIFlex direction="column" align="stretch" gap="md">
          <BAIFlex justify="between" align="start" gap="sm" wrap="wrap">
            <BAIFlex direction="column" align="start" gap="xxs">
              <BAIFlex gap="xs" align="center" wrap="wrap">
                <Heading level={5}>
                  {t('deployment.revisionSettings.CurrentRevisionNumber', {
                    revisionNumber: currentRevision.revisionNumber,
                  })}
                </Heading>
                <BAIId uuid={currentRevision.fieldId} />
              </BAIFlex>
              <BAIFlex gap="md" align="center" wrap="wrap">
                <BAIFlex gap="xxs" align="center">
                  <Text color="secondary">
                    <DeploymentRevisionSettingsSource
                      revisionFrgmt={currentRevision}
                    />
                  </Text>
                  {!currentRevision.revisionPresetId && (
                    <BAIQuestionIconWithTooltip
                      title={t(
                        'deployment.revisionSettings.SettingsSourceTooltip',
                      )}
                    />
                  )}
                </BAIFlex>
                {/* TODO(needs-backend): a revision has no `activatedAt`, so the
                    header shows when it was created, not applied (#12027). */}
                <Text color="secondary">
                  {`${t('general.CreatedAt')}: ${dayjs(currentRevision.createdAt).format('lll')}`}
                </Text>
              </BAIFlex>
            </BAIFlex>
            <BAIFlex gap="xs" align="center" wrap="wrap">
              <BAITextInput
                aria-label={t('deployment.revisionSettings.SearchSettings')}
                placeholder={t('deployment.revisionSettings.SearchSettings')}
                startIcon={Search}
                hasClear
                width={280}
                value={settingKeyword}
                onChange={setSettingKeyword}
              />
              <Button
                icon={<Pencil size="1em" />}
                label={t('deployment.revisionSettings.EditAll')}
                isDisabled={!!editDisabledReason}
                tooltip={editDisabledReason}
                clickAction={async () => onEditRevision(currentRevision)}
              />
            </BAIFlex>
          </BAIFlex>
          <DeploymentRevisionDetail
            revisionFrgmt={currentRevision}
            highlightKeyword={settingKeyword.trim()}
            renderItems={(items) => (
              <DeploymentRevisionSettingGroups
                keyword={settingKeyword}
                editDisabledReason={editDisabledReason}
                onEdit={(group) => onEditRevision(currentRevision, group)}
                items={items.flatMap((item) =>
                  item.key === 'resource-slots' && totalItem
                    ? [item, totalItem]
                    : [item],
                )}
              />
            )}
          />
        </BAIFlex>
      ) : !isDeployingDifferentRevision ? (
        <EmptyState title={t('deployment.NoCurrentRevisionDeployed')} />
      ) : null}
      <BAIUnmountAfterClose>
        <DeploymentRevisionDetailDrawer
          revisionFrgmt={drawerState?.revisionFrgmt}
          status={drawerState?.status}
          title={drawerState?.title}
          open={!!drawerState}
          onClose={() => setDrawerState(null)}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default DeploymentCurrentRevisionTab;
