/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import PanelFrame from '../../../../components/DashboardPanels/PanelFrame';
import type { ResourceTablePanelProps } from '../../../../components/DashboardPanels/ResourceTablePanel';
import { isClusterAuditScope } from '../../../../components/DashboardPanels/cards/AuditLogPanel';
import {
  auditLogClusterQuery,
  resolvePanelTitle,
  resourceRegistry,
} from '../../../../components/DashboardPanels/resourceRegistry';
import type { PanelDescriptor } from '../../../../components/DashboardPanels/types';
import { useAuditLogQueryScope } from '../../../../components/DashboardPanels/useAuditLogQueryScope';
import { useDashboardQueryScope } from '../../../../components/DashboardPanels/useDashboardFilters';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIFlex,
  BAIRowWrapWithDividers,
  BAISkeleton,
  BAIStatistic,
} from 'backend.ai-ui';
import React, { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { useLazyLoadQuery } from 'react-relay';

/**
 * Count stat panel in the same shell and stat layout as the built-in count
 * items: the board's title row with a
 * refresh button, left-aligned BAIStatistic rows. Same descriptor, registry and
 * query as the table panel — only the rendered selection differs.
 */
const ResourceCountPanel: React.FC<ResourceTablePanelProps> = ({
  descriptor,
  fetchKey,
  onEdit,
  onRemove,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const title = resolvePanelTitle(descriptor, t);

  return (
    <PanelFrame title={title} onEdit={onEdit} onRemove={onRemove}>
      <BAIFlex direction="row" wrap="wrap" gap="lg">
        <BAIRowWrapWithDividers style={{ paddingBlock: token('--spacing-4') }}>
          <Suspense fallback={<BAISkeleton />}>
            <ResourceCountContent
              key={`${descriptor.resourceType}:${JSON.stringify(descriptor.filter ?? null)}`}
              descriptor={descriptor}
              fetchKey={fetchKey}
            />
          </Suspense>
        </BAIRowWrapWithDividers>
      </BAIFlex>
    </PanelFrame>
  );
};

/** Suspending inner half — also the panel modal's live count preview. */
export const ResourceCountContent: React.FC<{
  descriptor: PanelDescriptor;
  fetchKey?: string;
}> = ({ descriptor, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const queryScope = useDashboardQueryScope();
  const auditScope = useAuditLogQueryScope(descriptor.resourceType);
  const config = resourceRegistry[descriptor.resourceType];

  // Offset mode with the minimum page — only `count` is consumed.
  const variables = config.buildVariables({
    filter: descriptor.filter ?? undefined,
    order: descriptor.order ?? config.defaultOrder,
    limit: 1,
    offset: 0,
    ...queryScope,
    auditScope,
    resourceGroups: descriptor.resourceGroups,
  });
  const deferredVariables = useDeferredValue(variables);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const data = useLazyLoadQuery(
    isClusterAuditScope(auditScope) ? auditLogClusterQuery : config.query,
    deferredVariables,
    {
      fetchPolicy: 'store-and-network',
      fetchKey: deferredFetchKey,
    },
  );
  const connection = config.selectConnection(data);

  // Sub-label = resource label, like the built-in count rows
  // (Interactive/Batch/... under the panel title).
  return (
    <BAIStatistic
      title={t(config.labelKey)}
      current={connection?.count ?? 0}
      progressMode="hidden"
    />
  );
};

export default ResourceCountPanel;
