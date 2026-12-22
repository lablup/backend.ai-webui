/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useDashboardRefreshQuery } from './DashboardRefreshContext';
import { DEFAULT_PANEL_LAYOUTS, presetKey } from './defaults';
import { resourceKeys, resourceRegistry } from './resourceRegistry';
import type {
  PanelChart,
  PanelComponentProps,
  PanelDefinition,
  PanelPage,
  PanelSize,
  PanelType,
  ResourceKey,
} from './types';
import { BAIBoardItemErrorBoundary, BAISkeleton } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';

const QuotaPerStorageVolumeDashboardItem = lazy(
  () => import('../QuotaPerStorageVolumeDashboardItem'),
);
const AuditLogPanel = lazy(() => import('./cards/AuditLogPanel'));
const DeploymentStatusPanel = lazy(
  () => import('./cards/DeploymentStatusPanel'),
);
const FoldersPanel = lazy(() => import('./cards/FoldersPanel'));
const LongRunningSessionsPanel = lazy(
  () => import('./cards/LongRunningSessionsPanel'),
);
const NodeGpuUtilizationPanel = lazy(
  () => import('./cards/NodeGpuUtilizationPanel'),
);
const PendingSessionsPanel = lazy(() => import('./cards/PendingSessionsPanel'));
const RecentSessionsPanel = lazy(() => import('./cards/RecentSessionsPanel'));
const ResourceAllocationPanel = lazy(
  () => import('./cards/ResourceAllocationPanel'),
);
const SessionStatusPanel = lazy(() => import('./cards/SessionStatusPanel'));
const UsersPanel = lazy(() => import('./cards/UsersPanel'));
const MemberAgentStatsPanel = lazy(
  () => import('./memberCards/MemberAgentStatsPanel'),
);
const MyResourcesPanel = lazy(() => import('./memberCards/MyResourcesPanel'));
const MyTotalResourcePanel = lazy(
  () => import('./memberCards/MyTotalResourcePanel'),
);
const ResourceGroupTotalPanel = lazy(
  () => import('./memberCards/ResourceGroupTotalPanel'),
);
const ResourcePresetsPanel = lazy(
  () => import('./memberCards/ResourcePresetsPanel'),
);
const ResourceGroupCapacityPanel = lazy(
  () => import('./projectAdminCards/ResourceGroupCapacityPanel'),
);
const AgentStatsPanel = lazy(() => import('./superadminCards/AgentStatsPanel'));
const AgentsPanel = lazy(() => import('./superadminCards/AgentsPanel'));
const ContainerRegistriesPanel = lazy(
  () => import('./superadminCards/ContainerRegistriesPanel'),
);
const FailedLoginsPanel = lazy(
  () => import('./superadminCards/FailedLoginsPanel'),
);
const FailuresByEntityTypePanel = lazy(
  () => import('./superadminCards/FailuresByEntityTypePanel'),
);
const ProjectAllocationsPanel = lazy(
  () => import('./superadminCards/ProjectAllocationsPanel'),
);
const ResourcePoliciesPanel = lazy(
  () => import('./superadminCards/ResourcePoliciesPanel'),
);
const SchedulingFailuresPanel = lazy(
  () => import('./superadminCards/SchedulingFailuresPanel'),
);
const SessionLaunchesPanel = lazy(
  () => import('./superadminCards/SessionLaunchesPanel'),
);
const TopFailureCausesPanel = lazy(
  () => import('./superadminCards/TopFailureCausesPanel'),
);
const RecentHistoryPanel = lazy(() =>
  import('./memberCards/StartActionPanels').then((module) => ({
    default: module.RecentHistoryPanel,
  })),
);
const StartSessionPanel = lazy(() =>
  import('./memberCards/StartActionPanels').then((module) => ({
    default: module.StartSessionPanel,
  })),
);
const StartBatchSessionPanel = lazy(() =>
  import('./memberCards/StartActionPanels').then((module) => ({
    default: module.StartBatchSessionPanel,
  })),
);
const CreateFolderPanel = lazy(() =>
  import('./memberCards/StartActionPanels').then((module) => ({
    default: module.CreateFolderPanel,
  })),
);
const StartDeploymentPanel = lazy(() =>
  import('./memberCards/StartActionPanels').then((module) => ({
    default: module.StartDeploymentPanel,
  })),
);
const StartFromURLPanel = lazy(() =>
  import('./memberCards/StartActionPanels').then((module) => ({
    default: module.StartFromURLPanel,
  })),
);

