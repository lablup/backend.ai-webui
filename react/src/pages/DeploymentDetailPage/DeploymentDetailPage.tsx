/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddRevisionModalPresetCountQuery } from '../../__generated__/DeploymentAddRevisionModalPresetCountQuery.graphql';
import type { DeploymentAddRevisionModal_revisionSource$key } from '../../__generated__/DeploymentAddRevisionModal_revisionSource.graphql';
import { DeploymentDetailPageQuery } from '../../__generated__/DeploymentDetailPageQuery.graphql';
import BAIErrorBoundary, {
  ErrorWithGraphQL,
} from '../../components/BAIErrorBoundary';
import DeploymentRevisionDetailDrawer from '../../components/DeploymentRevisionDetailDrawer';
import type { DeploymentCreatedLocationState } from '../../components/DeploymentSettingModal';
import { useTabQuerySnapshot, useWebUINavigate } from '../../hooks';
import { useCurrentUserInfo } from '../../hooks/backendai';
import { useCurrentProjectValue } from '../../hooks/useCurrentProject';
import { useIsProjectAgnosticPage } from '../../hooks/useIsProjectAgnosticPage';
import {
  useActiveProjectName,
  useProjectPath,
  useRouteScope,
} from '../../hooks/useRouteScope';
import { useEffectiveLoginConfig } from '../../hooks/useWebUIConfig';
import {
  getPathFromMenuKey,
  useWebUIMenuItems,
} from '../../hooks/useWebUIMenuItems';
import { toProjectContext } from '../../types/projectContext';
import { WebMCPDeploymentDetailTools } from '../DeploymentListPage/components/WebMCPDeploymentTools';
import './DeploymentDetailPage.css';
import DeploymentAccessTokensCard from './components/DeploymentAccessTokensCard';
import DeploymentAddRevisionModal, {
  DeploymentAddRevisionQuery,
  type DeploymentAddRevisionModalCreatedRevision,
} from './components/DeploymentAddRevisionModal';
import DeploymentAutoScalingCard from './components/DeploymentAutoScalingCard';
import DeploymentBasicInfoCard from './components/DeploymentBasicInfoCard';
import DeploymentEventsCard from './components/DeploymentEventsCard';
import DeploymentHeaderActions from './components/DeploymentHeaderActions';
import DeploymentMetricsCard from './components/DeploymentMetricsCard';
import DeploymentRecentReplicasCard from './components/DeploymentRecentReplicasCard';
import DeploymentReplicasCard from './components/DeploymentReplicasCard';
import DeploymentRevisionCard from './components/DeploymentRevisionCard';
import DeploymentStartupDiagnosisCard from './components/DeploymentStartupDiagnosisCard';
import DeploymentSummaryCard from './components/DeploymentSummaryCard';
import SwitchToProjectButton from './components/SwitchToProjectButton';
import type { RevisionSettingGroup } from './helper/revisionSettingsDiff';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { Code } from '@lablup/ui-common/Code';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Heading } from '@lablup/ui-common/Heading';
import { HStack, StackItem } from '@lablup/ui-common/Stack';
import { Tab } from '@lablup/ui-common/TabList';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import * as stylex from '@stylexjs/stylex';
import {
  BAIButton,
  BAIDeploymentStatus,
  BAIDeploymentStatusBadge,
  BAIFlex,
  BAIModal,
  BAISkeleton,
  BAITabList,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  isDeploymentInStoppedCategory,
  toGlobalId,
  useFetchKey,
  useToggle,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import type { GraphQLFormattedError } from 'graphql';
import { BotMessageSquareIcon, PlusIcon, TriangleAlert } from 'lucide-react';
import { parseAsStringLiteral } from 'nuqs';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useQueryLoader } from 'react-relay';
import { useLocation, useParams } from 'react-router-dom';

// Poll interval (ms) for refreshing the page query while a revision rollout is
// in progress, so the deployment state moves off the "applying" banner once the
// rollout settles.
const REVISION_ROLLOUT_POLL_INTERVAL = 5000;
// The summary and the banners read the page query, so it is polled outside a rollout too.
const PAGE_POLL_INTERVAL = 15_000;

const tabParser = parseAsStringLiteral([
  'events',
  'revision',
  'monitoring',
  'auto-scaling',
  'access-tokens',
  'basic-info',
]).withDefault('events');
type DeploymentDetailTab = (typeof tabParser)['defaultValue'];

// Section hashes older links carry (`bai-agent`, the Chat token selector).
const TAB_BY_HASH: Record<string, DeploymentDetailTab> = {
  '#revisions': 'revision',
  '#access-tokens': 'access-tokens',
};

