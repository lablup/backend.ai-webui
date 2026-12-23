/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceGroupTotalPanelQuery } from '../../../__generated__/ResourceGroupTotalPanelQuery.graphql';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import PanelSettingsHeaderControls from '../PanelSettingsHeaderControls';
import { PanelPermissionBoundary, readPrimary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import { Heading } from '@lablup/ui-common/Heading';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBoardItemErrorBoundary,
  BAIBoardItemTitle,
  BAIFlex,
  BAIIconWithTooltip,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISkeleton,
  ResourceStatistics,
  convertToNumber,
  processMemoryValue,
  useIsInBAIBoardItem,
  toResourceSlotAmount,
  resourceSlotUnit,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleHelp } from 'lucide-react';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type SlotQuantities = ReadonlyArray<{
  readonly slotName: string;
  readonly quantity: unknown;
}>;

const bySlot = (entries: SlotQuantities): Record<string, number> =>
  Object.fromEntries(
    entries.map((entry) => [entry.slotName, Number(entry.quantity) || 0]),
  );

const ResourceGroupTotal: React.FC<{
  resourceGroupId: string;
  fetchKey: string;
  displayType: 'used' | 'free';
}> = ({ resourceGroupId, fetchKey, displayType }) => {
  'use memo';
  const variables = { id: resourceGroupId };
  const deferredVariables = useDeferredValue(variables);
  const data = useLazyLoadQuery<ResourceGroupTotalPanelQuery>(
    graphql`
      query ResourceGroupTotalPanelQuery($id: UUID!) {
        resourceGroup(id: $id) @catch(to: RESULT) {
          resourceInfo {
            capacity {
              slotName
              quantity
            }
            used {
              slotName
              quantity
            }
            free {
              slotName
              quantity
            }
          }
        }
      }
    `,
    deferredVariables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const resourceSlotsDetails = useResourceSlotsDetails();
  const info = readPrimary(data.resourceGroup)?.resourceInfo;
  const capacity = bySlot(info?.capacity ?? []);
  const used = bySlot(info?.used ?? []);
  const free = bySlot(info?.free ?? []);
  const slots = resourceSlotsDetails?.resourceSlotsInRG;
  const entryOf = (key: string, convert: (value: number) => number) => ({
    used: {
      current: convert(used[key] ?? 0),
      total: convert(capacity[key] ?? 0),
    },
    free: {
      current: convert(free[key] ?? 0),
      total: convert(capacity[key] ?? 0),
    },
  });
  const cpuSlot = slots?.['cpu'];
  const memSlot = slots?.['mem'];
  const resourceData = {
    cpu: cpuSlot
      ? {
          ...entryOf('cpu', convertToNumber),
          metadata: {
            title: cpuSlot.human_readable_name,
            displayUnit: cpuSlot.display_unit,
          },
        }
      : null,
    memory: memSlot
      ? {
          ...entryOf('mem', (value) =>
            processMemoryValue(value, memSlot.display_unit),
          ),
          metadata: {
            title: memSlot.human_readable_name,
            displayUnit: memSlot.display_unit,
          },
        }
      : null,
    accelerators: _.filter(
      _.compact(
        _.map(_.omit(slots, ['cpu', 'mem']), (slot, key) =>
          slot
            ? {
                key,
                ...entryOf(key, (value) =>
                  toResourceSlotAmount(key, value, slots),
                ),
                metadata: {
                  title: slot.human_readable_name,
                  displayUnit: resourceSlotUnit(key, slots),
                },
              }
            : null,
        ),
      ),
      (item) => !!(item.used.current || item.used.total),
    ),
  };
  return (
    <BAIFlex direction="column" align="stretch" justify="center">
      <ResourceStatistics
        resourceData={resourceData}
        displayType={displayType}
        progressMode="normal"
      />
    </BAIFlex>
  );
};

/** The totals of the card's resource group, under one header with the card's picker. */
const ResourceGroupTotalPanel: React.FC<PanelComponentProps> = ({
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const isInBoard = useIsInBAIBoardItem();
  const [displayType, setDisplayType] = useState<'used' | 'free'>('used');
  const resourceGroup = vars.resourceGroup;
  return (
    <BAIBoardItemErrorBoundary
      // The failed state keeps the header picks, so a pick that broke the card can be undone.
      title={
        <BAIFlex align="center" gap="xs" wrap="wrap">
          <Heading level={5}>
            {t('webui.menu.TotalResourcesInResourceGroup')}
          </Heading>
          <PanelSettingsHeaderControls />
        </BAIFlex>
      }
      status="error"
      resetKeys={[fetchKey, resourceGroup]}
    >
      <BAIFlex direction="column" align="stretch">
        <BAIFlex
          direction="column"
          align="stretch"
          // On a board the board pads the item.
          style={
            isInBoard ? undefined : { paddingInline: token('--spacing-8') }
          }
        >
          <BAIBoardItemTitle
            title={
              <BAIFlex align="center" gap="xs" wrap="wrap">
                <Heading level={5}>
                  {t('webui.menu.TotalResourcesInResourceGroup')}
                </Heading>
                <BAIIconWithTooltip
                  icon={<CircleHelp size="1em" />}
                  content={t(
                    'webui.menu.TotalResourcesInResourceGroupDescription',
                  )}
                />
                <PanelSettingsHeaderControls />
              </BAIFlex>
            }
            extra={
              <BAISegmentedControl
                size="sm"
                aria-label={`${t('dashboard.Used')}/${t('dashboard.Free')}`}
                value={displayType}
                onChange={(value) =>
                  setDisplayType(value === 'free' ? 'free' : 'used')
                }
              >
                <BAISegmentedControlItem
                  value="used"
                  label={t('dashboard.Used')}
                />
                <BAISegmentedControlItem
                  value="free"
                  label={t('dashboard.Free')}
                />
              </BAISegmentedControl>
            }
          />
        </BAIFlex>
        {resourceGroup ? (
          <PanelPermissionBoundary resetKeys={[fetchKey, resourceGroup]}>
            <Suspense fallback={<BAISkeleton />}>
              <ResourceGroupTotal
                resourceGroupId={resourceGroup}
                fetchKey={fetchKey}
                displayType={displayType}
              />
            </Suspense>
          </PanelPermissionBoundary>
        ) : (
          <Text type="supporting">{t('dashboard.card.NoResourceGroup')}</Text>
        )}
      </BAIFlex>
    </BAIBoardItemErrorBoundary>
  );
};

export default ResourceGroupTotalPanel;