const chartCard = (
  resourceType: ResourceKey,
  chart: PanelChart,
  titleKey: string,
) =>
  lazy(() =>
    import('./cards/ChartCard').then((module) => ({
      default: module.chartCard(resourceType, chart, titleKey),
    })),
  );

// Cards that predate the catalog, each wrapped as its page wrapped it; the
// rest live in `cards/` (shared by pages), `memberCards/` and `superadminCards/`.

const QuotaPerStorageVolumePanel: React.FC<PanelComponentProps> = () => {
  'use memo';
  const { t } = useTranslation();
  useDashboardRefreshQuery(['vhostInfo']);
  return (
    <BAIBoardItemErrorBoundary
      title={t('data.QuotaPerStorageVolume')}
      status="error"
    >
      <Suspense fallback={<BAISkeleton />}>
        <QuotaPerStorageVolumeDashboardItem />
      </Suspense>
    </BAIBoardItemErrorBoundary>
  );
};

/** A card's list page, labelled by the destination menu of each page it opens from. */
const listLink =
  (
    feature: string,
    labelKeys: Partial<Record<PanelPage, string>>,
    query?: Readonly<Record<string, string>>,
  ): NonNullable<PanelDefinition['detailLink']> =>
  ({ page }) => {
    const labelKey = labelKeys[page];
    return labelKey ? { feature, labelKey, query } : null;
  };

const SESSIONS = {
  project: 'webui.menu.Sessions',
  projectAdmin: 'webui.menu.ProjectSessions',
  admin: 'webui.menu.Sessions',
} as const;
const RUNNING_SESSIONS = listLink('session', SESSIONS, {
  statusCategory: 'running',
});

/** Pending sessions have their own tab on the superadmin session page only. */
const pendingSessionsLink: NonNullable<PanelDefinition['detailLink']> = ({
  page,
  settings,
}) => {
  if (page !== 'admin') return null;
  const resourceGroup = settings?.resourceGroups?.[0];
  return {
    feature: 'session',
    labelKey: 'adminSession.PendingSessions',
    query: {
      tab: 'pending-sessions',
      ...(resourceGroup ? { resourceGroup } : {}),
    },
  };
};

const size = (columnSpan: number, rowSpan: number): PanelSize => ({
  columnSpan,
  rowSpan,
});

const ALL_PAGES: ReadonlyArray<PanelPage> = [
  'project',
  'projectAdmin',
  'admin',
];

