/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ResourceGroupDetailDrawerFragment$data,
  ResourceGroupDetailDrawerFragment$key,
} from '../../../__generated__/ResourceGroupDetailDrawerFragment.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import ScopedNodeUsageTrend from '../../../components/ScopedNodeUsageTrend';
import ScopedUsageTrend from '../../../components/ScopedUsageTrend';
import { getSchedulingProfilePath } from '../../../helper/schedulingProfilePath';
import { getSessionTypeLabel } from '../../../helper/sessionTypeLabel';
import ResourceGroupDefaultSessionOptionsPanel from './ResourceGroupDefaultSessionOptionsPanel';
import ResourceGroupSettingModal from './ResourceGroupSettingModal';
import { Heading } from '@lablup/ui-common/Heading';
import { IconButton } from '@lablup/ui-common/IconButton';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICard,
  BAIDrawer,
  type BAIDrawerProps,
  type BAIEntityLabel,
  BAIEntityLabelCell,
  BAIFetchKeyButton,
  BAIFlex,
  BAILink,
  BAIMetadataList,
  BAISkeleton,
  BAIText,
  BAIUnmountAfterClose,
  tokenColorForStatus,
  useBAIBreakpoint,
  useIsLabelableEntityType,
  useUpdatableState,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Check, SquarePenIcon, X } from 'lucide-react';
import React, { Suspense, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const ResourceGroupDetailDrawerContent: React.FC<{
  resourceGroup: ResourceGroupDetailDrawerFragment$data;
  fetchKey: string;
  onClickEdit: () => void;
  onEditLabels?: () => void;
  onLabelClick?: (label: BAIEntityLabel) => void;
}> = ({ resourceGroup, fetchKey, onClickEdit, onEditLabels, onLabelClick }) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { md } = useBAIBreakpoint();
  const isLabelable = useIsLabelableEntityType('resource_group');

  const renderBoolean = (value: boolean | null | undefined) =>
    value ? (
      <Check style={{ color: token('--color-success') }} size="1em" />
    ) : (
      <X style={{ color: token('--color-text-secondary') }} size="1em" />
    );
  const schedulingProfile = resourceGroup.schedulingProfile;

  return (
    <BAIFlex direction="column" gap="lg" align="stretch">
      <BAIFlex direction="column" gap="sm" align="stretch">
        <BAIFlex justify="between" align="start" gap="sm">
          <BAIFlex direction="column" align="start">
            <BAIText strong copyable size="2xl">
              {resourceGroup.name}
            </BAIText>
            {resourceGroup.description ? (
              <BAIText type="secondary">{resourceGroup.description}</BAIText>
            ) : null}
          </BAIFlex>
          <IconButton
            className="bai-action-accent"
            variant="secondary"
            icon={<SquarePenIcon aria-hidden />}
            label={t('resourceGroup.ModifyResourceGroup')}
            tooltip={t('resourceGroup.ModifyResourceGroup')}
            onClick={onClickEdit}
          />
        </BAIFlex>
        <BAICard>
          <BAIMetadataList columns={md ? 2 : 1}>
            <MetadataListItem label={t('resourceGroup.Active')}>
              <Token
                color={tokenColorForStatus(
                  'resourceGroup',
                  resourceGroup.isActive ? 'ACTIVE' : 'INACTIVE',
                )}
                label={
                  resourceGroup.isActive
                    ? t('general.Active')
                    : t('general.Inactive')
                }
              />
            </MetadataListItem>
            <MetadataListItem label={t('resourceGroup.Public')}>
              {renderBoolean(resourceGroup.isPublic)}
            </MetadataListItem>
            <MetadataListItem label={t('resourceGroup.SchedulingProfile')}>
              {schedulingProfile ? (
                <BAIFlex wrap="wrap" gap="xs">
                  {`${schedulingProfile.name} (${_.toUpper(schedulingProfile.scheduler)})`}
                  <BAILink
                    to={getSchedulingProfilePath(
                      schedulingProfile.entityId,
                      'ordering',
                    )}
                  >
                    {t('schedulingProfile.ViewProfile')}
                  </BAILink>
                </BAIFlex>
              ) : (
                '-'
              )}
            </MetadataListItem>
            <MetadataListItem label={t('resourceGroup.AllowedSessionTypes')}>
              {_.isEmpty(resourceGroup.allowedSessionTypes) ? (
                '-'
              ) : (
                <BAIFlex wrap="wrap" gap="xs">
                  {_.map(resourceGroup.allowedSessionTypes, (value) => (
                    <Token key={value} label={getSessionTypeLabel(t, value)} />
                  ))}
                </BAIFlex>
              )}
            </MetadataListItem>
            <MetadataListItem label={t('resourceGroup.PendingTimeout')}>
              {schedulingProfile?.pendingTimeoutSeconds
                ? `${schedulingProfile.pendingTimeoutSeconds} ${t('resourceGroup.TimeoutSeconds')}`
                : t('general.Disabled')}
            </MetadataListItem>
            <MetadataListItem label={t('general.CreatedAt')}>
              {resourceGroup.createdAt
                ? dayjs(resourceGroup.createdAt).format('lll')
                : '-'}
            </MetadataListItem>
            {isLabelable && (
              <MetadataListItem label={t('entityLabel.Labels')}>
                <BAIEntityLabelCell
                  entityLabelsFrgmt={resourceGroup.entityLabels}
                  onEdit={onEditLabels}
                  onLabelClick={onLabelClick}
                />
              </MetadataListItem>
            )}
          </BAIMetadataList>
        </BAICard>
      </BAIFlex>
      <BAIFlex direction="column" gap="sm" align="stretch">
        <BAIFlex gap="sm" align="baseline">
          <Heading level={4}>{t('session.launcher.Node')}</Heading>
          <BAIText type="secondary">{t('session.usageTrend.LastHour')}</BAIText>
        </BAIFlex>
        <BAIErrorBoundary resetKeys={[fetchKey, resourceGroup.entityId]}>
          <Suspense fallback={<BAISkeleton />}>
            <ScopedNodeUsageTrend
              scope={{ resourceGroupId: resourceGroup.entityId }}
              fetchKey={fetchKey}
            />
          </Suspense>
        </BAIErrorBoundary>
      </BAIFlex>
      <BAIFlex direction="column" gap="sm" align="stretch">
        <BAIFlex gap="sm" align="baseline">
          <Heading level={4}>{t('webui.menu.Sessions')}</Heading>
          <BAIText type="secondary">{t('session.usageTrend.LastHour')}</BAIText>
        </BAIFlex>
        <BAIErrorBoundary resetKeys={[fetchKey, resourceGroup.entityId]}>
          <Suspense fallback={<BAISkeleton />}>
            <ScopedUsageTrend
              scope={{ resourceGroupId: resourceGroup.entityId }}
              fetchKey={fetchKey}
            />
          </Suspense>
        </BAIErrorBoundary>
      </BAIFlex>
      <BAIFlex direction="column" gap="sm" align="stretch">
        <Heading level={4}>{t('resourceGroup.DefaultSessionOptions')}</Heading>
        <BAIText type="secondary">
          {t('resourceGroup.DefaultSessionOptionsDesc')}
        </BAIText>
        <BAIErrorBoundary>
          <Suspense fallback={<BAISkeleton />}>
            <ResourceGroupDefaultSessionOptionsPanel
              resourceGroupId={resourceGroup.entityId}
              fetchKey={fetchKey}
            />
          </Suspense>
        </BAIErrorBoundary>
      </BAIFlex>
    </BAIFlex>
  );
};

