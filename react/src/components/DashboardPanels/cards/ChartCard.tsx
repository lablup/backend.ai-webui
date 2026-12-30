/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentUserInfo } from '../../../hooks/backendai';
import PanelFrame from '../PanelFrame';
import ResourceChartPanel from '../ResourceChartPanel';
import { cardScopeKind } from '../cardScope';
import { FailedCardTitle } from '../memberCards/MemberCard';
import { PanelPermissionBoundary } from '../panelPermission';
import type { PanelChart, PanelComponentProps, ResourceKey } from '../types';
import { BAIBoardItemErrorBoundary } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

/** A catalog card the custom-panel chart engine draws from a fixed source and chart; the page scope and the card's range do the rest. */
export const chartCard = (
  resourceType: ResourceKey,
  chart: PanelChart,
  titleKey: string,
): React.FC<PanelComponentProps> => {
  const ChartCard: React.FC<PanelComponentProps> = ({
    panel,
    fetchKey,
    vars,
    scope,
  }) => {
    const { t } = useTranslation();
    const [userInfo] = useCurrentUserInfo();
    // The session source reads a project or domain; the member board counts the viewer's own sessions.
    const filter =
      resourceType === 'session' && cardScopeKind(scope) === 'mine'
        ? `user_email == ${JSON.stringify(userInfo.email)}`
        : undefined;
    const title = t(titleKey);
    const retryKeys = [
      fetchKey,
      JSON.stringify(panel.settings ?? null),
      JSON.stringify(scope),
    ];
    return (
      <BAIBoardItemErrorBoundary
        title={<FailedCardTitle title={title} />}
        status="error"
        resetKeys={retryKeys}
      >
        <PanelPermissionBoundary
          resetKeys={retryKeys}
          frame={(body) => <PanelFrame title={title}>{body}</PanelFrame>}
        >
          <ResourceChartPanel
            descriptor={{
              resourceType,
              title,
              filter,
              chart,
              range: vars.range,
            }}
            fetchKey={fetchKey}
            refreshedAt={vars.refreshedAt}
            panelId={panel.id}
          />
        </PanelPermissionBoundary>
      </BAIBoardItemErrorBoundary>
    );
  };
  return ChartCard;
};