// Each Start card also carries the retired Start page's menu key, which still hides them all.
// Two columns: on a six-column board one column is too narrow for a title and a button.
const START_SIZE = { defaultSize: size(2, 2), minSize: size(1, 2) };
/** The member page's cards and the shared ones, in the order a new board places them. */
const MEMBER_PANELS: ReadonlyArray<PanelDefinition> = [
  {
    key: 'start.recentHistory',
    page: ['project'],
    group: 'start',
    titleKey: 'start.StartSessionFromRecentHistory',
    requires: { menuKey: ['session', 'start'] },
    kind: 'custom',
    Component: RecentHistoryPanel,
    ...START_SIZE,
  },
  {
    key: 'start.session',
    page: ['project'],
    group: 'start',
    titleKey: 'start.StartSession',
    requires: { menuKey: ['session', 'start'] },
    kind: 'custom',
    Component: StartSessionPanel,
    ...START_SIZE,
  },
  {
    key: 'start.batchSession',
    page: ['project'],
    group: 'start',
    titleKey: 'start.StartBatchSession',
    requires: { menuKey: ['session', 'start'] },
    kind: 'custom',
    Component: StartBatchSessionPanel,
    ...START_SIZE,
  },
  {
    key: 'start.folder',
    page: ['project'],
    group: 'start',
    titleKey: 'start.CreateFolder',
    requires: { menuKey: ['data', 'start'] },
    kind: 'custom',
    Component: CreateFolderPanel,
    ...START_SIZE,
  },
  {
    key: 'start.deployment',
    page: ['project'],
    group: 'start',
    titleKey: 'start.StartDeployment',
    requires: {
      menuKey: ['deployments', 'start'],
      config: (config) => !!config.enableModelFolders,
    },
    kind: 'custom',
    Component: StartDeploymentPanel,
    ...START_SIZE,
  },
  {
    key: 'start.url',
    page: ['project'],
    group: 'start',
    titleKey: 'start.StartFromURL',
    requires: { menuKey: ['import', 'start'] },
    kind: 'custom',
    Component: StartFromURLPanel,
    ...START_SIZE,
  },
  {
    key: 'mySession',
    page: ['project'],
    group: 'session',
    titleKey: 'session.MySessions',
    kind: 'custom',
    Component: SessionStatusPanel,
    detailLink: RUNNING_SESSIONS,
    defaultSize: size(2, 3),
    minSize: size(2, 2),
  },
  {
    key: 'myRecentSessions',
    page: ['project'],
    group: 'session',
    titleKey: 'dashboard.card.MyRecentSessions',
    kind: 'custom',
    Component: RecentSessionsPanel,
    detailLink: listLink('session', SESSIONS),
    defaultSize: size(4, 3),
    minSize: size(2, 2),
  },
  {
    key: 'myTotalResource',
    page: ['project'],
    group: 'resource',
    titleKey: 'webui.menu.MyResources',
    kind: 'custom',
    Component: MyTotalResourcePanel,
    // A row taller for Memory in use.
    defaultSize: size(2, 3),
    minSize: size(2, 2),
  },
  {
    key: 'myResource',
    page: ['project'],
    group: 'resource',
    titleKey: 'webui.menu.MyResourcesInResourceGroup',
    kind: 'custom',
    Component: MyResourcesPanel,
    defaultSize: size(2, 3),
    minSize: size(2, 2),
    settings: ['resourceGroup'],
  },
  {
    key: 'resourcePresets',
    page: ['project'],
    group: 'resource',
    titleKey: 'dashboard.card.ResourcePresets',
    kind: 'custom',
    Component: ResourcePresetsPanel,
    defaultSize: size(2, 3),
    minSize: size(2, 2),
    settings: ['resourceGroup'],
    defaultHidden: true,
  },
  {
    key: 'totalResourceWithinResourceGroup',
    page: ['project', 'admin'],
    group: 'resource',
    titleKey: 'webui.menu.TotalResourcesInResourceGroup',
    requires: {
      // Superadmins read `agentsV2` even with hideAgents; others need `agent_summary_list`.
      config: (config, role) => role === 'superadmin' || !config.hideAgents,
      // Regular users never see it then; admins see it as unavailable.
      hidden: (config, role) =>
        !!config.hideAgents && role !== 'admin' && role !== 'superadmin',
    },
    kind: 'custom',
    Component: ResourceGroupTotalPanel,
    defaultSize: size(2, 2),
    // Half of a row with Agent Stats on the member board; beside the 4-row Agents card on the superadmin board.
    defaultSizeByPage: { project: size(3, 2), admin: size(2, 4) },
    minSize: size(2, 2),
    settings: ['resourceGroup'],
  },
  {
    key: 'memberAgentStats',
    page: ['project'],
    group: 'resource',
    titleKey: 'agentStats.AgentStats',
    requires: {
      menuKey: 'agent-summary',
      // The manager refuses agent_summary_list to everyone but superadmins under hideAgents.
      hidden: (config, role) => !!config.hideAgents && role !== 'superadmin',
    },
    kind: 'custom',
    Component: MemberAgentStatsPanel,
    detailLink: listLink('agent-summary', {
      project: 'webui.menu.AgentSummary',
    }),
    defaultSize: size(3, 2),
    minSize: size(2, 2),
  },
  // TODO(needs-backend): BA-8719 - re-add `folderStatus` (FoldersPanel) once
  // the folders a user owns can be counted apart from those shared with them.
  {
    key: 'quotaPerStorageVolume',
    page: ['project'],
    group: 'resource',
    titleKey: 'data.QuotaPerStorageVolume',
    kind: 'custom',
    Component: QuotaPerStorageVolumePanel,
    defaultSize: size(2, 3),
    minSize: size(2, 2),
  },
  {
    key: 'myDeployments',
    page: ['project'],
    group: 'deployment',
    titleKey: 'dashboard.card.MyDeployments',
    requires: { menuKey: 'deployments' },
    kind: 'custom',
    Component: DeploymentStatusPanel,
    detailLink: listLink('deployments', { project: 'webui.menu.Deployments' }),
    // Same as My Recent Sessions.
    defaultSize: size(4, 3),
    minSize: size(2, 2),
    columnSettings: true,
  },
  {
    key: 'myActivity',
    page: ['project'],
    group: 'activity',
    titleKey: 'dashboard.card.MyActivity',
    kind: 'custom',
    Component: AuditLogPanel,
    // A time axis: full width, last on the board. Same size as the admin boards' Audit Log.
    defaultSize: size(6, 4),
    minSize: size(2, 3),
    settings: ['range'],
  },
];

