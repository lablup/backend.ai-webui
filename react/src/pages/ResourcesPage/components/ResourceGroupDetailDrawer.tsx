/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ResourceGroupDetailDrawerFragment$data,
  ResourceGroupDetailDrawerFragment$key,
} from '../../../__generated__/ResourceGroupDetailDrawerFragment.graphql';
import { ResourceGroupDetailDrawerQuery } from '../../../__generated__/ResourceGroupDetailDrawerQuery.graphql';
import { ResourceGroupDetailDrawerSettingModalQuery } from '../../../__generated__/ResourceGroupDetailDrawerSettingModalQuery.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { getSessionTypeLabel } from '../../../helper/sessionTypeLabel';
import type { SFTPProxyMapState } from '../../../hooks/useSFTPResourceGroups';
import ResourceGroupDefaultDeploymentOptionsPanel from './ResourceGroupDefaultDeploymentOptionsPanel';
import ResourceGroupDefaultSessionOptionsPanel from './ResourceGroupDefaultSessionOptionsPanel';
import type { ScalingGroupOpts } from './ResourceGroupList';
import ResourceGroupSettingModal from './ResourceGroupSettingModal';
import { SFTPStorageProxyTokens } from './SFTPStorageProxyFields';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tab } from '@lablup/ui-common/TabList';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIMetadataListItem,
  BAITabList,
  BAICard,
  BAIDrawer,
  type BAIDrawerProps,
  type BAIEntityLabel,
  BAIEntityLabelCell,
  BAIFetchKeyButton,
  BAIFlex,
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
import { isEmpty, map, toUpper } from 'lodash-es';
import { Check, Info, SquarePenIcon, X } from 'lucide-react';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  type PreloadedQuery,
  graphql,
  useFragment,
  useLazyLoadQuery,
  usePreloadedQuery,
  useQueryLoader,
} from 'react-relay';

type TabKey = 'defaultSessionOptions' | 'defaultDeploymentOptions';

// TODO(needs-backend): lablup/backend.ai#16371 `adminResourceGroupV2` has no `scheduler_opts`,
// which the edit form reads; started on the edit click (render-as-you-fetch).
const SettingModalQuery = graphql`
  query ResourceGroupDetailDrawerSettingModalQuery($name: String!) {
    scaling_group(name: $name) {
      ...ResourceGroupSettingModalFragment
    }
  }
`;

interface ResourceGroupDetailDrawerSettingModalProps {
  queryRef:
    | PreloadedQuery<ResourceGroupDetailDrawerSettingModalQuery>
    | null
    | undefined;
  open?: boolean;
  sftpProxyMap?: SFTPProxyMapState;
  onRequestClose: (success: boolean) => void;
  // Set by `BAIUnmountAfterClose`; the drawer releases the query in it.
  afterClose?: () => void;
}

const ResourceGroupDetailDrawerSettingModalContent: React.FC<
  Omit<ResourceGroupDetailDrawerSettingModalProps, 'queryRef'> & {
    queryRef: PreloadedQuery<ResourceGroupDetailDrawerSettingModalQuery>;
  }
> = ({ queryRef, onRequestClose, ...modalProps }) => {
  'use memo';
  const { scaling_group } =
    usePreloadedQuery<ResourceGroupDetailDrawerSettingModalQuery>(
      SettingModalQuery,
      queryRef,
    );

  // A null fragment puts the modal in create mode; close instead.
  const closeWhenMissing = useEffectEvent(() => {
    if (!scaling_group) {
      onRequestClose(false);
    }
  });
  useEffect(() => {
    closeWhenMissing();
  }, [scaling_group]);

  return scaling_group ? (
    <ResourceGroupSettingModal
      resourceGroupFrgmt={scaling_group}
      onRequestClose={onRequestClose}
      {...modalProps}
    />
  ) : null;
};

// Mounted by `BAIUnmountAfterClose` only while open, so with a loaded query,
// and kept through the close animation, during which the query is still live.
const ResourceGroupDetailDrawerSettingModal: React.FC<
  ResourceGroupDetailDrawerSettingModalProps
> = ({ queryRef, ...modalProps }) => {
  'use memo';
  return queryRef ? (
    <ResourceGroupDetailDrawerSettingModalContent
      queryRef={queryRef}
      {...modalProps}
    />
  ) : null;
};

