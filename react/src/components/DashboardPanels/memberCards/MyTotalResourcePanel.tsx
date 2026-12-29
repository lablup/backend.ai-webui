/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PanelComponentProps } from '../types';
import MemberCard, { NoProjectText, mineProjectId } from './MemberCard';
import { MyTotalResourceStatistics } from './MyTotalResourceStatistics';
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

// TODO(needs-backend): the memory in use under RAM and each accelerator had no v2 value:
// the metric presets read one session or one agent, not a user's total.
/** The viewer's used-vs-limit per slot across all resource groups, for the page's project. */
const MyTotalResourcePanel: React.FC<PanelComponentProps> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const projectId = mineProjectId(scope);
  return (
    <MemberCard
      title={t('webui.menu.MyResources')}
      tooltip={<Trans i18nKey="webui.menu.MyResourcesDescription" />}
      fetchKey={fetchKey}
      resetKeys={[projectId]}
    >
      {(key) =>
        !projectId ? (
          <NoProjectText />
        ) : (
          <MyTotalResourceStatistics projectId={projectId} fetchKey={key} />
        )
      }
    </MemberCard>
  );
};

export default MyTotalResourcePanel;
