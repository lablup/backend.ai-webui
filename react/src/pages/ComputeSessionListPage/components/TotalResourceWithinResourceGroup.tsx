/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { TotalResourceWithinResourceGroupQuery } from '../../../__generated__/TotalResourceWithinResourceGroupQuery.graphql';
import { readPrimary } from '../../../components/DashboardPanels/panelPermission';
import SharedResourceGroupSelectForCurrentProject from '../../../components/SharedResourceGroupSelectForCurrentProject';
import {
  useCurrentUserRole,
  useResourceSlotsDetails,
} from '../../../hooks/backendai';
import {
  useCurrentProjectValue,
  useCurrentResourceGroup,
} from '../../../hooks/useCurrentProject';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import { Heading } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBoardItemTitle,
  BAIFetchKeyButton,
  BAIFlex,
  BAIFlexProps,
  BAIIconWithTooltip,
  ResourceStatistics,
  convertToNumber,
  processMemoryValue,
  useControllableValue,
  useFetchKey,
  BAISegmentedControl,
  BAISegmentedControlItem,
  useIsInBAIBoardItem,
  toResourceSlotAmount,
  resourceSlotUnit,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleHelp } from 'lucide-react';
import { ReactNode, useDeferredValue, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface TotalResourceWithinResourceGroupProps extends BAIFlexProps {
  refetching?: boolean;
  /** Hides the card's own refresh button, for hosts that refresh it themselves. */
  hideRefreshButton?: boolean;
  displayType?: 'used' | 'free';
  onDisplayTypeChange?: (type: 'used' | 'free') => void;
  extra?: ReactNode;
  /** Fixes the resource group; without it the app's current group and a picker are used. */
  resourceGroupId?: string;
  /** Drops the title row, for a host that owns the card header and its resource group picker. */
  asSection?: boolean;
}

export const useIsAvailableTotalResourceWithinResourceGroup = () => {
  const loginConfig = useEffectiveLoginConfig();
  const userRole = useCurrentUserRole();
  const isHiddenAgents = !!loginConfig.hideAgents;

  // `resourceGroup` of the limits is `null` while the agents are hidden, which only a superadmin may still read.
  return userRole === 'superadmin' || !isHiddenAgents;
};

const TotalResourceWithinResourceGroup: React.FC<
  TotalResourceWithinResourceGroupProps
> = ({
  refetching,
  hideRefreshButton,
  extra,
  resourceGroupId,
  asSection,
  ...props
}) => {
  'use memo';
  const { t } = useTranslation();
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const currentProject = useCurrentProjectValue();
  const headerResourceGroup = useCurrentResourceGroup();
  const currentResourceGroupId = resourceGroupId ?? headerResourceGroup?.id;
  const deferredResourceGroupId = useDeferredValue(currentResourceGroupId);
  const { token } = useTheme();
  const isInBoard = useIsInBAIBoardItem();
  const [fetchKey, updateFetchKey] = useFetchKey();

  // The resource group's capacity and use are the sums over its agents, which
  // the API reads for the caller; they are `null` while the agents are hidden.
  const data = useLazyLoadQuery<TotalResourceWithinResourceGroupQuery>(
    graphql`
      query TotalResourceWithinResourceGroupQuery(
        $projectId: UUID!
        $resourceGroupId: UUID!
        $skip: Boolean!
      ) {
        effectiveResourceLimits(
          input: { projectId: $projectId, resourceGroupId: $resourceGroupId }
        ) @skip(if: $skip) @catch(to: RESULT) {
          breakdown {
            resourceGroup {
              capacity {
                slotName
                quantity
              }
              used {
                slotName
                quantity
              }
            }
          }
        }
      }
    `,
    {
      projectId: currentProject.id ?? '',
      resourceGroupId: deferredResourceGroupId ?? '',
      skip: !currentProject.id || !deferredResourceGroupId,
    },
    { fetchPolicy: 'network-only', fetchKey },
  );
  const resourceGroupUsage = readPrimary(data.effectiveResourceLimits)
    ?.breakdown.resourceGroup;

  const resourceSlotsDetails = useResourceSlotsDetails();
  const [displayType, setDisplayType] = useControllableValue<
    Exclude<TotalResourceWithinResourceGroupProps['displayType'], undefined>
  >(props, {
    defaultValue: 'free',
    valuePropName: 'displayType',
    trigger: 'onDisplayTypeChange',
    defaultValuePropName: 'defaultDisplayType',
  });

  const resourceData = (() => {
    const totalOccupiedSlots: Record<string, number> = _.fromPairs(
      _.map(resourceGroupUsage?.used, (entry) => [
        entry.slotName,
        _.toNumber(entry.quantity),
      ]),
    );
    const totalAvailableSlots: Record<string, number> = _.fromPairs(
      _.map(resourceGroupUsage?.capacity, (entry) => [
        entry.slotName,
        _.toNumber(entry.quantity),
      ]),
    );
    const freeOf = (key: string) =>
      (totalAvailableSlots[key] || 0) - (totalOccupiedSlots[key] || 0);

    const cpuSlot = resourceSlotsDetails?.resourceSlotsInRG?.['cpu'];
    const memSlot = resourceSlotsDetails?.resourceSlotsInRG?.['mem'];

    const cpuData = cpuSlot
      ? {
          used: {
            current: convertToNumber(totalOccupiedSlots['cpu'] || 0),
            total: convertToNumber(totalAvailableSlots['cpu'] || 0),
          },
          free: {
            current: convertToNumber(freeOf('cpu')),
            total: convertToNumber(totalAvailableSlots['cpu'] || 0),
          },
          metadata: {
            title: cpuSlot.human_readable_name,
            displayUnit: cpuSlot.display_unit,
          },
        }
      : null;

    const memoryData = memSlot
      ? {
          used: {
            current: processMemoryValue(
              totalOccupiedSlots['mem'] || 0,
              memSlot.display_unit,
            ),
            total: processMemoryValue(
              totalAvailableSlots['mem'] || 0,
              memSlot.display_unit,
            ),
          },
          free: {
            current: processMemoryValue(freeOf('mem'), memSlot.display_unit),
            total: processMemoryValue(
              totalAvailableSlots['mem'] || 0,
              memSlot.display_unit,
            ),
          },
          metadata: {
            title: memSlot.human_readable_name,
            displayUnit: memSlot.display_unit,
          },
        }
      : null;

    const accelerators = _.filter(
      _.compact(
        _.map(
          _.omit(resourceSlotsDetails?.resourceSlotsInRG, ['cpu', 'mem']),
          (resourceSlot, key) => {
            if (!resourceSlot) return null;

            const occupied = totalOccupiedSlots[key] || 0;
            const available = totalAvailableSlots[key] || 0;

            const slots = resourceSlotsDetails?.resourceSlotsInRG;
            const inUnit = (value: number) =>
              toResourceSlotAmount(key, value, slots);
            return {
              key,
              used: { current: inUnit(occupied), total: inUnit(available) },
              free: { current: inUnit(freeOf(key)), total: inUnit(available) },
              metadata: {
                title: resourceSlot.human_readable_name,
                displayUnit: resourceSlotUnit(key, slots),
              },
            };
          },
        ),
      ),
      (item) => !!(item.used.current || item.used.total),
    );

    return { cpu: cpuData, memory: memoryData, accelerators };
  })();

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      style={{
        // On a board the board pads the item.
        ...(isInBoard
          ? {}
          : {
              paddingBlock: token('--spacing-4'),
              paddingInline: token('--spacing-8'),
              flex: 1,
              // A narrow cell leaves no height to center in; the title still keeps its distance.
              rowGap: token('--spacing-4'),
            }),
        ...props.style,
      }}
      {..._.omit(props, [
        'style',
        'displayType',
        'defaultDisplayType',
        'onDisplayTypeChange',
      ])}
    >
      {asSection ? null : (
        // The same header row as the dashboard's card: title, help, picker.
        <BAIBoardItemTitle
          title={
            <BAIFlex gap="xs" wrap="wrap" align="center">
              <Heading level={5}>
                {t('webui.menu.TotalResourcesInResourceGroup')}
              </Heading>
              <BAIIconWithTooltip
                icon={<CircleHelp size="1em" />}
                content={t(
                  'webui.menu.TotalResourcesInResourceGroupDescription',
                )}
              />
              {resourceGroupId ? null : (
                <SharedResourceGroupSelectForCurrentProject
                  isLoading={currentResourceGroupId !== deferredResourceGroupId}
                />
              )}
            </BAIFlex>
          }
          extra={
            <BAIFlex gap="xs" wrap="wrap" align="center">
              {/* PILOT-DECISION: SegmentedControl.label is aria-only and required;
                composed from the two option labels to avoid new i18n keys. */}
              <BAISegmentedControl
                size="sm"
                aria-label={`${t('dashboard.Used')}/${t('dashboard.Free')}`}
                value={displayType}
                onChange={(v) =>
                  setDisplayType(
                    v as Exclude<
                      TotalResourceWithinResourceGroupProps['displayType'],
                      undefined
                    >,
                  )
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
              <BAIFetchKeyButton
                hidden={hideRefreshButton}
                size="small"
                loading={isPendingRefetch || refetching}
                value=""
                onChange={() => {
                  // Handle local refetching
                  startRefetchTransition(() => {
                    updateFetchKey();
                  });
                }}
                variant="link"
                color="default"
              />
              {extra}
            </BAIFlex>
          }
        />
      )}

      <BAIFlex
        direction="column"
        align="stretch"
        justify="center"
        style={{ flex: 1 }}
      >
        <ResourceStatistics
          resourceData={resourceData}
          displayType={displayType}
          progressMode="normal"
        />
      </BAIFlex>
    </BAIFlex>
  );
};

export default TotalResourceWithinResourceGroup;
