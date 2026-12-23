/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingProfileDetailPageQuery } from '../../__generated__/SchedulingProfileDetailPageQuery.graphql';
import BAIErrorBoundary, {
  ErrorWithGraphQL,
} from '../../components/BAIErrorBoundary';
import type { SchedulingProfileCategory } from '../../helper/schedulingProfilePath';
import { useTabQuerySnapshot, useWebUINavigate } from '../../hooks';
import SchedulingProfileCreateModal from '../SchedulerPage/components/SchedulingProfileCreateModal';
import SchedulingDeploymentDefaultSettings from './components/SchedulingDeploymentDefaultSettings';
import SchedulingFairShareSettings from './components/SchedulingFairShareSettings';
import SchedulingOrderingSettings from './components/SchedulingOrderingSettings';
import SchedulingPlacementSettings from './components/SchedulingPlacementSettings';
import SchedulingPreemptionSettings from './components/SchedulingPreemptionSettings';
import SchedulingProfileResourceGroups from './components/SchedulingProfileResourceGroups';
import SchedulingSessionDefaultSettings from './components/SchedulingSessionDefaultSettings';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Heading } from '@lablup/ui-common/Heading';
import { Icon } from '@lablup/ui-common/Icon';
import { Layout, LayoutContent, LayoutPanel } from '@lablup/ui-common/Layout';
import { List, ListItem } from '@lablup/ui-common/List';
import {
  BAICard,
  BAIFlex,
  BAISkeleton,
  BAIUnmountAfterClose,
  isValidUUID,
  useBAIBreakpoint,
  useToggle,
} from 'backend.ai-ui';
import type { GraphQLFormattedError } from 'graphql';
import * as _ from 'lodash-es';
import { ArrowLeft, ChevronRight, CopyIcon, TriangleAlert } from 'lucide-react';
import { parseAsStringLiteral } from 'nuqs';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { useLocation, useParams } from 'react-router-dom';

const CATEGORIES = [
  { key: 'ordering', labelKey: 'schedulingProfile.OrderingAndRetry' },
  { key: 'placement', labelKey: 'schedulingProfile.Placement' },
  { key: 'session', labelKey: 'schedulingProfile.SessionDefaults' },
  { key: 'preemption', labelKey: 'schedulingProfile.Preemption' },
  { key: 'fairShare', labelKey: 'schedulingProfile.FairShare' },
  { key: 'deployment', labelKey: 'schedulingProfile.DeploymentDefaults' },
  { key: 'resourceGroups', labelKey: 'schedulingProfile.ResourceGroups' },
] as const satisfies ReadonlyArray<{
  key: SchedulingProfileCategory;
  labelKey: string;
}>;

const tabParser = parseAsStringLiteral(
  CATEGORIES.map((category) => category.key),
).withDefault('ordering');

const NAV_PANEL_WIDTH = 220;

const SchedulingProfileDetailPage: React.FC = () => {
  'use memo';
  const { profileId = '' } = useParams<{ profileId: string }>();

  return isValidUUID(profileId.toLowerCase()) ? (
    <SchedulingProfileDetail key={profileId} profileId={profileId} />
  ) : (
    <SchedulingProfileNotFound />
  );
};

export default SchedulingProfileDetailPage;

