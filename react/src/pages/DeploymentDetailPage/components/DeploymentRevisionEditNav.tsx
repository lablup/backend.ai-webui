/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { RevisionSettingGroup } from '../helper/revisionSettingsDiff';
import { Badge } from '@lablup/ui-common/Badge';
import { List, ListItem } from '@lablup/ui-common/List';
import React from 'react';
import { useTranslation } from 'react-i18next';

export type RevisionEditStep = RevisionSettingGroup | 'review';

interface DeploymentRevisionEditNavProps {
  steps: ReadonlyArray<{
    key: RevisionEditStep;
    label: string;
    changedCount: number;
  }>;
  activeStep: RevisionEditStep;
  onSelect: (step: RevisionEditStep) => void;
}

/** The settings editor's steps, each with the number of settings it changes. */
const DeploymentRevisionEditNav: React.FC<DeploymentRevisionEditNavProps> = ({
  steps,
  activeStep,
  onSelect,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <nav aria-label={t('deployment.editSettings.SettingSections')}>
      <List density="compact">
        {steps.map((step) => (
          <ListItem
            key={step.key}
            itemKey={step.key}
            label={step.label}
            isSelected={step.key === activeStep}
            endContent={
              step.changedCount > 0 ? (
                <Badge variant="warning" label={String(step.changedCount)} />
              ) : null
            }
            onClick={() => onSelect(step.key)}
          />
        ))}
      </List>
    </nav>
  );
};

export default DeploymentRevisionEditNav;
