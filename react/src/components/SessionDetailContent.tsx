/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SessionDetailContentFragment$key } from '../__generated__/SessionDetailContentFragment.graphql';
import { SessionDetailContentQuery } from '../__generated__/SessionDetailContentQuery.graphql';
import { convertToBinaryUnit } from '../helper';
import {
  parseSlotsToNumbers,
  selectAllocatedResource,
} from '../helper/sessionAllocatedResource';
import { getUnifiedSlotNameFromTag } from '../helper/unifiedAcceleratorSlot';
import {
  useCurrentUserInfo,
  useResourceSlotsDetails,
} from '../hooks/backendai';
import { useProjectPath } from '../hooks/useRouteScope';
import { ProjectContextOrNull } from '../types/projectContext';
import AstryxRouterLink from './AstryxRouterLink';
import EditableSessionName from './ComputeSessionNodeItems/EditableSessionName';
import SessionActionButtons from './ComputeSessionNodeItems/SessionActionButtons';
import SessionCurrentUsage from './ComputeSessionNodeItems/SessionCurrentUsage';
import SessionIdleChecks, {
  getRemainingSeconds,
} from './ComputeSessionNodeItems/SessionIdleChecks';
import SessionReservation from './ComputeSessionNodeItems/SessionReservation';
import SessionStatusBadge from './ComputeSessionNodeItems/SessionStatusBadge';
import SessionWaitingReason from './ComputeSessionNodeItems/SessionWaitingReason';
import FolderLink from './FolderLink';
import IdleCheckDescriptionModal from './IdleCheckDescriptionModal';
import { ResourceNumbersOfSession } from './ResourceNumbersOfSession';
import SessionSchedulingHistoryModal from './SessionSchedulingHistoryModal';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Token } from '@lablup/ui-common/Token';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAICard,
  BAIFlex,
  BAIIconWithTooltip,
  BAIImageNodeSimpleTagV2,
  BAILink,
  BAIMetadataList,
  BAISessionAgentIds,
  BAISessionClusterMode,
  BAISessionTypeToken,
  BAISkeleton,
  BAIText,
  INITIAL_FETCH_KEY,
  useToggle,
  useBAIBreakpoint,
  formatNumber,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { History, Info, CircleHelp, TriangleAlert } from 'lucide-react';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';
import { useLocation } from 'react-router-dom';

// The highlighter modal carries shiki; load it when the modal first opens.
const CodeHighlighterModal = React.lazy(() => import('./CodeHighlighterModal'));