/**
 * The admin pages' cards, in the order the project admin board places them.
 * A card on both pages is one component that reads the page's scope (ADR 0027).
 */
const PROJECT_ADMIN_PANELS: ReadonlyArray<PanelDefinition> = [
  {
    key: 'projectSessionStatus',
    page: ['projectAdmin', 'admin'],
    group: 'session',
    titleKey: 'dashboard.card.SessionStatus',
    kind: 'custom',
    Component: SessionStatusPanel,
    detailLink: RUNNING_SESSIONS,
    defaultSize: size(4, 3),
    minSize: size(2, 2),
  },
  {
    key: 'pendingSessions',
    page: ['projectAdmin', 'admin'],
    group: 'session',
    titleKey: 'dashboard.card.PendingSessions',
    kind: 'custom',
    Component: PendingSessionsPanel,
    detailLink: pendingSessionsLink,
    defaultSize: size(4, 3),
    minSize: size(2, 2),
    settings: ['resourceGroup'],
    columnSettings: true,
  },
  {
    key: 'longRunningSessions',
    page: ['projectAdmin', 'admin'],
    group: 'session',
    titleKey: 'dashboard.card.LongRunningSessions',
    kind: 'custom',
    Component: LongRunningSessionsPanel,
    detailLink: RUNNING_SESSIONS,
    defaultSize: size(4, 3),
    minSize: size(2, 2),
    settings: ['range'],
    // The card reads only the range's start, so a custom end would change nothing.
    maxRangeDays: 0,
    defaultHidden: ['admin'],
  },
  {
    key: 'projectResourceAllocation',
    page: ['projectAdmin', 'admin'],
    group: 'resource',
    titleKey: 'dashboard.card.ResourceAllocation',
    kind: 'custom',
    Component: ResourceAllocationPanel,
    defaultSize: size(2, 3),
    minSize: size(2, 2),
    defaultHidden: ['admin'],
  },
  {
    key: 'projectAllocations',
    page: ['admin'],
    group: 'resource',
    titleKey: 'dashboard.card.ResourceAllocationByProject',
    kind: 'custom',
    Component: ProjectAllocationsPanel,
    defaultSize: size(6, 3),
    minSize: size(3, 3),
    defaultHidden: true,
  },
  {
    key: 'projectDeployments',
    page: ['projectAdmin', 'admin'],
    group: 'deployment',
    titleKey: 'dashboard.card.DeploymentStatus',
    requires: { menuKey: 'deployments' },
    kind: 'custom',
    Component: DeploymentStatusPanel,
    detailLink: listLink('deployments', {
      projectAdmin: 'webui.menu.ProjectDeployments',
      admin: 'webui.menu.Deployments',
    }),
    defaultSize: size(2, 3),
    // A full-width list on the superadmin board, where no 4-column card pairs with it.
    defaultSizeByPage: { admin: size(6, 3) },
    minSize: size(2, 2),
    columnSettings: true,
  },
  {
    key: 'projectFolders',
    page: ['projectAdmin', 'admin'],
    group: 'resource',
    titleKey: 'general.Folders',
    pageTitleKeys: { projectAdmin: 'dashboard.card.ProjectFolders' },
    kind: 'custom',
    Component: FoldersPanel,
    // The project admin scope has no data page: open the user console's one.
    detailLink: ({ page }) =>
      page === 'projectAdmin'
        ? { feature: 'data', labelKey: 'webui.menu.Data', scope: 'project' }
        : page === 'admin'
          ? { feature: 'data', labelKey: 'webui.menu.Data' }
          : null,
    defaultSize: size(3, 2),
    minSize: size(2, 2),
    defaultHidden: ['admin'],
  },
  {
    key: 'projectUsers',
    page: ['projectAdmin', 'admin'],
    group: 'users',
    titleKey: 'webui.menu.Users',
    pageTitleKeys: { projectAdmin: 'dashboard.card.ProjectUsers' },
    kind: 'custom',
    Component: UsersPanel,
    detailLink: listLink('users', {
      projectAdmin: 'webui.menu.ProjectMembers',
      admin: 'webui.menu.Users',
    }),
    defaultSize: size(3, 2),
    minSize: size(2, 2),
    defaultHidden: ['admin'],
  },
  {
    key: 'projectAuditLog',
    page: ['projectAdmin', 'admin'],
    group: 'activity',
    titleKey: 'auditLog.AuditLog',
    kind: 'custom',
    Component: AuditLogPanel,
    // The counts and a four-row page with its pager fit four board rows (96px each).
    defaultSize: size(6, 4),
    minSize: size(2, 3),
    settings: ['range'],
  },
  {
    key: 'resourceGroupCapacity',
    page: ['projectAdmin', 'admin'],
    group: 'resource',
    titleKey: 'dashboard.card.ResourceGroupCapacity',
    kind: 'custom',
    Component: ResourceGroupCapacityPanel,
    defaultSize: size(2, 3),
    minSize: size(2, 2),
    settings: ['resourceGroup'],
    defaultHidden: ['admin'],
  },
];

