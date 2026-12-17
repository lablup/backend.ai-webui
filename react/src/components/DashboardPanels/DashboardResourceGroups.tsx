/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DashboardResourceGroupsQuery } from '../../__generated__/DashboardResourceGroupsQuery.graphql';
import {
  type AllowedResourceGroups,
  defaultResourceGroupOf,
  resourceGroupScopeOf,
} from './dashboardScope';
import { offeredSlotsOf } from './memberCards/memberCardData';
import type { DashboardScope } from './types';
import type { BAIScopedResourceGroupSelectProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { createContext, use } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export interface DashboardResourceGroups extends AllowedResourceGroups {
  /** What a card without a saved resource group reads (UUID). */
  defaultResourceGroup: string | null;
  /** The name of `defaultResourceGroup`, for display. */
  defaultResourceGroupName: string | null;
  /** The names of the allowed groups by UUID, for display. */
  names?: Readonly<Record<string, string>>;
  /** The pickers' scope: the page's project, else the current domain. */
  scope: BAIScopedResourceGroupSelectProps['scope'];
  /** Slots the allowed groups offer (cpu and mem always); null when no capacity was read. */
  offeredSlots: ReadonlySet<string> | null;
}

export const DashboardResourceGroupsContext =
  createContext<DashboardResourceGroups | null>(null);

/** The page's allowed resource groups; `null` outside a dashboard board. */
export const useDashboardResourceGroups = () =>
  use(DashboardResourceGroupsContext);

const PAGE_SIZE = 100;

/**
 * Reads the resource groups the page's project (the superadmin page: the
 * current domain) may use, once per page, for every card's default and picker.
 * It never reads the header's current project or resource group (ADR 0027).
 */
export const DashboardResourceGroupsProvider: React.FC<{
  scope: DashboardScope;
  /** A new value fetches again instead of reusing a failed result. */
  fetchKey?: string;
  children: React.ReactNode;
}> = ({ scope, fetchKey, children }) => {
  'use memo';
  const hasScope = scope.kind !== 'mine' || !!scope.projectId;
  const pickerScope = resourceGroupScopeOf(scope);
  const data = useLazyLoadQuery<DashboardResourceGroupsQuery>(
    graphql`
      query DashboardResourceGroupsQuery(
        $scope: ResourceGroupScope!
        $limit: Int!
        $hasScope: Boolean!
      ) {
        scopedResourceGroups(
          scope: $scope
          orderBy: [{ name: ASC }]
          limit: $limit
        ) @include(if: $hasScope) @catch(to: RESULT) {
          totalCount
          items {
            entityId
            name
            resourceInfo {
              capacity {
                slotName
                quantity
              }
            }
          }
        }
      }
    `,
    { scope: pickerScope, limit: PAGE_SIZE, hasScope },
    { fetchPolicy: 'store-or-network', fetchKey },
  );
  const page = data.scopedResourceGroups?.ok
    ? data.scopedResourceGroups.value
    : null;
  const items = page?.items ?? [];
  const ids = items.map((item) => item.entityId);
  const offeredSets = _.compact(
    items.map((item) => offeredSlotsOf(item.resourceInfo.capacity)),
  );
  const offeredSlots = offeredSets.length
    ? new Set(offeredSets.flatMap((slots) => [...slots]))
    : null;
  // A failed read cannot rule a saved group out, so it keeps it.
  const allowed: AllowedResourceGroups = {
    ids,
    isComplete: hasScope ? !!page && page.totalCount <= ids.length : true,
  };
  const defaultResourceGroup = defaultResourceGroupOf(allowed);

  return (
    <DashboardResourceGroupsContext
      value={{
        ...allowed,
        defaultResourceGroup,
        defaultResourceGroupName:
          items.find((item) => item.entityId === defaultResourceGroup)?.name ??
          null,
        names: Object.fromEntries(
          items.map((item) => [item.entityId, item.name]),
        ),
        scope: pickerScope,
        offeredSlots,
      }}
    >
      {children}
    </DashboardResourceGroupsContext>
  );
};
