/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentDetailPageQuery } from '../../__generated__/DeploymentDetailPageQuery.graphql';
import BAIErrorBoundary, {
  type ErrorWithGraphQL,
} from '../../components/BAIErrorBoundary';
import DeploymentAddRevisionModal, {
  type DeploymentAddRevisionModalCreatedModelRevision,
  type DeploymentAddRevisionModalCreatedRevision,
} from '../../components/DeploymentAddRevisionModal';
import DeploymentRevisionDetailDrawer from '../../components/DeploymentRevisionDetailDrawer';
import { deploymentKindOf } from '../../helper/deploymentKind';
import { isDeploymentTerminationRequested } from '../../helper/deploymentStatusCategory';
import {
  useTabQuerySnapshot,
  useWebUILocation,
  useWebUINavigate,
} from '../../hooks';
import { useCurrentProjectValue } from '../../hooks/useCurrentProject';
import { useDeploymentStatusPolling } from '../../hooks/useDeploymentStatusPolling';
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
import GeneralDeploymentModal from '../DeploymentListPage/components/GeneralDeploymentModal';
import { WebMCPDeploymentDetailTools } from '../DeploymentListPage/components/WebMCPDeploymentTools';
import './DeploymentDetailPage.css';
import DeploymentAddressesTab from './components/DeploymentAddressesTab';
import DeploymentAutoScalingCard from './components/DeploymentAutoScalingCard';
import DeploymentBasicInfoCard from './components/DeploymentBasicInfoCard';
import DeploymentLogButton from './components/DeploymentLogButton';
import DeploymentReplicasCard from './components/DeploymentReplicasCard';
import DeploymentRevisionCard from './components/DeploymentRevisionCard';
import DeploymentUsageTrendCard from './components/DeploymentUsageTrendCard';
import GeneralDeploymentSummary from './components/GeneralDeploymentSummary';
import ModelDeploymentSummary from './components/ModelDeploymentSummary';
import SwitchToProjectButton from './components/SwitchToProjectButton';
import { usesGeneralRevisionModal } from './helper/revisionWindow';
import { useDeploymentListCrumb } from './hooks/useDeploymentListCrumb';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Heading } from '@lablup/ui-common/Heading';
import { Tab } from '@lablup/ui-common/TabList';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIButton,
  BAIDeploymentStatus,
  BAIDeploymentStatusBadge,
  BAIFlex,
  BAISkeleton,
  BAITabCountBadge,
  BAITabList,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  isDeploymentInStoppedCategory,
  useFetchKey,
  useInterval,
  useStatusPolling,
  useToggle,
} from 'backend.ai-ui';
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
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';
import { useParams } from 'react-router-dom';

// Poll interval (ms) for refreshing the page query while a revision rollout is
// in progress, so the deployment state moves off the "applying" banner once it
// settles.
const DEPLOYMENT_STATE_POLL_INTERVAL = 5000;

// What the preparing banner reads, with the page query's arguments so that it
// lands on the same record. A failed read keeps what is on screen.
const addressStateQuery = graphql`
  query DeploymentDetailPageAddressStateQuery($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Deployment {
        id
        state
        desiredState
        currentRevisionId
        targetRevisionId
        url
        replicaCount
        desiredReplicaCount
        runningReplicas: replicas(filter: { state: { equals: RUNNING } }) {
          totalCount
        }
        addresses: ingressFrontends(
          limit: 100
          orderBy: [{ createdAt: DESC }]
        ) {
          items {
            url
            state
            ingressGatewayGroupPurpose
          }
        }
      }
    }
  }
`;

const tabParser = parseAsStringLiteral([
  'overview',
  'revisions',
  'replicas',
  'auto-scaling',
  'addresses',
]).withDefault('overview');

type DeploymentDetailTab = typeof tabParser.defaultValue;

// Deep links name a section; the page moves `?tab` to the section's tab.
const TAB_BY_HASH: Record<string, DeploymentDetailTab> = {
  '#revisions': 'revisions',
  '#access-tokens': 'addresses',
};

// Smooth-scroll a page section into view. Shared by the deep-link handler and
// the revision "created" callback.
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
  'use memo';
  const { deploymentId = '' } = useParams<{ deploymentId: string }>();

  // Tab queries do not carry over to another deployment.
  return <DeploymentDetail key={deploymentId} deploymentId={deploymentId} />;
};