interface ResourceGroupDetailDrawerProps extends Omit<
  BAIDrawerProps,
  'onClose' | 'title' | 'extra' | 'children'
> {
  resourceGroupFrgmt?: ResourceGroupDetailDrawerFragment$key | null;
  onRequestClose?: () => void;
  /** Refetches the list query that owns `resourceGroupFrgmt`. */
  onRequestRefetch?: () => void;
  /** Opens the owner's label editor for this resource group. */
  onEditLabels?: () => void;
  onLabelClick?: (label: BAIEntityLabel) => void;
}

const ResourceGroupDetailDrawer: React.FC<ResourceGroupDetailDrawerProps> = ({
  resourceGroupFrgmt,
  onRequestClose,
  onRequestRefetch,
  onEditLabels,
  onLabelClick,
  ...drawerProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const resourceGroup = useFragment(
    graphql`
      fragment ResourceGroupDetailDrawerFragment on ResourceGroup {
        entityId
        name
        description
        isActive
        isPublic
        createdAt
        allowedSessionTypes
        schedulingProfile {
          entityId
          name
          scheduler
          pendingTimeoutSeconds
        }
        entityLabels(orderBy: [{ key: ASC }], limit: 100) {
          ...BAIEntityLabelTokensFragment
        }
        ...ResourceGroupSettingModalFragment
      }
    `,
    resourceGroupFrgmt,
  );
  const [fetchKey, updateFetchKey] = useUpdatableState('first');
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [isSettingModalOpen, setIsSettingModalOpen] = useState(false);

  return (
    <BAIDrawer
      {...drawerProps}
      onClose={onRequestClose}
      side="end"
      size={800}
      title={t('resourceGroup.ResourceGroupInfo')}
      extra={
        <BAIFetchKeyButton
          loading={isPendingRefetch}
          value={fetchKey}
          onChange={(newFetchKey) => {
            startRefetchTransition(() => updateFetchKey(newFetchKey));
            onRequestRefetch?.();
          }}
        />
      }
    >
      <Suspense fallback={<BAISkeleton />}>
        {resourceGroup ? (
          <ResourceGroupDetailDrawerContent
            resourceGroup={resourceGroup}
            fetchKey={fetchKey}
            onEditLabels={onEditLabels}
            onLabelClick={onLabelClick}
            onClickEdit={() => setIsSettingModalOpen(true)}
          />
        ) : null}
      </Suspense>
      <BAIUnmountAfterClose>
        <ResourceGroupSettingModal
          open={isSettingModalOpen}
          resourceGroupFrgmt={resourceGroup}
          onRequestClose={(success) => {
            setIsSettingModalOpen(false);
            if (success) {
              startRefetchTransition(() => updateFetchKey());
              onRequestRefetch?.();
            }
          }}
        />
      </BAIUnmountAfterClose>
    </BAIDrawer>
  );
};

export default ResourceGroupDetailDrawer;
