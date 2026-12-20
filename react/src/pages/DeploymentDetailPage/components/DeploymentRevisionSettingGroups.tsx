/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  RevisionDetailGroup,
  RevisionDetailItem,
} from '../../../components/DeploymentRevisionDetail';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import {
  BAICard,
  BAIFlex,
  BAIMetadataList,
  BAIMetadataListItem,
  BAITextHighlighter,
  useBAIBreakpoint,
} from 'backend.ai-ui';
import { Pencil } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

type SettingGroup = Exclude<RevisionDetailGroup, 'revision'>;

const SETTING_GROUPS: ReadonlyArray<SettingGroup> = [
  'modelAndRuntime',
  'environmentAndResources',
  'healthCheckAndAdvanced',
];

interface DeploymentRevisionSettingGroupsProps {
  /** Rows of `DeploymentRevisionDetail`; `revision` rows are left to the caller. */
  items: ReadonlyArray<RevisionDetailItem>;
  /** Shows only the rows whose label or value contains it. */
  keyword: string;
  editDisabledReason?: string;
  onEdit: () => void;
}

/** A revision's settings in three titled groups, each with its own Edit. */
const DeploymentRevisionSettingGroups: React.FC<
  DeploymentRevisionSettingGroupsProps
> = ({ items, keyword, editDisabledReason, onEdit }) => {
  'use memo';
  const { t } = useTranslation();
  const screens = useBAIBreakpoint();

  const groupTitles: Record<SettingGroup, string> = {
    modelAndRuntime: t('deployment.step.ModelAndRuntime'),
    environmentAndResources: t(
      'deployment.revisionSettings.EnvironmentAndResources',
    ),
    healthCheckAndAdvanced: t(
      'deployment.revisionSettings.HealthCheckAndAdvanced',
    ),
  };

  const trimmedKeyword = keyword.trim();
  const valueText = (item: RevisionDetailItem) =>
    typeof item.children === 'string' || typeof item.children === 'number'
      ? String(item.children)
      : item.searchText;
  const matchesKeyword = (item: RevisionDetailItem) =>
    [item.label, valueText(item)].some((text) =>
      text?.toLowerCase().includes(trimmedKeyword.toLowerCase()),
    );

  const visibleGroups = SETTING_GROUPS.map((group) => ({
    group,
    items: items.filter((item) => item.group === group && matchesKeyword(item)),
  })).filter((entry) => entry.items.length > 0);

  if (visibleGroups.length === 0) {
    return (
      <EmptyState
        isCompact
        title={t('deployment.revisionSettings.NoMatchingSettings', {
          keyword: trimmedKeyword,
        })}
      />
    );
  }

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      {visibleGroups.map(({ group, items: groupItems }) => (
        <BAICard
          key={group}
          role="group"
          aria-label={groupTitles[group]}
          size="small"
          title={groupTitles[group]}
          extra={
            <Button
              size="sm"
              variant="ghost"
              icon={<Pencil size="1em" />}
              label={t('deployment.revisionSettings.EditGroup', {
                group: groupTitles[group],
              })}
              isDisabled={!!editDisabledReason}
              tooltip={editDisabledReason}
              onClick={onEdit}
            >
              {t('button.Edit')}
            </Button>
          }
        >
          <BAIMetadataList
            className="deployment-revision-detail-metadata"
            columns={screens.md ? 2 : 1}
            label={{ position: 'start', width: screens.md ? 160 : 120 }}
          >
            {groupItems.map((item) => (
              <BAIMetadataListItem
                key={item.key}
                label={
                  <BAITextHighlighter keyword={trimmedKeyword}>
                    {item.label}
                  </BAITextHighlighter>
                }
              >
                {typeof item.children === 'string' ||
                typeof item.children === 'number' ? (
                  <BAITextHighlighter keyword={trimmedKeyword}>
                    {String(item.children)}
                  </BAITextHighlighter>
                ) : (
                  item.children
                )}
              </BAIMetadataListItem>
            ))}
          </BAIMetadataList>
        </BAICard>
      ))}
    </BAIFlex>
  );
};

export default DeploymentRevisionSettingGroups;
