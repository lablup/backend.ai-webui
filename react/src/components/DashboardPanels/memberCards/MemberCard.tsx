/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import PanelFrame from '../PanelFrame';
import PanelSettingsHeaderControls, {
  PanelHeaderSettingsContext,
} from '../PanelSettingsHeaderControls';
import { PanelPermissionBoundary } from '../panelPermission';
import type { DashboardScope } from '../types';
import { Heading } from '@lablup/ui-common/Heading';
import { Text } from '@lablup/ui-common/Text';
import { BAIBoardItemErrorBoundary, BAIFlex, BAISkeleton } from 'backend.ai-ui';
import React, { Suspense, use } from 'react';
import { useTranslation } from 'react-i18next';

/** The member page's project; member cards render nothing without one. */
export const mineProjectId = (scope: DashboardScope): string | null =>
  scope.kind === 'mine' ? scope.projectId : null;

interface MemberCardProps {
  title: string;
  tooltip?: React.ReactNode;
  extra?: React.ReactNode;
  /** The card's fetch key from the dashboard timer. */
  fetchKey: string;
  /** Values besides the fetch key whose change retries a failed card, such as its resource group. */
  resetKeys?: Array<unknown>;
  /** The card body, given the card's fetch key. */
  children: (fetchKey: string) => React.ReactNode;
}

/** The title of a failed card; it keeps the header picks, so a pick that broke the card can be undone. */
export const FailedCardTitle: React.FC<{ title: string }> = ({ title }) => (
  <BAIFlex align="center" gap="xs" wrap="wrap">
    <Heading level={5}>{title}</Heading>
    {use(PanelHeaderSettingsContext) ? <PanelSettingsHeaderControls /> : null}
  </BAIFlex>
);

/** A member card: the title stays up while the body loads or fails. */
const MemberCard: React.FC<MemberCardProps> = ({
  title,
  tooltip,
  extra,
  fetchKey,
  resetKeys = [],
  children,
}) => {
  const headerSettings = use(PanelHeaderSettingsContext);
  const retryKeys = [
    fetchKey,
    JSON.stringify(headerSettings?.effective ?? null),
    ...resetKeys,
  ];
  return (
    <BAIBoardItemErrorBoundary
      title={<FailedCardTitle title={title} />}
      status="error"
      resetKeys={retryKeys}
    >
      <PanelFrame title={title} tooltip={tooltip} extra={extra}>
        <PanelPermissionBoundary resetKeys={retryKeys}>
          <Suspense fallback={<BAISkeleton />}>{children(fetchKey)}</Suspense>
        </PanelPermissionBoundary>
      </PanelFrame>
    </BAIBoardItemErrorBoundary>
  );
};

/** Shown in a member card's body when the page has no project. */
export const NoProjectText: React.FC = () => {
  const { t } = useTranslation();
  return <Text type="supporting">{t('dashboard.card.NoProject')}</Text>;
};

export default MemberCard;