const SUPERADMIN_ONLY = { role: 'superadmin' } as const;

const LAST_7_DAYS = { range: 'now-7d' } as const;

/** Cards the custom-panel chart engine draws, scoped like every other card on the page. */
const CHART_PANELS: ReadonlyArray<PanelDefinition> = [
  {
    key: 'sessionsCreated',
    page: ALL_PAGES,
    group: 'session',
    titleKey: 'dashboard.card.SessionsCreated',
    kind: 'custom',
    Component: chartCard(
      'session',
      { type: 'area' },
      'dashboard.card.SessionsCreated',
    ),
    detailLink: listLink('session', SESSIONS),
    defaultSize: size(4, 3),
    // Beside My Deployments on the member board; half width beside Sessions by Status and the folder donut.
    defaultSizeByPage: {
      project: size(2, 3),
      projectAdmin: size(3, 3),
      admin: size(3, 3),
    },
    minSize: size(2, 2),
    settings: ['range'],
    defaultSettings: LAST_7_DAYS,
  },
  {
    key: 'sessionsByStatus',
    page: ['projectAdmin', 'admin'],
    group: 'session',
    titleKey: 'dashboard.card.SessionsByStatus',
    kind: 'custom',
    Component: chartCard(
      'session',
      // A donut, not a bar: a bar's six status labels run into each other on a card this wide.
      { type: 'donut', groupBy: 'status', period: true },
      'dashboard.card.SessionsByStatus',
    ),
    detailLink: listLink('session', SESSIONS),
    // Narrower than three columns, the ring gives way to its legend.
    defaultSize: size(3, 3),
    minSize: size(2, 2),
    settings: ['range'],
    defaultSettings: LAST_7_DAYS,
    defaultHidden: ['admin'],
  },
  {
    key: 'foldersByUsageMode',
    page: ['admin'],
    group: 'resource',
    titleKey: 'dashboard.card.FoldersByUsageMode',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: chartCard(
      'vfolder',
      { type: 'donut', groupBy: 'usageMode' },
      'dashboard.card.FoldersByUsageMode',
    ),
    detailLink: listLink('data', { admin: 'webui.menu.Data' }),
    // Narrower than three columns, the ring gives way to its legend.
    defaultSize: size(3, 3),
    minSize: size(2, 2),
  },
];

