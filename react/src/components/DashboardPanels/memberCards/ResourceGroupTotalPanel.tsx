/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceGroupTotalPanelQuery } from '../../../__generated__/ResourceGroupTotalPanelQuery.graphql';
import { useCurrentUserRole } from '../../../hooks/backendai';
import TotalResourceWithinResourceGroup from '../../TotalResourceWithinResourceGroup';
import PanelSettingsHeaderControls from '../PanelSettingsHeaderControls';
import { PanelPermissionBoundary } from '../panelPermission';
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
  useIsInBAIBoardItem,
  BAIRefreshFailureNotice,
  useIsRefreshFailed,
} from 'backend.ai-ui';
import { CircleHelp } from 'lucide-react';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const resourceGroupTotalPanelQuery = graphql`
  query ResourceGroupTotalPanelQuery(
    $resourceGroup: String
    $isSuperAdmin: Boolean!
  ) {
    ...TotalResourceWithinResourceGroupFragment
      @arguments(resourceGroup: $resourceGroup, isSuperAdmin: $isSuperAdmin)
  }
`;

const ResourceGroupTotal: React.FC<{
  resourceGroup: string;
  fetchKey: string;
  isRefetching: boolean;
  displayType: 'used' | 'free';
}> = ({ resourceGroup, fetchKey, isRefetching, displayType }) => {
  const isSuperAdmin = useCurrentUserRole() === 'superadmin';
  const variables = {
    resourceGroup,
    isSuperAdmin,
  };
  const deferredVariables = useDeferredValue(variables);
  const queryRef = useLazyLoadQuery<ResourceGroupTotalPanelQuery>(
    resourceGroupTotalPanelQuery,
    deferredVariables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  if (
    useIsRefreshFailed<ResourceGroupTotalPanelQuery>(
      resourceGroupTotalPanelQuery,
      deferredVariables,
    )
  ) {
    return <BAIRefreshFailureNotice isContentHidden />;
  }
  return (
    <TotalResourceWithinResourceGroup
      queryRef={queryRef}
      resourceGroup={deferredVariables.resourceGroup}
      refetching={isRefetching || deferredVariables !== variables}
      hideRefreshButton
      asSection
      displayType={displayType}
    />
  );
};

/** The totals of the card's resource group, under one header with the card's picker. */
const ResourceGroupTotalPanel: React.FC<PanelComponentProps> = ({
  vars,
  fetchKey,
  isRefetching,
}) => {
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
                resourceGroup={resourceGroup}
                fetchKey={fetchKey}
                isRefetching={isRefetching}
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