const DeploymentDetail: React.FC<{ deploymentId: string }> = ({
  deploymentId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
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

  const environment = useRelayEnvironment();
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const [revisionFetchKey, updateRevisionFetchKey] = useFetchKey();
  const [replicaFetchKey, updateReplicaFetchKey] = useFetchKey();
  const [
    addRevisionOpen,
    { setLeft: closeAddRevision, setRight: openAddRevision },
  ] = useToggle(false);

  const revisionsSectionRef = useRef<HTMLDivElement>(null);

  // Deep links name a tab or a section via the URL hash.
  const { hash, search, state: locationState } = useWebUILocation();
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser, {
    // The breadcrumb's `listHref` is in the location state.
    keepState: true,
  });
  // The hash's tab is shown from the first render, before the address moves.
  const hashTab = TAB_BY_HASH[hash];
  const shownTab = hashTab ?? currentTab;
  const moveToHashTab = useEffectEvent(() => {
    if (!hashTab) return;
    const params = new URLSearchParams(search);
    const tabInAddress = params.get('tab');
    if (tabInAddress === hashTab) return;
    // Keys written under another tab stay behind with it.
    const nextSearch = tabInAddress ? new URLSearchParams() : params;
    nextSearch.set('tab', hashTab);
    webuiNavigate(
      { search: `?${nextSearch}`, hash },
      { replace: true, state: locationState },
    );
  });
  // `state` too: the breadcrumb hook navigates on the same commit.
  useEffect(() => {
    moveToHashTab();
  }, [hash, search, locationState]);

  // Picking the open tab again would push the same address.
  const selectTab = (tab: string) => {
    if (tab !== shownTab) onTabChange(tab as DeploymentDetailTab);
  };

  // A section on another tab is scrolled to once that tab has mounted it.
  const sectionToShowRef = useRef<React.RefObject<HTMLDivElement | null>>(null);
  const showSection = (
    tab: DeploymentDetailTab,
    sectionRef: React.RefObject<HTMLDivElement | null>,
  ) => {
    selectTab(tab);
    if (sectionRef.current) {
      scrollSectionIntoView(sectionRef.current);
    } else {
      sectionToShowRef.current = sectionRef;
    }
  };
  useEffect(() => {
    const section = sectionToShowRef.current?.current;
    if (!section) return;
    sectionToShowRef.current = null;
    scrollSectionIntoView(section);
  }, [shownTab]);

  const findHashSection = useEffectEvent(() => {
    // To make another section deep-linkable, add a `#hash → section ref` entry.
    const sectionRefByHash: Record<string, { current: HTMLDivElement | null }> =
      {
        '#revisions': revisionsSectionRef,
      };
    return sectionRefByHash[hash]?.current ?? null;
  });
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
  }, [hash, deploymentId]);

  // Fragment ref of the revision just created via the Add Revision modal.
  // When set, its detail drawer opens automatically so the user can confirm
  // the configuration that was actually persisted (FR-3005) — notably fields
  // like "Initial Delay" that the form prefills but does not echo back.
  const [createdRevisionFrgmt, setCreatedRevisionFrgmt] =
    useState<DeploymentAddRevisionModalCreatedRevision | null>(null);
  const [createdModelRevisionFrgmt, setCreatedModelRevisionFrgmt] =
    useState<DeploymentAddRevisionModalCreatedModelRevision | null>(null);

  const { deployment: deploymentResult } =
    useLazyLoadQuery<DeploymentDetailPageQuery>(
      graphql`
        query DeploymentDetailPageQuery($deploymentId: UUID!) {
          # @catch turns a partial-success response (e.g. RBAC denial that
          # comes back as { deployment: null, errors: [...] }) into a
          # Result<T, unknown> we can inspect inline: permission errors
          # render the "deleted or no permission" UI below; other errors
          # bubble up to the surrounding BAIErrorBoundary by re-throwing.
          deployment(id: $deploymentId) @catch {
            id
            name
            state
            desiredState
            projectId
            url
            openToPublic
            replicaCount
            desiredReplicaCount
            currentRevisionId
            targetRevisionId
            managedBy
            project {
              name
            }
            runningReplicas: replicas(filter: { state: { equals: RUNNING } }) {
              totalCount
            }
            # The count of the addresses tab; its tab reads the same record.
            ingressFrontends {
              totalCount
            }
            # For the preparing banner. orderBy keeps its record apart from the
            # Add button's limit: 100, whose rows lack these fields.
            addresses: ingressFrontends(
              limit: 100
              orderBy: [{ createdAt: DESC }]
            ) {
              items {
                url
                state
                ingressGatewayGroupPurpose
              }
            }
            ...DeploymentAddRevisionModal_deployment
            ...GeneralDeploymentModal_deployment
            ...DeploymentBasicInfoCard_deployment
            ...DeploymentRevisionCard_deployment
            ...DeploymentReplicasCard_deployment
            ...DeploymentAutoScalingCard_deployment
            ...ModelDeploymentSummary_deployment
            ...GeneralDeploymentSummary_deployment
            ...DeploymentLogButton_deployment
            ...DeploymentAddressesTab_deployment
          }
        }
      `,
      {
        deploymentId,
      },
      {
        fetchKey,
        fetchPolicy:
          fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
      },
    );

  const handleRefetch = () => {
    startRefetchTransition(() => updateFetchKey());
  };

  const loadedDeployment = deploymentResult.ok ? deploymentResult.value : null;
  // A different revision is rolling out.
  const isDeployingDifferentRevision =
    !!loadedDeployment?.targetRevisionId &&
    loadedDeployment.targetRevisionId !== loadedDeployment.currentRevisionId;
  // Addresses being written while the deployment has none open yet. A failed
  // one is not waited for; the addresses tab says why.
  const addresses = loadedDeployment?.addresses.items ?? [];
  const pendingAddresses =
    loadedDeployment &&
    (loadedDeployment.currentRevisionId || loadedDeployment.targetRevisionId) &&
    !isDeploymentInStoppedCategory(
      loadedDeployment.state as BAIDeploymentStatus,
    ) &&
    !isDeploymentTerminationRequested(loadedDeployment) &&
    addresses.every((address) => !address.url)
      ? addresses.filter((address) => address.state === 'PENDING')
      : [];
  const isPreparingAddress = pendingAddresses.length > 0;
  // A requested termination is read through `nodes(id)` until it settles.
  useDeploymentStatusPolling(
    loadedDeployment ? [loadedDeployment] : [],
    handleRefetch,
  );
  // The basic info card's refresh button polls the rollout on the overview tab;
  // the other tabs do not mount it.
  useInterval(
    handleRefetch,
    shownTab !== 'overview' && isDeployingDifferentRevision && !isPendingRefetch
      ? DEPLOYMENT_STATE_POLL_INTERVAL
      : null,
  );
  // A rollout reads the page query, addresses included.
  useStatusPolling({
    nodesQuery: addressStateQuery,
    transitionIds:
      loadedDeployment && isPreparingAddress && !isDeployingDifferentRevision
        ? [loadedDeployment.id]
        : [],
    onStableTick: () => {},
    // Deleted or no longer readable; the page query says which.
    onVanished: () => handleRefetch(),
    transitionIntervalMs: DEPLOYMENT_STATE_POLL_INTERVAL,
  });

  // The kind comes from `managedBy`, not from the address (ADR 0065).
  const kind = deploymentResult.ok
    ? deploymentKindOf(deploymentResult.value?.managedBy)
    : undefined;
  useDeploymentListCrumb(kind);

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

  const isModelDeployment = kind === 'model';
  const deploymentName = deployment.name;
  const deploymentStatus = deployment.state as BAIDeploymentStatus;
  const isDeploymentReady = deploymentStatus === 'READY';
  // The deployment belongs to a different project than the currently
  // selected one — surface a project-mismatch alert (with a switch shortcut)
  // and suppress the "add revision" call-to-action below, which the user
  // cannot act on without switching projects anyway.
  const deploymentProjectId = deployment.projectId;
  const deploymentProjectName = deployment.project?.name ?? null;
  const isProjectMismatch =
    pageProject !== null &&
    !!deploymentProjectId &&
    deploymentProjectId !== pageProject.id;
  // Hide the "no revision" warning while a revision is being applied — the
  // rollout is in flight, the user already knows about it from the
  // "Applying revision …" Alert in the Configuration section, and the
  // warning would otherwise contradict that state.
  const hasNoRevision =
    !deployment.currentRevisionId && !deployment.targetRevisionId;
  const isDeploymentDestroying =
    isDeploymentInStoppedCategory(deploymentStatus) ||
    isDeploymentTerminationRequested(deployment);
  // The "no revision" banner's call-to-action.
  const canOfferFirstRevision =
    hasNoRevision && !isProjectMismatch && !isDeploymentDestroying;
  const hasNoDesiredReplicas =
    (deployment.desiredReplicaCount ?? deployment.replicaCount) === 0;
  const hasNoRunningReplicas =
    !hasNoDesiredReplicas && deployment.runningReplicas.totalCount === 0;
  const hasNoActiveReplicas = hasNoDesiredReplicas || hasNoRunningReplicas;
  // The reason IS the flag (FR-3679): `undefined` enables, a string disables
  // and names why, so "disabled with no reason" cannot be expressed.
  const addRevisionDisabledReason = isDeploymentDestroying
    ? t('deployment.DeploymentStopped')
    : isProjectMismatch
      ? t('deployment.AddRevisionDisabledProjectMismatch')
      : undefined;
  const handleAddRevisionRequestClose = (
    success?: boolean,
    createdRevision?: DeploymentAddRevisionModalCreatedRevision | null,
    createdModelRevision?: DeploymentAddRevisionModalCreatedModelRevision | null,
  ) => {
    closeAddRevision();
    if (success) {
      // Open the detail drawer for the revision that was just created so the
      // user immediately sees the persisted configuration (FR-3005). The
      // mutation response carries the full revision fragment, so the drawer
      // can render from the Relay store without waiting on the refetch.
      if (createdRevision) {
        setCreatedRevisionFrgmt(createdRevision);
        setCreatedModelRevisionFrgmt(createdModelRevision ?? null);
      }
      startRefetchTransition(() => {
        updateFetchKey();
        updateRevisionFetchKey();
        // A new revision spawns new replicas — refresh the replicas list so
        // they appear immediately instead of waiting for the next manual
        // refresh or a tab re-mount.
        updateReplicaFetchKey();
      });
      showSection('revisions', revisionsSectionRef);
    }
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
          endpointUrl: deployment.url ?? null,
          openToPublic: deployment.openToPublic,
          runningReplicas: deployment.runningReplicas.totalCount,
          desiredReplicas:
            deployment.desiredReplicaCount ?? deployment.replicaCount,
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
      {/* A first rollout has no replica yet; the preparing banner covers it. */}
      {hasNoActiveReplicas &&
        !(
          isPreparingAddress &&
          deploymentStatus === 'DEPLOYING' &&
          !hasNoDesiredReplicas
        ) &&
        !hasNoRevision &&
        !isDeploymentDestroying &&
        cannotUseModelServiceAlert()}
      {/* Ready is not said of a deployment with no address to use yet. */}
      {isDeploymentReady &&
        !hasNoRevision &&
        !hasNoActiveReplicas &&
        !isPreparingAddress && (
          <Banner
            role="status"
            status="success"
            title={t('deployment.DeploymentReady')}
          />
        )}
      {isPreparingAddress && (
        <Banner
          role="status"
          status="info"
          title={
            hasNoDesiredReplicas || (isDeploymentReady && !hasNoRunningReplicas)
              ? t('deployment.PreparingAddress')
              : t('deployment.PreparingDeploymentAndAddress')
          }
          // A public address takes no token, and no replica takes no request.
          description={
            !hasNoDesiredReplicas &&
            pendingAddresses.some(
              (address) =>
                address.ingressGatewayGroupPurpose === 'AUTHENTICATED',
            )
              ? t('deployment.PreparingAddressTokenGuide')
              : undefined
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
              // `action` (not `onClick`) wraps the open state update in
              // `startTransition` so the page stays interactive while
              // the modal mounts.
              action={async () => {
                openAddRevision();
              }}
            >
              {t('deployment.AddRevision')}
            </BAIButton>
          }
        />
      )}
      <BAIFlex
        direction="row"
        justify="between"
        align="center"
        gap="sm"
        wrap="wrap"
      >
        <BAIFlex direction="row" align="center" gap="sm">
          {/* `style={{ margin: 0 }}` dropped — it only reset antd's built-in
              Title margin; Astryx Heading has none. */}
          <Heading level={3}>{deploymentName}</Heading>
          <BAIDeploymentStatusBadge status={deploymentStatus} />
        </BAIFlex>
        <BAIFlex direction="row" align="center" gap="xs" wrap="wrap">
          {!isModelDeployment && (
            <DeploymentLogButton deploymentFrgmt={deployment} />
          )}
          <BAIButton
            type={isModelDeployment ? 'default' : 'primary'}
            icon={<PlusIcon />}
            disabled={!!addRevisionDisabledReason}
            title={addRevisionDisabledReason}
            // `action` (not `onClick`) wraps the open state update in
            // `startTransition` so the page stays interactive while the
            // modal mounts.
            action={async () => {
              openAddRevision();
            }}
          >
            {t('deployment.AddRevision')}
          </BAIButton>
          {isModelDeployment &&
            isDeploymentReady &&
            !hasNoRevision &&
            !hasNoActiveReplicas &&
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
            )}
        </BAIFlex>
      </BAIFlex>
      <BAITabList value={shownTab} onChange={selectTab}>
        <Tab value="overview" label={t('deployment.tab.Overview')} />
        <Tab value="revisions" label={t('deployment.tab.Revision')} />
        <Tab value="replicas" label={t('deployment.tab.Replicas')} />
        <Tab value="auto-scaling" label={t('deployment.tab.AutoScaling')} />
        <Tab
          value="addresses"
          label={t('ingressGatewayGroup.Addresses')}
          endContent={
            <BAITabCountBadge
              count={deployment.ingressFrontends.totalCount}
              selected={shownTab === 'addresses'}
            />
          }
        />
      </BAITabList>
      <BAIErrorBoundary key={shownTab}>
        <Suspense fallback={<BAISkeleton />}>
          {shownTab === 'overview' && (
            <>
              {isModelDeployment ? (
                <ModelDeploymentSummary
                  deploymentFrgmt={deployment}
                  fetchKey={fetchKey}
                />
              ) : (
                <GeneralDeploymentSummary
                  deploymentFrgmt={deployment}
                  fetchKey={fetchKey}
                />
              )}
              <DeploymentUsageTrendCard deploymentId={deploymentId} />
              <DeploymentBasicInfoCard
                deploymentFrgmt={deployment}
                isPendingRefetch={isPendingRefetch}
                onRefetch={handleRefetch}
                autoUpdateDelay={
                  isDeployingDifferentRevision
                    ? DEPLOYMENT_STATE_POLL_INTERVAL
                    : null
                }
              />
            </>
          )}
          {shownTab === 'revisions' && (
            <DeploymentRevisionCard
              deploymentFrgmt={deployment}
              revisionFetchKey={revisionFetchKey}
              fetchKey={fetchKey}
              revisionCardRef={revisionsSectionRef}
            />
          )}
          {shownTab === 'replicas' && (
            <DeploymentReplicasCard
              deploymentFrgmt={deployment}
              replicaFetchKey={replicaFetchKey}
              project={pageProject}
            />
          )}
          {shownTab === 'auto-scaling' && (
            <DeploymentAutoScalingCard deploymentFrgmt={deployment} />
          )}
          {shownTab === 'addresses' && (
            <DeploymentAddressesTab
              deploymentId={deploymentId}
              deploymentFrgmt={deployment}
              // The page has not read the address yet.
              onAdded={() => {
                fetchQuery(
                  environment,
                  addressStateQuery,
                  { ids: [deployment.id] },
                  { fetchPolicy: 'network-only' },
                ).subscribe({ error: () => {} });
              }}
            />
          )}
        </Suspense>
      </BAIErrorBoundary>
      {/* Each modal suspends on its own queries; `null` keeps the page. */}
      {usesGeneralRevisionModal(deployment) ? (
        <Suspense fallback={null}>
          <BAIUnmountAfterClose>
            <GeneralDeploymentModal
              open={addRevisionOpen}
              onRequestClose={handleAddRevisionRequestClose}
              deploymentFrgmt={deployment}
            />
          </BAIUnmountAfterClose>
        </Suspense>
      ) : (
        <Suspense fallback={null}>
          <BAIUnmountAfterClose>
            <DeploymentAddRevisionModal
              open={addRevisionOpen}
              onRequestClose={handleAddRevisionRequestClose}
              deploymentFrgmt={deployment}
            />
          </BAIUnmountAfterClose>
        </Suspense>
      )}
      {/* Detail drawer auto-opened right after a revision is created. It
          renders from the mutation response fragment held in
          `createdRevisionFrgmt`, independent of the configuration section's
          own drawer. */}
      <BAIUnmountAfterClose>
        <DeploymentRevisionDetailDrawer
          revisionFrgmt={createdRevisionFrgmt}
          modelRevisionFrgmt={createdModelRevisionFrgmt}
          isModelDeployment={isModelDeployment}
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
  'use memo';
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