/** Cards only the superadmin page has: cluster-wide and superadmin-only fields. */
const SUPERADMIN_PANELS: ReadonlyArray<PanelDefinition> = [
  {
    key: 'schedulingFailures',
    page: ['admin'],
    group: 'session',
    titleKey: 'dashboard.card.SchedulingFailures',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: SchedulingFailuresPanel,
    defaultSize: size(4, 4),
    minSize: size(2, 3),
    settings: ['range'],
    // Addable from the sider; boards that already hold it keep it.
    defaultHidden: true,
  },
  {
    key: 'sessionLaunches',
    page: ['admin'],
    group: 'session',
    titleKey: 'dashboard.card.SessionLaunches',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: SessionLaunchesPanel,
    defaultSize: size(2, 3),
    minSize: size(2, 3),
    settings: ['range'],
  },
  {
    key: 'activeAgents',
    page: ['admin'],
    group: 'resource',
    titleKey: 'dashboard.card.Agents',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: AgentsPanel,
    detailLink: listLink(
      'agent',
      { admin: 'webui.menu.Resources' },
      { status: 'ALIVE' },
    ),
    defaultSize: size(4, 4),
    minSize: size(2, 3),
  },
  {
    key: 'agentStats',
    page: ['admin'],
    group: 'resource',
    titleKey: 'agentStats.AgentStats',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: AgentStatsPanel,
    detailLink: listLink('agent', { admin: 'webui.menu.Resources' }),
    defaultSize: size(2, 3),
    minSize: size(2, 2),
  },
  {
    key: 'nodeGpuUtilization',
    page: ALL_PAGES,
    group: 'resource',
    titleKey: 'dashboard.card.NodeGpuUtilization',
    // The manager refuses the preset result to every other role this card considers (ADR 0027).
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: NodeGpuUtilizationPanel,
    detailLink: listLink(
      'deployments',
      { admin: 'webui.menu.PrometheusPreset' },
      { tab: 'prometheus-preset' },
    ),
    defaultSize: size(4, 3),
    minSize: size(2, 3),
    settings: ['range'],
    // On a new superadmin board, where its empty state offers to create the preset; elsewhere from the sider.
    defaultHidden: ['project', 'projectAdmin'],
  },
  {
    key: 'failuresByEntityType',
    page: ['admin'],
    group: 'activity',
    titleKey: 'dashboard.card.FailuresByEntityType',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: FailuresByEntityTypePanel,
    defaultSize: size(2, 3),
    minSize: size(2, 3),
    settings: ['range'],
  },
  {
    key: 'topFailureCauses',
    page: ['admin'],
    group: 'activity',
    titleKey: 'dashboard.card.TopFailureCauses',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: TopFailureCausesPanel,
    defaultSize: size(4, 3),
    minSize: size(2, 3),
    settings: ['range'],
  },
  {
    // The member page's My Recent Sessions over the domain; the key is the one stored boards already carry.
    key: 'recentlyCreatedSession',
    page: ['admin'],
    group: 'session',
    titleKey: 'session.RecentlyCreatedSessions',
    kind: 'custom',
    Component: RecentSessionsPanel,
    detailLink: listLink('session', SESSIONS),
    defaultSize: size(4, 3),
    minSize: size(2, 2),
    defaultHidden: true,
  },
  {
    key: 'resourcePolicies',
    page: ['admin'],
    group: 'resource',
    titleKey: 'dashboard.card.ResourcePolicies',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: ResourcePoliciesPanel,
    detailLink: listLink('resource-policy', {
      admin: 'webui.menu.ResourcePolicies',
    }),
    defaultSize: size(2, 2),
    minSize: size(2, 2),
    defaultHidden: true,
  },
  {
    key: 'failedLogins',
    page: ['admin'],
    group: 'users',
    titleKey: 'dashboard.card.FailedLogins',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: FailedLoginsPanel,
    detailLink: listLink(
      'users',
      { admin: 'webui.menu.Users' },
      { tab: 'credentials' },
    ),
    defaultSize: size(2, 3),
    minSize: size(2, 3),
    settings: ['range'],
    defaultHidden: true,
  },
  {
    key: 'containerRegistries',
    page: ['admin'],
    group: 'other',
    titleKey: 'dashboard.card.ContainerRegistries',
    requires: SUPERADMIN_ONLY,
    kind: 'custom',
    Component: ContainerRegistriesPanel,
    detailLink: listLink(
      'environment',
      { admin: 'webui.menu.Environments' },
      { tab: 'registry' },
    ),
    defaultSize: size(4, 3),
    minSize: size(2, 2),
    defaultHidden: true,
  },
];
const sizesOf = (panelType: PanelType) => {
  const layout = DEFAULT_PANEL_LAYOUTS[panelType];
  return {
    defaultSize: size(layout.columnSpan ?? 2, layout.rowSpan ?? 2),
    minSize: size(
      layout.definition?.minColumnSpan ?? 1,
      layout.definition?.minRowSpan ?? 2,
    ),
  };
};