// The Events tab's 2:1 split: bases and grow factors share the ratio, so the
// row splits 2:1 exactly and stacks (events first) below 980px (ADR 0020 R2).
const eventsTabStyles = stylex.create({
  events: { flex: '2 1 640px', minWidth: 0 },
  replicas: { flex: '1 1 320px', minWidth: 0 },
});

const currentMinute = () => dayjs().startOf('minute').toISOString();

// The banner's Troubleshoot button lands here, on the Events tab.
const STARTUP_DIAGNOSIS_HASH = '#startup-diagnosis';

const scrollSectionIntoView = (el: HTMLElement | null) => {
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// An attribute, not a class: React rewrites `class` on re-render but leaves
// attributes it does not render alone. `pending` while the page settles (it
// carries the scroll margin), `active` while the CSS plays the highlight.
const SECTION_ARRIVAL_ATTR = 'data-deployment-arrival';
// The sections above load their own data after the page commits and grow,
// pushing the target down. Scrolling on each change restarts the smooth scroll
// mid-way, so wait until the layout has been still for SECTION_SETTLE_MS, then
// scroll once and highlight when that scroll ends. The user taking over the
// scroll skips straight to the highlight.
const SECTION_SETTLE_MS = 300;
const SECTION_FOLLOW_MAX_MS = 10_000;
// `scrollend` is missing in older Safari and never fires when nothing moves.
const SECTION_SCROLL_END_FALLBACK_MS = 1000;
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'];

const scrollToSectionWhenSettled = (
  section: HTMLElement,
  onArrived: () => void,
): (() => void) => {
  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  let scrollEndTimer: ReturnType<typeof setTimeout> | undefined;
  const stopWaiting = () => {
    observer.disconnect();
    clearTimeout(settleTimer);
    clearTimeout(maxTimer);
    USER_SCROLL_EVENTS.forEach((type) =>
      window.removeEventListener(type, onUserScroll, true),
    );
  };
  const stopScrolling = () => {
    clearTimeout(scrollEndTimer);
    document.removeEventListener('scrollend', arrive, true);
  };
  const arrive = () => {
    stopScrolling();
    onArrived();
  };
  const onUserScroll = () => {
    stopWaiting();
    arrive();
  };
  const scrollOnce = () => {
    stopWaiting();
    document.addEventListener('scrollend', arrive, { capture: true });
    scrollEndTimer = setTimeout(arrive, SECTION_SCROLL_END_FALLBACK_MS);
    scrollSectionIntoView(section);
  };
  const restartSettleTimer = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(scrollOnce, SECTION_SETTLE_MS);
  };
  // Fires once on observe, which starts the first settle window.
  const observer = new ResizeObserver(restartSettleTimer);
  observer.observe(section.parentElement ?? section);
  const maxTimer = setTimeout(scrollOnce, SECTION_FOLLOW_MAX_MS);
  USER_SCROLL_EVENTS.forEach((type) =>
    window.addEventListener(type, onUserScroll, {
      capture: true,
      passive: true,
    }),
  );
  return () => {
    stopWaiting();
    stopScrolling();
  };
};

const DeploymentDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { token } = useTheme();
  const [currentUser] = useCurrentUserInfo();
  const webuiNavigate = useWebUINavigate();
  const loginConfig = useEffectiveLoginConfig();
  const currentProject = useCurrentProjectValue();
  // This shared page serves three URL spaces
  // (/project/:projectName/deployments/:deploymentId,
  // /admin/deployments/:deploymentId and
  // /project/:projectName/admin/deployments/:deploymentId — see routes.tsx).
  // Per ADR-0001 the PAGE decides the project context: on the
  // project-agnostic (global admin) URL space there is no ambient project
  // (`null` — no mismatch alert, no switch-project shortcut, and the
  // Add-revision CTA is not suppressed); elsewhere the narrowed ambient
  // project keeps today's behavior exactly.
  const isProjectAgnosticPage = useIsProjectAgnosticPage();
  const pageProject = isProjectAgnosticPage
    ? null
    : toProjectContext(currentProject);
  const buildProjectPath = useProjectPath();
  // Opens the Chat of the console this page is in (#11726).
  const routeScope = useRouteScope();
  const isChatBlocked = !!loginConfig.blockList?.includes(
    routeScope === 'project' ? 'chat' : 'admin-chat',
  );

  const { deploymentId: deploymentIdParam } = useParams<{
    deploymentId: string;
  }>();
  const deploymentId = deploymentIdParam ?? '';
  const deploymentGlobalId = toGlobalId('ModelDeployment', deploymentId);

  const {
    currentTab: tabInUrl,
    onTabChange,
    tabSearch,
  } = useTabQuerySnapshot(tabParser);
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  // Query variable for "tokens still valid". Whole minutes: a suspended first
  // render drops this state, and a new value per retry would refetch forever.
  const [now, setNow] = useState(currentMinute);
  const [fetchKey, updateFetchKey] = useFetchKey();
  const [revisionFetchKey, updateRevisionFetchKey] = useFetchKey();
  const [replicaFetchKey, updateReplicaFetchKey] = useFetchKey();
  // Bumped by a press of the header's refresh button, for the open tab's list.
  const [tabRefreshKey, updateTabRefreshKey] = useFetchKey();
  const [
    addRevisionOpen,
    { setLeft: closeAddRevision, setRight: showAddRevision },
  ] = useToggle(false);
  const [presetCountQueryRef, loadPresetCount, disposePresetCount] =
    useQueryLoader<DeploymentAddRevisionModalPresetCountQuery>(
      DeploymentAddRevisionQuery,
    );
  // Lifted here so the "Private deployment" alert can open the same
  // create-access-token modal that DeploymentAccessTokensCard owns — the alert
  // CTA and the section's "+" button share one flow.
  const [
    createAccessTokenOpen,
    { setLeft: closeCreateAccessToken, setRight: openCreateAccessToken },
  ] = useToggle(false);

  const revisionsSectionRef = useRef<HTMLDivElement>(null);
  const accessTokensSectionRef = useRef<HTMLDivElement>(null);
  const startupDiagnosisSectionRef = useRef<HTMLDivElement>(null);

  // A section hash picks the tab while the URL names none, then the section
  // is scrolled into view (the Chat token selector lands on `#access-tokens`).
  const location = useLocation();
  const { hash } = location;
  const hashTab = new URLSearchParams(location.search).has('tab')
    ? undefined
    : TAB_BY_HASH[hash];
  const currentTab = hashTab ?? tabInUrl;
  // Leaving the Access Tokens tab unmounts the create modal; its open flag goes with it.
  const [tabAtLastRender, setTabAtLastRender] = useState(currentTab);
  if (tabAtLastRender !== currentTab) {
    setTabAtLastRender(currentTab);
    if (tabAtLastRender === 'access-tokens') closeCreateAccessToken();
  }
  // Name the hash's tab in the URL, so its table state is kept under that tab.
  const nameTabInUrl = useEffectEvent((tab: DeploymentDetailTab) => {
    const search = new URLSearchParams(location.search);
    search.set('tab', tab);
    webuiNavigate(
      { ...location, search: `?${search}` },
      { replace: true, state: location.state },
    );
  });
  useEffect(() => {
    if (hashTab) nameTabInUrl(hashTab);
  }, [hashTab]);
  // Set by DeploymentSettingModal on create, for that deployment only; the flag
  // is dropped from history so a reload does not show the prompt again.
  const createdState = location.state as DeploymentCreatedLocationState | null;
  const [firstRevisionPromptFor, setFirstRevisionPromptFor] = useState<
    string | null
  >(() => (createdState?.offerFirstRevision ? deploymentId : null));
  useEffect(() => {
    if (createdState?.offerFirstRevision) {
      const { offerFirstRevision: _, ...restState } = createdState;
      webuiNavigate(location, {
        replace: true,
        state: Object.keys(restState).length > 0 ? restState : null,
      });
    }
  }, [createdState, location, webuiNavigate]);
  const findHashSection = useEffectEvent(() => {
    // To make another section deep-linkable, add a `#hash → section ref` entry.
    const sectionRefByHash: Record<string, { current: HTMLDivElement | null }> =
      {
        '#revisions': revisionsSectionRef,
        '#access-tokens': accessTokensSectionRef,
        [STARTUP_DIAGNOSIS_HASH]: startupDiagnosisSectionRef,
      };
    return sectionRefByHash[hash]?.current ?? null;
  });
  // Pressing Troubleshoot again, already on its hash, scrolls back to the card.
  const [troubleshootCount, setTroubleshootCount] = useState(0);
  useEffect(() => {
    const section = findHashSection();
    if (!section) return;
    const clearArrival = () => section.removeAttribute(SECTION_ARRIVAL_ATTR);
    // Both events bubble from the card's children (spinners, skeletons).
    const onAnimationEnd = (e: AnimationEvent) => {
      if (e.target === section) clearArrival();
    };
    section.setAttribute(SECTION_ARRIVAL_ATTR, 'pending');
    const stopFollowing = scrollToSectionWhenSettled(section, () =>
      section.setAttribute(SECTION_ARRIVAL_ATTR, 'active'),
    );
    section.addEventListener('animationend', onAnimationEnd);
    section.addEventListener('animationcancel', onAnimationEnd);
    return () => {
      stopFollowing();
      section.removeEventListener('animationend', onAnimationEnd);
      section.removeEventListener('animationcancel', onAnimationEnd);
      clearArrival();
    };
  }, [hash, troubleshootCount, deploymentId]);

  // Fragment ref of the revision just created via the Add Revision modal.
  // When set, its detail drawer opens automatically so the user can confirm
  // the configuration that was actually persisted (FR-3005) — notably fields
  // like "Initial Delay" that the form prefills but does not echo back.
  const [createdRevisionFrgmt, setCreatedRevisionFrgmt] =
    useState<DeploymentAddRevisionModalCreatedRevision | null>(null);
  // The revision the settings editor starts from, and the group it opens on
  // (`openAddRevisionFrom`).
  const [addRevisionSourceFrgmt, setAddRevisionSourceFrgmt] =
    useState<DeploymentAddRevisionModal_revisionSource$key | null>(null);
  const [addRevisionInitialGroup, setAddRevisionInitialGroup] =
    useState<RevisionSettingGroup>();

  const { deployment: deploymentResult } =
    useLazyLoadQuery<DeploymentDetailPageQuery>(
      graphql`
        query DeploymentDetailPageQuery($deploymentId: ID!, $now: DateTime!) {
          # @catch turns a partial-success response (e.g. RBAC denial that
          # comes back as { deployment: null, errors: [...] }) into a
          # Result<T, unknown> we can inspect inline: permission errors
          # render the "deleted or no permission" UI below; other errors
          # bubble up to the surrounding BAIErrorBoundary by re-throwing.
          deployment(id: $deploymentId) @catch {
            id
            metadata {
              name
              status
              projectId
              projectV2 {
                basicInfo {
                  name
                }
              }
            }
            networkAccess {
              openToPublic
              endpointUrl
            }
            replicaState {
              desiredReplicaCount
            }
            runningReplicas: replicas(filter: { status: { equals: RUNNING } }) {
              count
            }
            accessTokens {
              count
            }
            currentRevision {
              id
              fieldId
              revisionNumber
            }
            deployingRevision {
              id
              fieldId
              revisionNumber
            }
            creator {
              basicInfo {
                email
              }
            }
            ...DeploymentAddRevisionModal_deployment
            ...DeploymentHeaderActions_deployment
            ...DeploymentSummaryCard_deployment @arguments(now: $now)
            ...DeploymentRecentReplicasCard_deployment
            ...DeploymentBasicInfoCard_deployment
            ...DeploymentRevisionCard_deployment
            ...DeploymentReplicasCard_deployment
            ...DeploymentAccessTokensCard_deployment
            ...DeploymentAutoScalingCard_deployment
          }
        }
      `,
      {
        deploymentId: deploymentGlobalId,
        now,
      },
      {
        fetchKey,
        fetchPolicy:
          fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
      },
    );

  if (!deploymentResult.ok) {
    // The manager returns a partial-success GraphQL response for RBAC
    // denials ("Insufficient permission ... lacks permission read on ...")
    // and for deleted deployments. Treat both as "user can't see this
    // deployment" and render the inaccessible UI inline. Anything else
    // (schema errors, network-mapped server errors surfacing as field
    // errors, etc.) is a real bug — re-throw so the outer BAIErrorBoundary
    // gets it.
    const errors =
      deploymentResult.errors as ReadonlyArray<GraphQLFormattedError>;
    const isInaccessible = errors.some((error) =>
      /Insufficient permission/i.test(error?.message ?? ''),
    );
    if (isInaccessible) {
      return <DeploymentInaccessibleResult />;
    }
    const messages = errors
      .map((error) => error?.message ?? '')
      .filter(Boolean);
    const error: ErrorWithGraphQL = new Error(
      messages.join('; ') || 'DeploymentDetailPageQuery failed.',
    );
    error.errors = errors;
    throw error;
  }

  // `value` is typed as `T | null | undefined` because `@catch` does not
  // require non-null. The manager always returns either a populated object
  // or an error, so the non-null assertion is safe — and if the invariant
  // ever breaks, the resulting null-access TypeError propagates to the
  // outer BAIErrorBoundary anyway.
  const deployment = deploymentResult.value!;

  const deploymentName = deployment.metadata.name;
  const deploymentStatus = deployment.metadata.status as BAIDeploymentStatus;
  const isDeploymentReady = deploymentStatus === 'READY';
  // The deployment belongs to a different project than the currently
  // selected one — surface a project-mismatch alert (with a switch shortcut)
  // and suppress the "add revision" call-to-action below, which the user
  // cannot act on without switching projects anyway.
  const deploymentProjectId = deployment.metadata.projectId ?? null;
  const deploymentProjectName =
    deployment.metadata.projectV2?.basicInfo.name ?? null;
  const isProjectMismatch =
    pageProject !== null &&
    !!deploymentProjectId &&
    deploymentProjectId !== pageProject.id;
  // Hide the "no revision" warning while a first revision is being applied —
  // the rollout is in flight, the user already knows about it from the
  // "Applying revision …" Alert in the Configuration section, and the
  // warning would otherwise contradict that state.
  const hasNoRevision =
    !deployment.currentRevision && !deployment.deployingRevision;
  // A different revision is rolling out: the header's refresh button polls the
  // page query while this is true, whichever tab is open.
  const isDeployingDifferentRevision =
    !!deployment.deployingRevision &&
    deployment.deployingRevision.id !== deployment.currentRevision?.id;
  const hasEndpointUrl = !!deployment.networkAccess.endpointUrl;
  const hasAccessTokens = (deployment.accessTokens?.count ?? 0) > 0;
  const isDeploymentDestroying =
    isDeploymentInStoppedCategory(deploymentStatus);
  // Shared by the "no revision" banner and the post-create prompt.
  const canOfferFirstRevision =
    hasNoRevision && !isProjectMismatch && !isDeploymentDestroying;
  if (firstRevisionPromptFor && !canOfferFirstRevision) {
    setFirstRevisionPromptFor(null);
  }
  const hasNoDesiredReplicas =
    (deployment.replicaState?.desiredReplicaCount ?? 0) === 0;
  const hasNoRunningReplicas =
    !hasNoDesiredReplicas && (deployment.runningReplicas?.count ?? 0) === 0;
  const hasNoActiveReplicas = hasNoDesiredReplicas || hasNoRunningReplicas;
  const startingRevision =
    deployment.deployingRevision ?? deployment.currentRevision;
  const showsStartupDiagnosis =
    hasNoRunningReplicas && !!startingRevision && !isDeploymentDestroying;
  // The private-deployment alert prompts the user to create a token so the
  // endpoint is actually reachable. Suppress it when the endpoint has not
  // been issued yet (creating a token would be premature) or when the user
  // has already created at least one token.
  const isPrivateDeployment =
    deployment.networkAccess.openToPublic === false &&
    !isDeploymentDestroying &&
    hasEndpointUrl &&
    !hasAccessTokens;

  const creatorEmail = deployment.creator?.basicInfo?.email ?? null;
  const isOwnedByCurrentUser =
    !creatorEmail || creatorEmail === currentUser.email;

  // The reason IS the flag (FR-3679): `undefined` enables, a string disables
  // and names why, so "disabled with no reason" cannot be expressed.
  const addRevisionDisabledReason = isDeploymentDestroying
    ? t('deployment.DeploymentStopped')
    : isProjectMismatch
      ? t('deployment.AddRevisionDisabledProjectMismatch')
      : undefined;
  // Kept identical to the Access Tokens card's Create guard
  // (DeploymentAccessTokensCard) — both open CreateAccessTokenModal.
  const createAccessTokenDisabledReason = isDeploymentDestroying
    ? t('deployment.DeploymentStopped')
    : !isOwnedByCurrentUser
      ? t('deployment.accessToken.OnlyOwnerCanManage')
      : !hasEndpointUrl
        ? t('deployment.accessToken.EndpointNotIssuedYet')
        : undefined;

  // Call inside a transition (a button's `action`, a modal's `onOk`): the modal
  // suspends on the count, which would blank the page outside one.
  const openAddRevision = async () => {
    loadPresetCount({}, { fetchPolicy: 'network-only' });
    showAddRevision();
  };

  const handleRefetch = () => {
    startRefetchTransition(() => {
      setNow(currentMinute());
      updateFetchKey();
    });
  };
  // A press also reads the open tab's list again; a poll tick only the page query.
  const handleHeaderRefetch = (info?: { isAuto: boolean }) => {
    startRefetchTransition(() => {
      setNow(currentMinute());
      updateFetchKey();
      if (!info?.isAuto) {
        updateRevisionFetchKey();
        updateReplicaFetchKey();
        updateTabRefreshKey();
      }
    });
  };

  const handleAddRevisionRequestClose = (
    success?: boolean,
    createdRevision?: DeploymentAddRevisionModalCreatedRevision | null,
  ) => {
    closeAddRevision();
    disposePresetCount();
    setAddRevisionSourceFrgmt(null);
    setAddRevisionInitialGroup(undefined);
    if (success) {
      // Open the detail drawer for the revision that was just created so the
      // user immediately sees the persisted configuration (FR-3005). The
      // mutation response carries the full revision fragment, so the drawer
      // can render from the Relay store without waiting on the refetch.
      if (createdRevision) {
        setCreatedRevisionFrgmt(createdRevision);
      }
      startRefetchTransition(() => {
        updateFetchKey();
        updateRevisionFetchKey();
        // A new revision spawns new replicas — refresh the replicas list so
        // they appear immediately instead of waiting for the next manual
        // refresh or a tab re-mount.
        updateReplicaFetchKey();
      });
      if (currentTab !== 'revision') onTabChange('revision');
    }
  };

  // Every "start from this revision" entry (diagnosis card, Revision tab Edit) comes here.
  const openAddRevisionFrom = (
    source: DeploymentAddRevisionModal_revisionSource$key,
    group?: RevisionSettingGroup,
  ) => {
    // Called from a button's action, so in a transition (ADR 0053).
    setAddRevisionSourceFrgmt(source);
    setAddRevisionInitialGroup(group);
    void openAddRevision();
  };

  const cannotUseModelServiceAlert = () => {
    if (hasNoDesiredReplicas) {
      return (
        <Banner
          role="alert"
          status="warning"
          title={t('deployment.NoDesiredReplicas')}
        />
      );
    }
    if (hasNoRunningReplicas) {
      return (
        <Banner
          role="alert"
          status="warning"
          title={t('deployment.NoRunningReplicas')}
          endContent={
            showsStartupDiagnosis && (
              <Button
                variant="primary"
                label={t('deployment.startupDiagnosis.Troubleshoot')}
                onClick={() => {
                  setTroubleshootCount((count) => count + 1);
                  // The Events tab comes back with its own search and page; a
                  // press on the card itself adds no history entry.
                  webuiNavigate(
                    {
                      search:
                        currentTab === 'events'
                          ? location.search
                          : tabSearch('events'),
                      hash: STARTUP_DIAGNOSIS_HASH,
                    },
                    {
                      replace:
                        currentTab === 'events' &&
                        hash === STARTUP_DIAGNOSIS_HASH,
                    },
                  );
                }}
              />
            )
          }
        />
      );
    }
  };

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <WebMCPDeploymentDetailTools
        deployment={{
          id: deploymentId,
          name: deploymentName ?? null,
          status: deploymentStatus ?? null,
          projectId: deploymentProjectId,
          projectName: deploymentProjectName,
          endpointUrl: deployment.networkAccess.endpointUrl ?? null,
          openToPublic: deployment.networkAccess.openToPublic ?? null,
          runningReplicas: deployment.runningReplicas?.count ?? 0,
          desiredReplicas: deployment.replicaState?.desiredReplicaCount ?? 0,
        }}
      />
      {isProjectMismatch && deploymentProjectId && (
        <Banner
          role="alert"
          status="warning"
          title={t('deployment.NotInProject')}
          endContent={
            <SwitchToProjectButton
              projectId={deploymentProjectId}
              projectName={deploymentProjectName}
            />
          }
        />
      )}
      {hasNoActiveReplicas &&
        !hasNoRevision &&
        !isDeploymentDestroying &&
        cannotUseModelServiceAlert()}
      {isDeploymentReady && !hasNoRevision && !hasNoActiveReplicas && (
        <Banner
          role="status"
          status="success"
          title={t('deployment.DeploymentReady')}
          endContent={
            !isChatBlocked && (
              <Button
                variant="primary"
                icon={<BotMessageSquareIcon size={token('--font-size-lg')} />}
                label={t('deployment.StartChatTest')}
                onClick={() => {
                  webuiNavigate({
                    pathname: buildProjectPath('chat'),
                    search: new URLSearchParams({
                      deploymentId,
                    }).toString(),
                  });
                }}
              />
            )
          }
        />
      )}
      {/* Also suppress the "no revision" warning once the deployment is
          stopping/stopped/terminated: its only call-to-action ("Add Revision")
          is already disabled in that state, so the warning is just noise the
          user cannot act on. */}
      {canOfferFirstRevision && (
        <Banner
          role="alert"
          status="warning"
          title={t('deployment.NoCurrentRevisionDeployed')}
          endContent={
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              action={openAddRevision}
            >
              {t('deployment.AddRevision')}
            </BAIButton>
          }
        />
      )}
      {isPrivateDeployment && (
        <Banner
          role="status"
          status="info"
          title={t('deployment.PrivateDeploymentAlertTitle')}
          endContent={
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              // `action` (not `onClick`) defers the mount in a transition
              // so the page stays interactive.
              action={async () => {
                if (currentTab !== 'access-tokens')
                  onTabChange('access-tokens');
                openCreateAccessToken();
              }}
              disabled={!!createAccessTokenDisabledReason}
              title={createAccessTokenDisabledReason}
            >
              {t('deployment.AddAccessToken')}
            </BAIButton>
          }
        />
      )}
      <BAIFlex
        direction="row"
        align="center"
        justify="between"
        gap="sm"
        wrap="wrap"
      >
        <BAIFlex direction="row" align="center" gap="sm">
          <Heading level={3}>{deploymentName}</Heading>
          <BAIDeploymentStatusBadge status={deploymentStatus} />
        </BAIFlex>
        <DeploymentHeaderActions
          deploymentFrgmt={deployment}
          isPendingRefetch={isPendingRefetch}
          onRefetch={handleHeaderRefetch}
          autoUpdateDelay={
            isDeployingDifferentRevision
              ? REVISION_ROLLOUT_POLL_INTERVAL
              : PAGE_POLL_INTERVAL
          }
        />
      </BAIFlex>
      <DeploymentSummaryCard deploymentFrgmt={deployment} />
      <BAITabList
        value={currentTab}
        onChange={onTabChange}
        aria-label={t('deployment.DetailSections')}
      >
        <Tab value="events" label={t('deployment.tab.Events')} />
        <Tab value="revision" label={t('deployment.tab.Revision')} />
        {/* TODO(needs-decision): who may see the serving metrics, hejo FR-5 */}
        <Tab value="monitoring" label={t('deployment.tab.Monitoring')} />
        <Tab value="auto-scaling" label={t('deployment.tab.AutoScaling')} />
        <Tab value="access-tokens" label={t('deployment.tab.AccessTokens')} />
        <Tab value="basic-info" label={t('deployment.BasicInformation')} />
      </BAITabList>
      <BAIErrorBoundary resetKeys={[currentTab]}>
        <Suspense fallback={<BAISkeleton />}>
          {currentTab === 'events' && (
            <BAIFlex direction="column" align="stretch" gap="md">
              {showsStartupDiagnosis && (
                <DeploymentStartupDiagnosisCard
                  cardRef={startupDiagnosisSectionRef}
                  deploymentId={deploymentGlobalId}
                  revision={startingRevision}
                  addRevisionDisabledReason={addRevisionDisabledReason}
                  onAddRevisionFrom={openAddRevisionFrom}
                  onRevisionApplied={handleRefetch}
                  onOpenRevisionHistory={() => {
                    webuiNavigate({
                      search: new URLSearchParams({
                        tab: 'revision',
                        revisionTab: 'revisionHistory',
                      }).toString(),
                    });
                  }}
                />
              )}
              <HStack wrap="wrap" align="start" gap={5}>
                <StackItem xstyle={eventsTabStyles.events}>
                  <DeploymentEventsCard
                    deploymentId={deploymentId}
                    refreshKey={tabRefreshKey}
                  />
                </StackItem>
                <StackItem xstyle={eventsTabStyles.replicas}>
                  <DeploymentRecentReplicasCard
                    deploymentFrgmt={deployment}
                    deploymentId={deploymentGlobalId}
                    project={pageProject}
                    onViewAll={() => onTabChange('monitoring')}
                    refreshKey={tabRefreshKey}
                  />
                </StackItem>
              </HStack>
            </BAIFlex>
          )}
          {currentTab === 'revision' && (
            <DeploymentRevisionCard
              deploymentFrgmt={deployment}
              revisionFetchKey={revisionFetchKey}
              onAddRevision={openAddRevision}
              onEditRevision={openAddRevisionFrom}
              revisionCardRef={revisionsSectionRef}
              addRevisionDisabledReason={addRevisionDisabledReason}
            />
          )}
          {currentTab === 'monitoring' && (
            <BAIFlex direction="column" align="stretch" gap="md">
              <DeploymentReplicasCard
                deploymentFrgmt={deployment}
                deploymentId={deploymentGlobalId}
                replicaFetchKey={replicaFetchKey}
                project={pageProject}
              />
              <DeploymentMetricsCard deploymentId={deploymentId} />
            </BAIFlex>
          )}
          {currentTab === 'auto-scaling' && (
            <DeploymentAutoScalingCard
              deploymentFrgmt={deployment}
              refreshKey={tabRefreshKey}
            />
          )}
          {currentTab === 'access-tokens' && (
            <DeploymentAccessTokensCard
              cardRef={accessTokensSectionRef}
              deploymentFrgmt={deployment}
              deploymentId={deploymentGlobalId}
              isOwnedByCurrentUser={isOwnedByCurrentUser}
              isDeploymentDestroying={isDeploymentDestroying}
              isCreateModalOpen={createAccessTokenOpen}
              onCreateModalOpenChange={(open) => {
                if (open) {
                  openCreateAccessToken();
                } else {
                  closeCreateAccessToken();
                }
              }}
              // The page query holds the token counts the banner and the
              // summary read.
              onTokensChange={handleRefetch}
              refreshKey={tabRefreshKey}
            />
          )}
          {currentTab === 'basic-info' && (
            <DeploymentBasicInfoCard
              deploymentFrgmt={deployment}
              onRefetch={handleRefetch}
            />
          )}
        </Suspense>
      </BAIErrorBoundary>
      <BAIUnmountAfterClose>
        <BAIModal
          width={520}
          open={
            firstRevisionPromptFor === deploymentId && canOfferFirstRevision
          }
          title={t('deployment.FirstRevisionPromptTitle')}
          okText={t('deployment.AddRevision')}
          cancelText={t('button.Later')}
          onOk={() => {
            setFirstRevisionPromptFor(null);
            return openAddRevision();
          }}
          onCancel={() => setFirstRevisionPromptFor(null)}
        >
          <BAIFlex direction="column" align="stretch" gap="xs">
            <Text>
              <Trans
                i18nKey="deployment.FirstRevisionPromptCreated"
                values={{ name: deploymentName ?? '' }}
                components={{ code: <Code>{''}</Code> }}
              />
            </Text>
            <Text color="secondary">
              {t('deployment.FirstRevisionPromptWhatIsRevision')}
            </Text>
          </BAIFlex>
        </BAIModal>
      </BAIUnmountAfterClose>
      {/* No Suspense boundary here: every opener runs in a transition, and
          each lazy `*Select` inside the modal has its own boundary. */}
      {presetCountQueryRef != null && (
        <DeploymentAddRevisionModal
          open={addRevisionOpen}
          queryRef={presetCountQueryRef}
          onRequestClose={handleAddRevisionRequestClose}
          deploymentFrgmt={deployment}
          sourceRevisionFrgmt={addRevisionSourceFrgmt}
          initialGroup={addRevisionInitialGroup}
        />
      )}
      {/* Detail drawer auto-opened right after a revision is created. It
          renders from the mutation response fragment held in
          `createdRevisionFrgmt`, independent of the configuration section's
          own drawer. */}
      <BAIUnmountAfterClose>
        <DeploymentRevisionDetailDrawer
          revisionFrgmt={createdRevisionFrgmt}
          status={
            !createdRevisionFrgmt
              ? undefined
              : createdRevisionFrgmt.id === deployment.currentRevision?.id
                ? 'current'
                : createdRevisionFrgmt.id === deployment.deployingRevision?.id
                  ? 'deploying'
                  : 'none'
          }
          open={!!createdRevisionFrgmt}
          onClose={() => setCreatedRevisionFrgmt(null)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

/**
 * Renders the warning Result shown when the deployment is deleted or the
 * current user lacks permission to read it. Mirrors `BAIErrorBoundary`'s
 * fallback layout (centered warning Result + primary action button) so
 * the visual treatment is consistent across error states.
 */
const DeploymentInaccessibleResult: React.FC = () => {
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const { firstAvailableMenuItem } = useWebUIMenuItems();
  const activeProjectName = useActiveProjectName();
  // Mirror ForbiddenPage — route to the user's first available menu item so the
  // button takes them somewhere actionable instead of bouncing through the
  // index redirect.
  const defaultPagePath = firstAvailableMenuItem
    ? getPathFromMenuKey(firstAvailableMenuItem.key, activeProjectName)
    : '/start';
  const defaultPageTitle =
    firstAvailableMenuItem?.labelText ?? t('webui.menu.FirstPageNameAlias');
  return (
    <BAIFlex style={{ margin: 'auto' }} justify="center" align="center">
      {/* PILOT-DECISION: antd `Result status="warning"` → `EmptyState` with a
          lucide TriangleAlert as the status icon (Astryx has no Result
          equivalent; `extra` → `actions`). */}
      <EmptyState
        icon={<TriangleAlert size={48} />}
        title={t('deployment.NotAccessibleOrDeleted')}
        actions={
          <Button
            variant="primary"
            label={t('button.GoBackToStartPage', { title: defaultPageTitle })}
            onClick={() => {
              webuiNavigate(defaultPagePath);
            }}
          />
        }
      />
    </BAIFlex>
  );
};

export default DeploymentDetailPage;