const SchedulingProfileDetail: React.FC<{ profileId: string }> = ({
  profileId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const { search } = useLocation();
  const { md } = useBAIBreakpoint();
  const isNarrow = !md;
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser);
  const [isCloneOpen, { toggle: toggleClone }] = useToggle(false);
  // Below `md` the rail and the pane are a drill-down (ADR 0020 section 6):
  // without a `tab` in the URL the category list is on screen.
  const isListView = isNarrow && !new URLSearchParams(search).has('tab');
  const [editingTab, setEditingTab] = useState<string | null>(null);

  const { schedulingProfile: result } =
    useLazyLoadQuery<SchedulingProfileDetailPageQuery>(
      graphql`
        query SchedulingProfileDetailPageQuery($id: UUID!) {
          schedulingProfile(id: $id) @catch {
            name
            ...SchedulingOrderingSettingsFragment
            ...SchedulingPlacementSettingsFragment
            ...SchedulingSessionDefaultSettingsFragment
            ...SchedulingPreemptionSettingsFragment
            ...SchedulingFairShareSettingsFragment
            ...SchedulingDeploymentDefaultSettingsFragment
            ...SchedulingProfileCreateModalFragment
          }
        }
      `,
      { id: profileId },
      { fetchPolicy: 'store-and-network' },
    );

  if (!result.ok) {
    const errors = result.errors as ReadonlyArray<GraphQLFormattedError>;
    const isMissing = errors.every((error) =>
      String(error?.extensions?.code).endsWith('_not-found'),
    );
    if (isMissing) return <SchedulingProfileNotFound />;
    const error: ErrorWithGraphQL = new Error(
      _.map(errors, 'message').join('; '),
    );
    error.errors = errors;
    throw error;
  }
  const profile = result.value;
  if (!profile) return <SchedulingProfileNotFound />;

  // Leaving the category (its form asks first) ends the edit.
  if (editingTab !== null && (editingTab !== currentTab || isListView)) {
    setEditingTab(null);
  }
  const editing =
    editingTab === currentTab
      ? { profileId, onClose: () => setEditingTab(null) }
      : undefined;

  const categoryLabel = t(
    _.find(CATEGORIES, { key: currentTab })?.labelKey ?? CATEGORIES[0].labelKey,
  );
  // The default category has no state of its own, and a stored empty query
  // string would leave it out of the URL.
  const selectCategory = (key: string) => {
    if (key === currentTab && !isListView) return;
    if (key === tabParser.defaultValue) {
      webuiNavigate({ search: `?tab=${key}` });
    } else {
      onTabChange(key);
    }
  };

  const categoryList = (
    <List density="spacious">
      {_.map(CATEGORIES, (category) => (
        <ListItem
          key={category.key}
          label={t(category.labelKey)}
          endContent={
            isNarrow ? (
              <Icon icon={ChevronRight} size="sm" color="secondary" />
            ) : undefined
          }
          isSelected={!isNarrow && currentTab === category.key}
          onClick={() => selectCategory(category.key)}
        />
      ))}
    </List>
  );

  const categoryPane = (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFlex gap="xs" justify="between">
        <BAIFlex gap="xs">
          {isNarrow ? (
            <Button
              label={t('webui.menu.GoBack')}
              variant="ghost"
              size="sm"
              isIconOnly
              icon={<Icon icon={ArrowLeft} size="sm" />}
              onClick={() => webuiNavigate({ search: '' })}
            />
          ) : null}
          <Heading level={5}>{categoryLabel}</Heading>
        </BAIFlex>
        {currentTab !== 'resourceGroups' && !editing ? (
          <Button
            variant="primary"
            label={t('button.Edit')}
            onClick={() => {
              // With the category in the URL, a narrow screen keeps the form.
              const params = new URLSearchParams(search);
              if (!params.has('tab')) {
                params.set('tab', currentTab);
                webuiNavigate({ search: `?${params}` }, { replace: true });
              }
              setEditingTab(currentTab);
            }}
          />
        ) : null}
      </BAIFlex>
      {currentTab === 'ordering' && (
        <SchedulingOrderingSettings
          schedulingProfileFrgmt={profile}
          editing={editing}
        />
      )}
      {currentTab === 'placement' && (
        <SchedulingPlacementSettings
          schedulingProfileFrgmt={profile}
          editing={editing}
        />
      )}
      {currentTab === 'session' && (
        <SchedulingSessionDefaultSettings
          schedulingProfileFrgmt={profile}
          editing={editing}
        />
      )}
      {currentTab === 'preemption' && (
        <SchedulingPreemptionSettings
          schedulingProfileFrgmt={profile}
          editing={editing}
        />
      )}
      {currentTab === 'fairShare' && (
        <SchedulingFairShareSettings
          schedulingProfileFrgmt={profile}
          editing={editing}
        />
      )}
      {currentTab === 'deployment' && (
        <SchedulingDeploymentDefaultSettings
          schedulingProfileFrgmt={profile}
          editing={editing}
        />
      )}
      {currentTab === 'resourceGroups' && (
        <BAIErrorBoundary>
          <Suspense fallback={<BAISkeleton />}>
            <SchedulingProfileResourceGroups schedulingProfileId={profileId} />
          </Suspense>
        </BAIErrorBoundary>
      )}
    </BAIFlex>
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFlex justify="between" gap="sm">
        <Heading level={3}>{profile.name}</Heading>
        <Button
          label={t('button.Clone')}
          icon={<Icon icon={CopyIcon} size="sm" />}
          onClick={toggleClone}
        />
      </BAIFlex>
      <BAICard>
        {/* One tree for every width: a change of width keeps the form mounted. */}
        <Layout
          height="auto"
          padding={0}
          start={
            isNarrow ? undefined : (
              <LayoutPanel
                hasDivider
                padding={0}
                width={NAV_PANEL_WIDTH}
                isScrollable={false}
                role="navigation"
                label={t('schedulingProfile.Categories')}
              >
                {categoryList}
              </LayoutPanel>
            )
          }
          content={
            <LayoutContent padding={6} isScrollable={false}>
              {isListView ? categoryList : categoryPane}
            </LayoutContent>
          }
        />
      </BAICard>
      <BAIUnmountAfterClose>
        <SchedulingProfileCreateModal
          open={isCloneOpen}
          sourceProfileFrgmt={profile}
          onRequestClose={toggleClone}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

const SchedulingProfileNotFound: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();

  return (
    <EmptyState
      icon={<TriangleAlert size={48} />}
      title={t('schedulingProfile.NotFound')}
      actions={
        <Button
          variant="primary"
          label={t('schedulingProfile.BackToScheduler')}
          onClick={() => webuiNavigate('/admin/scheduler')}
        />
      }
    />
  );
};