/** The custom-panel family: one preset per data source, added through the panel modal. */
const PRESET_PANELS: ReadonlyArray<PanelDefinition> = resourceKeys.map(
  (source) => {
    const { labelKey, minRole } = resourceRegistry[source];
    return {
      key: presetKey(source),
      page: ALL_PAGES,
      group: 'other',
      titleKey: labelKey,
      ...(minRole
        ? {
            requires: {
              role: minRole === 'superadmin' ? 'superadmin' : 'projectAdmin',
            },
          }
        : {}),
      kind: 'preset',
      source,
      ...(resourceRegistry[source].supportsResourceGroup
        ? { settings: ['resourceGroup'] as const }
        : {}),
      viz: 'table',
      ...sizesOf('resourceTable'),
      sizeByViz: {
        table: sizesOf('resourceTable'),
        stat: sizesOf('resourceCount'),
        grid: sizesOf('sessionResourceGrid'),
        chart: sizesOf('resourceChart'),
      },
    };
  },
);

/**
 * Where each page's default board places its cards, most important first: on
 * a six-column board each row pairs a 4-column card with the 2-column one that
 * explains it. Cards not listed follow, in catalog order.
 */
const PAGE_ORDER: Record<PanelPage, ReadonlyArray<string>> = {
  project: [
    'mySession',
    'myTotalResource',
    'myResource',
    'start.recentHistory',
    'start.session',
    'start.batchSession',
    'start.folder',
    'start.deployment',
    'start.url',
    'myRecentSessions',
    'quotaPerStorageVolume',
    'myDeployments',
    'sessionsCreated',
    'totalResourceWithinResourceGroup',
    'memberAgentStats',
    'myActivity',
  ],
  projectAdmin: [
    'projectSessionStatus',
    'projectResourceAllocation',
    'pendingSessions',
    'resourceGroupCapacity',
    'longRunningSessions',
    'projectDeployments',
    'sessionsCreated',
    'sessionsByStatus',
    'projectUsers',
    'projectFolders',
    'projectAuditLog',
  ],
  admin: [
    'projectSessionStatus',
    'agentStats',
    'pendingSessions',
    'sessionLaunches',
    'activeAgents',
    'totalResourceWithinResourceGroup',
    'sessionsCreated',
    'foldersByUsageMode',
    'projectDeployments',
    // The audit log cards stay together, failures first.
    'topFailureCauses',
    'failuresByEntityType',
    'projectAuditLog',
  ],
};

const withPageOrder = (definition: PanelDefinition): PanelDefinition => {
  const order = _.fromPairs(
    ALL_PAGES.flatMap((page) => {
      const index = PAGE_ORDER[page].indexOf(definition.key);
      return index === -1 ? [] : [[page, index]];
    }),
  );
  return _.isEmpty(order) ? definition : { ...definition, order };
};

export const PANEL_CATALOG: ReadonlyArray<PanelDefinition> = [
  ...MEMBER_PANELS,
  ...PROJECT_ADMIN_PANELS,
  ...SUPERADMIN_PANELS,
  ...CHART_PANELS,
  ...PRESET_PANELS,
].map(withPageOrder);