const SessionDetailContent: React.FC<{
  id: string;
  sessionFrgmt?: SessionDetailContentFragment$key | null;
  fetchKey?: string;
  /**
   * Explicit project prop contract (ADR-0001, FR-3413): the project context
   * the PAGE decided on. Alert tier — with `null` (super-admin pages) the
   * "not in your project" comparison is suppressed entirely; with a non-null
   * project the alert renders exactly when the session belongs to a
   * different project. This component never reads the ambient current
   * project.
   */
  project: ProjectContextOrNull;
}> = ({ id, fetchKey, sessionFrgmt, project }) => {
  'use memo';
  const { t } = useTranslation();
  const { md } = useBAIBreakpoint();
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const location = useLocation();

  const [currentUser] = useCurrentUserInfo();
  const buildProjectPath = useProjectPath();

  const [openIdleCheckDescriptionModal, setOpenIdleCheckDescriptionModal] =
    useState<boolean>(false);
  const [openCodeHighlighterModal, { toggle: toggleOpenCodeHighlighterModal }] =
    useToggle(false);
  const [
    openSessionSchedulingHistoryModal,
    { toggle: toggleOpenSessionSchedulingHistoryModal },
  ] = useToggle(false);
  // TODO: Remove useLazyLoadQuery and use useRefetchableFragment instead of useFragment to fetch session data when deprecatedProjectId is removed.
  const { internalLoadedSession } = useLazyLoadQuery<SessionDetailContentQuery>(
    graphql`
      query SessionDetailContentQuery($id: UUID!) {
        internalLoadedSession: session(id: $id) {
          ...SessionDetailContentFragment
        }
      }
    `,
    {
      id,
    },
    {
      fetchPolicy:
        // Only use network when sessionFrgmt is not provided on initial fetch
        fetchKey === INITIAL_FETCH_KEY
          ? sessionFrgmt
            ? 'store-only'
            : 'store-and-network' // initial fetch
          : 'network-only',
      fetchKey: fetchKey,
    },
  );

  const session = useFragment(
    graphql`
      fragment SessionDetailContentFragment on Session {
        id
        entityId
        name
        sessionType
        state
        tag
        createdAt @required(action: NONE)
        terminatedAt
        project {
          entityId
        }
        user {
          entityId
          email
        }
        resourceGroup {
          name
        }
        resourceAllocation {
          requested {
            slotName
            quantity
          }
          used {
            slotName
            quantity
          }
        }
        mainKernelGroup {
          imageName
          startupCommand
          image {
            ...BAIImageNodeSimpleTagV2Fragment
          }
          vfolderMounts(limit: 100) {
            items {
              fieldId
              mountDestination
              vfolder {
                entityId
                name
              }
            }
          }
        }
        idleChecks(limit: 20) {
          items {
            expireAt
          }
        }
        dependencies {
          entityId
          name
        }

        ...SessionStatusBadgeFragment
        ...SessionActionButtonsFragment
        ...BAISessionTypeTokenFragment
        ...EditableSessionNameFragment
        ...SessionReservationFragment
        ...SessionIdleChecksNodeFragment
        ...BAISessionAgentIdsFragment
        ...BAISessionClusterModeFragment
        ...SessionCurrentUsageFragment
        ...SessionWaitingReasonFragment
      }
    `,
    (internalLoadedSession as SessionDetailContentFragment$key) || sessionFrgmt,
  );

  const imminentExpirationTime = _.min(
    _.filter(
      _.map(session?.idleChecks.items, (check) =>
        getRemainingSeconds(check.expireAt),
      ),
      (remaining): remaining is number => remaining !== null,
    ),
  );

  const resolvedProjectIdOfSession = session?.project?.entityId;

  // The allocation is the primary value; `ResourceNumbersOfSession` renders a
  // differing slot as `allocated / requested`. Here we only additionally
  // compute whether *any* slot differs, to flag the section label with a warning
  // icon.
  const hasOccupiedSlots = !_.isEmpty(
    parseSlotsToNumbers(session?.resourceAllocation.used),
  );
  // The unified-memory accelerator slot is auto-allocated and rendered as a
  // quantity-less chip (it is stripped from the numeric map by
  // `buildResourceWithUnifiedSlot`), so exclude it from the comparison to match
  // what is actually displayed.
  const unifiedSlotName = getUnifiedSlotNameFromTag(session?.tag) ?? '';
  const requestedSlotNumbers = _.omit(
    parseSlotsToNumbers(session?.resourceAllocation.requested),
    unifiedSlotName,
  ) as Record<string, number>;
  const occupiedSlotNumbers = _.omit(
    parseSlotsToNumbers(session?.resourceAllocation.used),
    unifiedSlotName,
  ) as Record<string, number>;
  // The slot value as the chips show it, so the label warning only fires on a
  // difference the user can actually see.
  const toDisplayed = (slotType: string, value: number) =>
    formatNumber(
      mergedResourceSlots?.[slotType]?.number_format.binary
        ? (convertToBinaryUnit(value.toString(), 'g')?.number ?? value)
        : value,
    );
  // Slot types whose allocated amount is *less* than what was requested — the
  // round-down case the `AllocatedLessThanRequested` warning label describes.
  // Only meaningful once the session is actually allocated (occupied_slots
  // present). Detection is directional (`occupied < requested`) to match the
  // directional label copy; the neutral per-chip `allocated / requested`
  // rendering (which fires on any difference) is computed inside
  // `ResourceNumbersOfSession` itself.
  const slotTypesAllocatedLessThanRequested = hasOccupiedSlots
    ? _.union(_.keys(requestedSlotNumbers), _.keys(occupiedSlotNumbers)).filter(
        (slotType) => {
          const occupied = occupiedSlotNumbers[slotType] ?? 0;
          const requested = requestedSlotNumbers[slotType] ?? 0;
          return (
            occupied < requested &&
            toDisplayed(slotType, occupied) !== toDisplayed(slotType, requested)
          );
        },
      )
    : [];
  const hasResourceAllocationDifference =
    slotTypesAllocatedLessThanRequested.length > 0;

  // The session page of the console the drawer is opened on.
  const sessionPagePath = buildProjectPath(`session/${session?.entityId}`);

  return session ? (
    <BAIFlex direction="column" gap={'lg'} align="stretch">
      {project !== null && resolvedProjectIdOfSession !== project.id && (
        <Banner
          role="alert"
          status="warning"
          title={t('session.NotInProject')}
        />
      )}
      {currentUser.uuid !== session?.user?.entityId && (
        <Banner
          role="alert"
          status="warning"
          title={t('session.AnotherUserSession')}
        />
      )}
      {imminentExpirationTime !== undefined &&
        imminentExpirationTime < 3600 && (
          <Banner
            role="alert"
            status="warning"
            title={t('session.IdleCheckExpirationWarning')}
          />
        )}
      <BAIFlex direction="column" gap={'sm'} align="stretch">
        <BAIFlex gap="sm" align="center" wrap="wrap">
          <EditableSessionName
            sessionFrgmt={session}
            level={3}
            dimmed={['TERMINATED', 'CANCELLED'].includes(session.state)}
            editable={!['TERMINATED', 'CANCELLED'].includes(session.state)}
          />
          <BAIFlex gap="xs" align="center">
            <SessionStatusBadge sessionFrgmt={session} />
            {/* `.bai-action-accent` restores the legacy link tint on this
                ghost button (see `backend.ai-ui/src/styles/actionAccent.css`). */}
            <IconButton
              className="bai-action-accent"
              variant="ghost"
              size="sm"
              icon={<History size="1em" />}
              label={t('session.SessionSchedulingHistory')}
              tooltip={t('session.SessionSchedulingHistory')}
              onClick={() => toggleOpenSessionSchedulingHistoryModal()}
            />
          </BAIFlex>
        </BAIFlex>
        <BAIFlex gap="xs" align="center" wrap="wrap">
          <Button
            variant="primary"
            label={t('session.OpenSessionPage')}
            href={sessionPagePath}
            as={AstryxRouterLink}
          />
          <SessionActionButtons showLabels sessionFrgmt={session} />
        </BAIFlex>
        {/* `user` is null for a deleted or unreadable owner. */}
        {session.user?.entityId !== currentUser.uuid && (
          <BAIFlex gap="xs">
            <BAIText type="secondary">{t('session.Owner')}</BAIText>
            <BAIText>{session.user?.email ?? '-'}</BAIText>
          </BAIFlex>
        )}
        <BAIFlex gap="xs">
          <BAIText type="secondary">{t('session.ElapsedTime')}</BAIText>
          <SessionReservation mode="simple-elapsed" sessionFrgmt={session} />
        </BAIFlex>
        {['PENDING', 'RESERVED', 'PREPARING', 'CREATING'].includes(
          session.state,
        ) ? (
          <Suspense fallback={<BAISkeleton />}>
            <SessionWaitingReason
              sessionFrgmt={session}
              fetchKey={fetchKey}
              sessionPagePath={sessionPagePath}
            />
          </Suspense>
        ) : (
          <SessionCurrentUsage sessionFrgmt={session} />
        )}

        {/* Dropped from the antd original: per-item `span`. JSX labels
            (warning triangle / help icon) split so the label stays a plain
            string and the icon affordance moves into the value cell (P2). */}
        <BAICard>
          <BAIMetadataList columns={md ? 2 : 1}>
            <MetadataListItem label={t('session.SessionId')}>
              <BAIText code copyable ellipsis={{ tooltip: true }}>
                {session.entityId}
              </BAIText>
            </MetadataListItem>
            <MetadataListItem label={t('session.SessionType')}>
              {/* The `<dd>` is `display: block`, so bare siblings align on the text
                  baseline (centres 4px apart); `BAIFlex` centres them (QA-FINDINGS Q-36). */}
              <BAIFlex gap="xs">
                <BAISessionTypeToken sessionFrgmt={session} />
                {/* QA-FINDINGS Q-37 — legacy `BAIButton type="link"`, so the
                    accent here is a straight parity restoration. */}
                {session.sessionType === 'BATCH' &&
                  session.mainKernelGroup?.startupCommand && (
                    <IconButton
                      className="bai-action-accent"
                      variant="ghost"
                      size="sm"
                      icon={<Info size="1em" />}
                      label={t('session.ViewStartupCommand')}
                      tooltip={t('session.ViewStartupCommand')}
                      onClick={() => toggleOpenCodeHighlighterModal()}
                    />
                  )}
              </BAIFlex>
            </MetadataListItem>
            <MetadataListItem label={t('session.launcher.Environments')}>
              {session.mainKernelGroup?.image ? (
                <BAIImageNodeSimpleTagV2
                  imageFrgmt={session.mainKernelGroup.image}
                />
              ) : (
                (session.mainKernelGroup?.imageName ?? '-')
              )}
            </MetadataListItem>
            <MetadataListItem label={t('session.launcher.MountedFolders')}>
              <BAIFlex gap="xs" wrap="wrap">
                {_.map(session.mainKernelGroup?.vfolderMounts.items, (mount) =>
                  mount.vfolder ? (
                    <FolderLink
                      key={mount.fieldId}
                      folderId={mount.vfolder.entityId}
                      folderName={mount.vfolder.name}
                    />
                  ) : (
                    <Token key={mount.fieldId} label={mount.mountDestination} />
                  ),
                )}
              </BAIFlex>
            </MetadataListItem>
            <MetadataListItem label={t('session.launcher.ResourceAllocation')}>
              <BAIFlex gap={'sm'} wrap="wrap" align="center">
                {hasResourceAllocationDifference && (
                  <BAIIconWithTooltip
                    content={t('session.AllocatedLessThanRequested')}
                    icon={
                      <TriangleAlert
                        size="1em"
                        style={{ color: 'var(--color-warning)' }}
                      />
                    }
                  />
                )}
                <Tooltip content={t('session.ResourceGroup')}>
                  <Token label={session.resourceGroup?.name ?? ''} />
                </Tooltip>
                <ResourceNumbersOfSession
                  {...selectAllocatedResource(
                    session.resourceAllocation.requested,
                    session.resourceAllocation.used,
                    session.tag,
                  )}
                  showDividers
                />
              </BAIFlex>
            </MetadataListItem>
            <MetadataListItem label={t('session.Agent')}>
              <BAISessionAgentIds sessionFrgmt={session} />
            </MetadataListItem>
            <MetadataListItem label={t('session.Reservation')}>
              <BAIFlex gap={'xs'} wrap={'wrap'}>
                <SessionReservation sessionFrgmt={session} />
              </BAIFlex>
            </MetadataListItem>
            <MetadataListItem label={t('session.ClusterMode')}>
              <BAISessionClusterMode sessionFrgmt={session} showSize />
            </MetadataListItem>
            {session.state === 'RUNNING' &&
            imminentExpirationTime !== undefined ? (
              <MetadataListItem label={t('session.ReclamationStatus')}>
                <BAIFlex gap="xxs" align="start">
                  <Suspense
                    fallback={<BAISkeleton variant="input" size="small" />}
                  >
                    <SessionIdleChecks
                      sessionNodeFrgmt={session}
                      direction={md ? 'row' : 'column'}
                    />
                  </Suspense>
                  {/* QA-FINDINGS Q-37 — recorded honestly: this one is NOT a
                      parity restoration. Legacy rendered a bare
                      `<QuestionCircleOutlined style={{cursor:'pointer'}}>` in the
                      Descriptions LABEL, at the label's inherited neutral colour,
                      so antd never tinted it either. It gets the accent anyway
                      because it is a real action affordance (opens
                      `IdleCheckDescriptionModal`) and it now sits in the drawer's
                      content column alongside the two ⓘ buttons above — leaving
                      one of three identical `size="sm"` ghost glyphs black while
                      the others are accent would read as an inconsistency rather
                      than a distinction. The report "세션 디테일 드로어에서 i 가
                      클릭 가능한지 인식하기 어렵네요" names this glyph class. */}
                  <IconButton
                    className="bai-action-accent"
                    variant="ghost"
                    size="sm"
                    icon={<CircleHelp size="1em" />}
                    label={t('button.ClickForMoreDetails')}
                    tooltip={t('button.ClickForMoreDetails')}
                    onClick={() => setOpenIdleCheckDescriptionModal(true)}
                  />
                </BAIFlex>
              </MetadataListItem>
            ) : null}
            {session.dependencies.length > 0 && (
              <MetadataListItem label={t('session.DependsOn')}>
                <BAIFlex gap="xs" wrap="wrap">
                  {_.map(session.dependencies, (dependency) => {
                    const searchParams = new URLSearchParams(location.search);
                    searchParams.set('sessionDetail', dependency.entityId);
                    return (
                      <BAILink
                        key={dependency.entityId}
                        type="hover"
                        to={{
                          pathname: location.pathname,
                          search: searchParams.toString(),
                        }}
                      >
                        {dependency.name}
                      </BAILink>
                    );
                  })}
                </BAIFlex>
              </MetadataListItem>
            )}
          </BAIMetadataList>
        </BAICard>
      </BAIFlex>
      <IdleCheckDescriptionModal
        open={openIdleCheckDescriptionModal}
        onCancel={() => setOpenIdleCheckDescriptionModal(false)}
      />
      {openCodeHighlighterModal && (
        <Suspense fallback={null}>
          <CodeHighlighterModal
            open={openCodeHighlighterModal}
            language="shell"
            content={session.mainKernelGroup?.startupCommand || ''}
            title={t('session.StartupCommand')}
            okText={t('button.Close')}
            onOk={toggleOpenCodeHighlighterModal}
            footer={(_originNode, { OkBtn }) => <OkBtn />}
            onCancel={toggleOpenCodeHighlighterModal}
          />
        </Suspense>
      )}
      <SessionSchedulingHistoryModal
        sessionId={session.entityId}
        open={openSessionSchedulingHistoryModal}
        onCancel={toggleOpenSessionSchedulingHistoryModal}
      />
    </BAIFlex>
  ) : (
    <Banner
      role="alert"
      status="error"
      title={t('session.SessionNotFound')}
      description={id}
    />
  );
};

export default SessionDetailContent;
