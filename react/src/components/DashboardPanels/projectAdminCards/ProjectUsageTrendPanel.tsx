/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ScopedUsageTrend from '../../ScopedUsageTrend';
import { resolveCardScope } from '../cardScope';
import MemberCard, { NoProjectText } from '../memberCards/MemberCard';
import type { PanelComponentProps } from '../types';
import React from 'react';
import { useTranslation } from 'react-i18next';

/** The CPU and memory usage of the project's sessions over the last hour. */
const ProjectUsageTrendPanel: React.FC<PanelComponentProps> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const cardScope = resolveCardScope(scope);
  const projectId = cardScope?.kind === 'project' ? cardScope.projectId : null;
  return (
    <MemberCard
      title={t('session.usageTrend.Title')}
      tooltip={t('dashboard.card.ProjectUsageTrendTooltip')}
      fetchKey={fetchKey}
    >
      {(key) =>
        projectId ? (
          <ScopedUsageTrend
            scope={{ projectId }}
            fetchKey={key}
            throwsOnDenial
          />
        ) : (
          <NoProjectText />
        )
      }
    </MemberCard>
  );
};

export default ProjectUsageTrendPanel;