const ResourceGroupDetailDrawerContent: React.FC<{
  resourceGroup: ResourceGroupDetailDrawerFragment$data;
  fetchKey: string;
  sftpProxyMap?: SFTPProxyMapState;
  onClickEdit: () => void;
  // The edit modal's data is in flight; the button shows it.
  isEditPending?: boolean;
  onEditLabels?: () => void;
  onLabelClick?: (label: BAIEntityLabel) => void;
}> = ({
  resourceGroup,
  fetchKey,
  sftpProxyMap,
  onClickEdit,
  isEditPending,
  onEditLabels,
  onLabelClick,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { md } = useBAIBreakpoint();
  const isLabelable = useIsLabelableEntityType('resource_group');
  const [activeTab, setActiveTab] = useState<TabKey>('defaultSessionOptions');
  const sessionOptionsTabRef = useRef<HTMLButtonElement>(null);
  const deploymentOptionsTabRef = useRef<HTMLButtonElement>(null);

  const resourceGroupName = resourceGroup.name;
  // TODO(needs-backend): lablup/backend.ai#16371 `ResourceGroup` has no `scheduler_opts`.
  const { scaling_group } = useLazyLoadQuery<ResourceGroupDetailDrawerQuery>(
    graphql`
      query ResourceGroupDetailDrawerQuery($name: String!) {
        scaling_group(name: $name) {
          scheduler_opts
        }
      }
    `,
    { name: resourceGroupName },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const schedulerOpts: Partial<ScalingGroupOpts> = JSON.parse(
    scaling_group?.scheduler_opts || '{}',
  );

  const renderBoolean = (value: boolean | null | undefined) =>
    value ? (
      <Check style={{ color: token('--color-success') }} size="1em" />
    ) : (
      <X style={{ color: token('--color-text-secondary') }} size="1em" />
    );

  return (
    <BAIFlex direction="column" gap="lg" align="stretch">
      <BAIFlex direction="column" gap="sm" align="stretch">
        <BAIFlex justify="between" align="start" gap="sm">
          <BAIFlex direction="column" align="start">
            <BAIText strong copyable size="2xl">
              {resourceGroup.name}
            </BAIText>
            {resourceGroup.metadata.description ? (
              <BAIText type="secondary">
                {resourceGroup.metadata.description}
              </BAIText>
            ) : null}
          </BAIFlex>
          <IconButton
            className="bai-action-accent"
            variant="secondary"
            icon={<SquarePenIcon aria-hidden />}
            label={t('resourceGroup.ModifyResourceGroup')}
            tooltip={t('resourceGroup.ModifyResourceGroup')}
            isLoading={isEditPending}
            onClick={onClickEdit}
          />
        </BAIFlex>
        <BAICard>
          <BAIMetadataList columns={md ? 2 : 1}>
            <BAIMetadataListItem label={t('resourceGroup.Active')}>
              <Token
                color={tokenColorForStatus(
                  'resourceGroup',
                  resourceGroup.status.isActive ? 'ACTIVE' : 'INACTIVE',
                )}
                label={
                  resourceGroup.status.isActive
                    ? t('general.Active')
                    : t('general.Inactive')
                }
              />
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('resourceGroup.Public')}>
              {renderBoolean(resourceGroup.status.isPublic)}
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('resourceGroup.Scheduler')}>
              {toUpper(resourceGroup.scheduler.type)}
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('resourceGroup.AllowedSessionTypes')}>
              {isEmpty(schedulerOpts.allowed_session_types) ? (
                '-'
              ) : (
                <BAIFlex wrap="wrap" gap="xs">
                  {map(schedulerOpts.allowed_session_types, (value) => (
                    <Token key={value} label={getSessionTypeLabel(t, value)} />
                  ))}
                </BAIFlex>
              )}
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('resourceGroup.PendingTimeout')}>
              {schedulerOpts.pending_timeout
                ? `${schedulerOpts.pending_timeout} ${t('resourceGroup.TimeoutSeconds')}`
                : t('general.Disabled')}
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('resourceGroup.RetriesToSkipDesc')}>
              {schedulerOpts.config?.num_retries_to_skip
                ? `${schedulerOpts.config.num_retries_to_skip} ${t('resourceGroup.RetriesToSkip')}`
                : '-'}
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('resourceGroup.AppProxyAddress')}>
              {resourceGroup.network.wsproxyAddr || '-'}
            </BAIMetadataListItem>
            {sftpProxyMap ? (
              <BAIMetadataListItem label={t('storageProxy.SFTPStorageProxies')}>
                <SFTPStorageProxyTokens
                  sftpProxyMap={sftpProxyMap}
                  groupName={resourceGroup.name}
                />
              </BAIMetadataListItem>
            ) : null}
            <BAIMetadataListItem label={t('general.CreatedAt')}>
              {resourceGroup.metadata.createdAt
                ? dayjs(resourceGroup.metadata.createdAt).format('lll')
                : '-'}
            </BAIMetadataListItem>
            {isLabelable && (
              <BAIMetadataListItem label={t('entityLabel.Labels')}>
                <BAIEntityLabelCell
                  entityLabelsFrgmt={resourceGroup.entityLabels}
                  onEdit={onEditLabels}
                  onLabelClick={onLabelClick}
                />
              </BAIMetadataListItem>
            )}
          </BAIMetadataList>
        </BAICard>
      </BAIFlex>
      <BAIFlex direction="column" gap="sm" align="stretch">
        <BAITabList
          hasDivider
          value={activeTab}
          onChange={(key) => setActiveTab(key as TabKey)}
        >
          <Tab
            ref={sessionOptionsTabRef}
            value="defaultSessionOptions"
            label={t('resourceGroup.DefaultSessionOptions')}
            endContent={
              <Text color="placeholder">
                <Info size="1em" aria-hidden />
              </Text>
            }
          />
          <Tab
            ref={deploymentOptionsTabRef}
            value="defaultDeploymentOptions"
            label={t('resourceGroup.DefaultDeploymentOptions')}
            endContent={
              <Text color="placeholder">
                <Info size="1em" aria-hidden />
              </Text>
            }
          />
        </BAITabList>
        {/* Outside the TabList, so the tab button itself gets aria-describedby. */}
        <Tooltip
          anchorRef={sessionOptionsTabRef}
          content={t('resourceGroup.DefaultSessionOptionsDesc')}
        />
        <Tooltip
          anchorRef={deploymentOptionsTabRef}
          content={t('resourceGroup.DefaultDeploymentOptionsDesc')}
        />
        <BAIErrorBoundary>
          <Suspense fallback={<BAISkeleton />}>
            {activeTab === 'defaultSessionOptions' ? (
              <ResourceGroupDefaultSessionOptionsPanel
                resourceGroupName={resourceGroupName}
                fetchKey={fetchKey}
              />
            ) : (
              <ResourceGroupDefaultDeploymentOptionsPanel
                resourceGroupName={resourceGroupName}
                fetchKey={fetchKey}
              />
            )}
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
  /** The list's read of the SFTP proxy map (superadmin only); never fetched here. */
  sftpProxyMap?: SFTPProxyMapState;
  onRequestClose?: () => void;
  /** Refetches the list query that owns `resourceGroupFrgmt`. */
  onRequestRefetch?: () => void;
  /** Opens the owner's label editor for this resource group. */
  onEditLabels?: () => void;
  onLabelClick?: (label: BAIEntityLabel) => void;
}

const ResourceGroupDetailDrawer: React.FC<ResourceGroupDetailDrawerProps> = ({
  resourceGroupFrgmt,
  sftpProxyMap,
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
        name
        status {
          isActive
          isPublic
        }
        metadata {
          description
          createdAt
        }
        network {
          wsproxyAddr
        }
        scheduler {
          type
        }
        entityLabels(limit: 100) {
          ...BAIEntityLabelTokensFragment
        }
      }
    `,
    resourceGroupFrgmt,
  );
  const resourceGroupName = resourceGroup?.name;
  const [fetchKey, updateFetchKey] = useUpdatableState('first');
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [
    settingModalQueryRef,
    loadSettingModalQuery,
    disposeSettingModalQuery,
  ] =
    useQueryLoader<ResourceGroupDetailDrawerSettingModalQuery>(
      SettingModalQuery,
    );
  const [isSettingModalOpen, setIsSettingModalOpen] = useState(false);
  // The modal mounts inside this transition, so React holds the drawer as is
  // (and `isPendingEdit` true) until the query answers; no Suspense needed.
  const [isPendingEdit, startEditTransition] = useTransition();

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
            sftpProxyMap={sftpProxyMap}
            isEditPending={isPendingEdit}
            onEditLabels={onEditLabels}
            onLabelClick={onLabelClick}
            onClickEdit={() => {
              if (!resourceGroupName) return;
              startEditTransition(() => {
                // `modify_scaling_group` returns only `ok`/`msg`, and the
                // form reads `initialValues` once at mount, so a cached
                // first render would stick.
                loadSettingModalQuery(
                  { name: resourceGroupName },
                  { fetchPolicy: 'network-only' },
                );
                setIsSettingModalOpen(true);
              });
            }}
          />
        ) : null}
      </Suspense>
      <BAIUnmountAfterClose>
        <ResourceGroupDetailDrawerSettingModal
          open={isSettingModalOpen && !!settingModalQueryRef}
          queryRef={settingModalQueryRef}
          sftpProxyMap={sftpProxyMap}
          onRequestClose={(success) => {
            setIsSettingModalOpen(false);
            if (success) {
              startRefetchTransition(() => updateFetchKey());
              onRequestRefetch?.();
            }
          }}
          // The modal still reads the query while it fades out.
          afterClose={disposeSettingModalQuery}
        />
      </BAIUnmountAfterClose>
    </BAIDrawer>
  );
};

export default ResourceGroupDetailDrawer;
