/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary, { ErrorView } from './components/BAIErrorBoundary';
import {
  DefaultProvidersForReactRoot,
  RoutingEventHandler,
} from './components/DefaultProviders';
import DevReviewRouteLabel, {
  isDevReviewOverlayEnabled,
} from './components/DevReviewRouteLabel';
import LocationStateBreadCrumb from './components/LocationStateBreadCrumb';
import LoginView from './components/LoginView';
import MainLayoutLoader from './components/MainLayout/MainLayoutLoader';
import ReservoirFeatureGate from './components/ReservoirFeatureGate';
import RouteDocumentTitle from './components/RouteDocumentTitle';
import RouteErrorBoundary from './components/RouteErrorBoundary';
import StorageHostFetchErrorBoundary from './components/StorageHostFetchErrorBoundary';
import UserSettingsRouteRedirect from './components/UserSettingsRouteRedirect';
import WebUINavigate from './components/WebUINavigate';
import { getActAsTarget } from './helper/actAs';
import { persistPostLoginState } from './helper/loginSessionAuth';
import { useSuspendedBackendaiClient } from './hooks';
import { diagnosticsBadgeSeverityAtom } from './hooks/diagnosticsBadgeSeverity';
import { useMyAppConfig } from './hooks/useAppConfig';
import { useBAISettingUserState } from './hooks/useBAISetting';
import { useCurrentProjectValue } from './hooks/useCurrentProject';
import { LogoutEventHandler } from './hooks/useLogout';
import { useSToken } from './hooks/useSToken';
import { pluginApiEndpointState } from './hooks/useWebUIPluginState';
import Page404 from './pages/Page404/Page404';
import UnknownRoutePage from './pages/UnknownRoutePage/UnknownRoutePage';
import { preloadAfterSignIn } from './preload';
import { toProjectContext } from './types/projectContext';
import { useTheme } from '@lablup/ui-common/theme';
import { BAISkeleton, BAIFlex, BAICard } from 'backend.ai-ui';
import { useSetAtom } from 'jotai';
import { parseAsString, useQueryStates } from 'nuqs';
import React, { Suspense, useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { RouteObject, useParams } from 'react-router-dom';

const ComputeSessionListPage = React.lazy(
  () => import('./pages/ComputeSessionListPage/ComputeSessionListPage'),
);
const VFolderNodeListPage = React.lazy(
  () => import('./pages/VFolderNodeListPage/VFolderNodeListPage'),
);

const InformationPage = React.lazy(
  () => import('./pages/InformationPage/InformationPage'),
);
// Astryx/StyleX foundation probe (to-astryx ticket 01).
const AstryxStylexProbePage = React.lazy(
  () => import('./pages/AstryxStylexProbePage/AstryxStylexProbePage'),
);
const DashboardPage = React.lazy(
  () => import('./pages/DashboardPage/DashboardPage'),
);
const AdminDashboardPage = React.lazy(
  () => import('./pages/AdminDashboardPage/AdminDashboardPage'),
);
const EnvironmentPage = React.lazy(
  () => import('./pages/EnvironmentPage/EnvironmentPage'),
);
const MyEnvironmentPage = React.lazy(
  () => import('./pages/MyEnvironmentPage/MyEnvironmentPage'),
);
const SessionLauncherPage = React.lazy(
  () => import('./pages/SessionLauncherPage/SessionLauncherPage'),
);
const ResourcePolicyPage = React.lazy(
  () => import('./pages/ResourcePolicyPage/ResourcePolicyPage'),
);
const ResourcesPage = React.lazy(
  () => import('./pages/ResourcesPage/ResourcesPage'),
);
const FolderExplorerOpener = React.lazy(
  () => import('./components/FolderExplorerOpener'),
);
const FolderInvitationResponseModalOpener = React.lazy(
  () => import('./components/FolderInvitationResponseModalOpener'),
);
const FileUploadManager = React.lazy(
  () => import('./components/FileUploadManager'),
);
// The route tree's own elements, preloaded with the shell (lazyMainLayout).
const AdminScopeLayout = React.lazy(
  () => import('./components/MainLayout/AdminScopeLayout'),
);
const ProjectScopeLayout = React.lazy(
  () => import('./components/MainLayout/ProjectScopeLayout'),
);
const RouteAccessGuard = React.lazy(
  () => import('./components/RouteAccessGuard'),
);
const loadMenuRedirects = () => import('./components/MenuRedirects');
const loadLegacyRedirects = () => import('./components/legacyRedirects');
const DefaultMenuRedirect = React.lazy(() =>
  loadMenuRedirects().then((m) => ({ default: m.DefaultMenuRedirect })),
);
const RootRedirect = React.lazy(() =>
  loadMenuRedirects().then((m) => ({ default: m.RootRedirect })),
);
const ScopeIndexRedirect = React.lazy(() =>
  loadMenuRedirects().then((m) => ({ default: m.ScopeIndexRedirect })),
);
const AdminSharedPageRedirect = React.lazy(() =>
  loadMenuRedirects().then((m) => ({ default: m.AdminSharedPageRedirect })),
);
const AdminRedirect = React.lazy(() =>
  loadLegacyRedirects().then((m) => ({ default: m.AdminRedirect })),
);
const ProjectScopedRedirect = React.lazy(() =>
  loadLegacyRedirects().then((m) => ({ default: m.ProjectScopedRedirect })),
);
const ProjectStartRedirect = React.lazy(() =>
  loadLegacyRedirects().then((m) => ({ default: m.ProjectStartRedirect })),
);
// Only an sToken URL renders it.
const STokenLoginBoundary = React.lazy(() =>
  import('./components/STokenLoginBoundary').then((m) => ({
    default: m.STokenLoginBoundary,
  })),
);

const WebMCPGlobalTools = React.lazy(
  () => import('./components/WebMCPGlobalTools'),
);
// Superadmin only; runs after the shell is up.
const AutoDiagnosticsRunner = React.lazy(
  () => import('./components/AutoDiagnosticsRunner'),
);
const UserSettingsModalOpener = React.lazy(
  () => import('./components/UserSettingsModalOpener'),
);

const DeploymentListPage = React.lazy(
  () => import('./pages/DeploymentListPage/DeploymentListPage'),
);
const DeploymentDetailPage = React.lazy(
  () => import('./pages/DeploymentDetailPage/DeploymentDetailPage'),
);
const AppAddressListPage = React.lazy(
  () => import('./pages/AppAddressListPage/AppAddressListPage'),
);
const AppAddressDetailPage = React.lazy(
  () => import('./pages/AppAddressDetailPage/AppAddressDetailPage'),
);
const AdminDeploymentPage = React.lazy(
  () => import('./pages/AdminDeploymentPage/AdminDeploymentPage'),
);
const CliLoginPage = React.lazy(
  () => import('./pages/CliLoginPage/CliLoginPage'),
);
const InteractiveLoginPage = React.lazy(
  () => import('./pages/InteractiveLoginPage/InteractiveLoginPage'),
);
const AdminUsersPage = React.lazy(
  () => import('./pages/AdminUsersPage/AdminUsersPage'),
);

const AgentSummaryPage = React.lazy(
  () => import('./pages/AgentSummaryPage/AgentSummaryPage'),
);
const MaintenancePage = React.lazy(
  () => import('./pages/MaintenancePage/MaintenancePage'),
);
const DiagnosticsPage = React.lazy(
  () => import('./pages/DiagnosticsPage/DiagnosticsPage'),
);
const StatisticsPage = React.lazy(
  () => import('./pages/StatisticsPage/StatisticsPage'),
);
const SessionDetailAndContainerLogOpenerLegacy = React.lazy(
  () => import('./components/SessionDetailAndContainerLogOpenerLegacy'),
);
const ProjectPage = React.lazy(() => import('./pages/ProjectPage/ProjectPage'));
const ProductAnalytics = React.lazy(
  () => import('./components/ProductAnalytics'),
);

const ChatPage = React.lazy(() => import('./pages/ChatPage/ChatPage'));

const AIAgentPage = React.lazy(() => import('./pages/AIAgentPage/AIAgentPage'));
const ReservoirPage = React.lazy(
  () => import('./pages/ReservoirPage/ReservoirPage'),
);
const ReservoirArtifactDetailPage = React.lazy(
  () =>
    import('./pages/ReservoirArtifactDetailPage/ReservoirArtifactDetailPage'),
);

const SchedulerPage = React.lazy(
  () => import('./pages/SchedulerPage/SchedulerPage'),
);
const SchedulingProfileDetailPage = React.lazy(
  () =>
    import('./pages/SchedulingProfileDetailPage/SchedulingProfileDetailPage'),
);
const BrandingPage = React.lazy(
  () => import('./pages/BrandingPage/BrandingPage'),
);
const WebUISettingsPage = React.lazy(
  () => import('./pages/WebUISettingsPage/WebUISettingsPage'),
);
const RBACManagementPage = React.lazy(
  () => import('./pages/RBACManagementPage/RBACManagementPage'),
);
const AdminSessionPage = React.lazy(
  () => import('./pages/AdminSessionPage/AdminSessionPage'),
);
const AdminIngressGatewayGroupListPage = React.lazy(
  () =>
    import('./pages/AdminIngressGatewayGroupListPage/AdminIngressGatewayGroupListPage'),
);
const AdminIngressGatewayGroupDetailPage = React.lazy(
  () =>
    import('./pages/AdminIngressGatewayGroupDetailPage/AdminIngressGatewayGroupDetailPage'),
);
const AdminRuntimeVariantDetailPage = React.lazy(
  () =>
    import('./pages/AdminRuntimeVariantDetailPage/AdminRuntimeVariantDetailPage'),
);
const AdminDeploymentPresetSettingPage = React.lazy(
  () =>
    import('./pages/AdminDeploymentPresetSettingPage/AdminDeploymentPresetSettingPage'),
);
const AdminVFolderNodeListPage = React.lazy(
  () => import('./pages/AdminVFolderNodeListPage/AdminVFolderNodeListPage'),
);
const AdminAuditLogPage = React.lazy(
  () => import('./pages/AdminAuditLogPage/AdminAuditLogPage'),
);
const ProjectAdminAuditLogPage = React.lazy(
  () => import('./pages/ProjectAdminAuditLogPage/ProjectAdminAuditLogPage'),
);
const ProjectAdminUsersPage = React.lazy(
  () => import('./pages/ProjectAdminUsersPage/ProjectAdminUsersPage'),
);
const ProjectAdminDeploymentsPage = React.lazy(
  () =>
    import('./pages/ProjectAdminDeploymentsPage/ProjectAdminDeploymentsPage'),
);
const SessionDetailPage = React.lazy(
  () => import('./pages/SessionDetailPage/SessionDetailPage'),
);
const ProjectAdminSessionPage = React.lazy(
  () => import('./pages/ProjectAdminSessionPage/ProjectAdminSessionPage'),
);
const EmailVerificationPage = React.lazy(
  () => import('./pages/EmailVerificationPage/EmailVerificationPage'),
);
const ChangePasswordPage = React.lazy(
  () => import('./pages/ChangePasswordPage/ChangePasswordPage'),
);
const EduAppLauncherPage = React.lazy(
  () => import('./pages/EduAppLauncherPage/EduAppLauncherPage'),
);
const ModelStoreListPageV2 = React.lazy(
  () => import('./pages/ModelStoreListPageV2/ModelStoreListPageV2'),
);

/**
 * MainLayout children routes - these are the actual page routes
 */
export const mainLayoutChildRoutes: RouteObject[] = [
  {
    // Redirect to first available menu when accessing root path
    index: true,
    Component: RootRedirect,
  },
  {
    //for electron dev mode
    path: '/build/electron-app/app/index.html',
    Component: RootRedirect,
  },
  {
    //for electron prod mode
    path: '/app/index.html',
    Component: RootRedirect,
  },
  // --- New scope-aware subtrees ---
  // Project scope subtree: `/project/:projectName/*` (general user menu) plus
  // the nested `admin` segment for project-admin pages. Relative child paths +
  // `handle.{scope,menuKey}` metadata drive the scope-aware primitives
  // (`useRouteScope`, `useCurrentMenuKey`).
  {
    path: 'project/:projectName',
    element: <ProjectScopeLayout />,
    children: [
      // Bare `/project/:name` -> first available general menu item within
      // this project (same behavior as the root `/` index).
      { index: true, Component: DefaultMenuRedirect },
      // Router-owned 404: any URL unmatched within this scope falls here
      // (plugin-aware — see UnknownRoutePage).
      {
        path: '*',
        handle: { hideBreadcrumb: true, notFound: true },
        Component: UnknownRoutePage,
      },
      {
        // Astryx/StyleX foundation probe (to-astryx ticket 01). Not linked
        // from any menu; remove once real Astryx pages carry authored styles.
        path: 'stylex-probe',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <AstryxStylexProbePage />
          </Suspense>
        ),
        handle: { hideBreadcrumb: true },
      },
      {
        // The Start page is retired; its actions are dashboard cards.
        path: 'start',
        Component: ProjectStartRedirect,
        handle: { scope: 'project' },
      },
      {
        path: 'dashboard',
        Component: () => {
          return (
            <BAIErrorBoundary>
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <DashboardPage />
              </Suspense>
            </BAIErrorBoundary>
          );
        },
        handle: {
          scope: 'project',
          menuKey: 'dashboard',
          labelKey: 'webui.menu.Dashboard',
        },
      },
      {
        path: 'session',
        handle: {
          scope: 'project',
          menuKey: 'session',
          labelKey: 'webui.menu.Sessions',
        },
        children: [
          {
            index: true,
            Component: () => {
              useSuspendedBackendaiClient();
              // Page-level ambient narrowing (ADR-0001): general session
              // page — the opener's session-detail drawer compares against
              // the current project.
              const currentProject = useCurrentProjectValue();
              return (
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <ComputeSessionListPage />
                  <SessionDetailAndContainerLogOpenerLegacy
                    project={toProjectContext(currentProject)}
                  />
                </Suspense>
              );
            },
            handle: { scope: 'project', menuKey: 'session' },
          },
          {
            path: ':sessionId',
            element: (
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <SessionDetailPage />
              </Suspense>
            ),
            handle: {
              scope: 'project',
              menuKey: 'session',
              hideBreadcrumb: true,
            },
          },
          {
            path: 'start',
            Component: () => {
              const { token } = useTheme();
              return (
                <BAIFlex
                  direction="column"
                  gap="ms"
                  align="stretch"
                  style={{ paddingBottom: token('--spacing-4') }}
                >
                  <LocationStateBreadCrumb />
                  <StorageHostFetchErrorBoundary>
                    <Suspense
                      fallback={
                        <BAIFlex direction="column" style={{ maxWidth: 700 }}>
                          <BAISkeleton rows={4} />
                        </BAIFlex>
                      }
                    >
                      <SessionLauncherPage />
                    </Suspense>
                  </StorageHostFetchErrorBoundary>
                </BAIFlex>
              );
            },
            handle: {
              scope: 'project',
              menuKey: 'session',
              labelKey: 'session.launcher.StartNewSession',
            },
          },
        ],
      },
      {
        path: 'deployments',
        handle: {
          scope: 'project',
          menuKey: 'deployments',
          labelKey: 'webui.menu.Deployments',
        },
        children: [
          {
            index: true,
            Component: () => {
              const { t } = useTranslation();
              useSuspendedBackendaiClient();
              return (
                <Suspense
                  fallback={
                    <BAICard title={t('webui.menu.Deployments')} loading />
                  }
                >
                  <DeploymentListPage />
                </Suspense>
              );
            },
            handle: { scope: 'project', menuKey: 'deployments' },
          },
          {
            path: ':deploymentId',
            element: (
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <DeploymentDetailPage />
              </Suspense>
            ),
            handle: {
              scope: 'project',
              menuKey: 'deployments',
              labelKey: 'webui.menu.DeploymentDetail',
            },
          },
        ],
      },
      {
        path: 'app-addresses',
        handle: {
          scope: 'project',
          menuKey: 'app-addresses',
          labelKey: 'webui.menu.AppAddresses',
        },
        children: [
          {
            index: true,
            Component: () => {
              const { t } = useTranslation();
              useSuspendedBackendaiClient();
              return (
                <Suspense
                  fallback={
                    <BAICard title={t('webui.menu.AppAddresses')} loading />
                  }
                >
                  <AppAddressListPage />
                </Suspense>
              );
            },
            handle: { scope: 'project', menuKey: 'app-addresses' },
          },
          {
            path: ':addressId',
            element: (
              <BAIErrorBoundary>
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <AppAddressDetailPage />
                </Suspense>
              </BAIErrorBoundary>
            ),
            handle: {
              scope: 'project',
              menuKey: 'app-addresses',
              hideBreadcrumb: true,
            },
          },
        ],
      },
      {
        path: 'model-store',
        Component: () => (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <ModelStoreListPageV2 />
          </Suspense>
        ),
        handle: {
          scope: 'project',
          menuKey: 'model-store',
          labelKey: 'data.ModelStore',
        },
      },
      {
        path: 'chat/:id?',
        Component: () => {
          useSuspendedBackendaiClient();
          return (
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <ChatPage />
            </Suspense>
          );
        },
        handle: {
          scope: 'project',
          menuKey: 'chat',
          labelKey: 'webui.menu.Chat',
        },
      },
      {
        path: 'data',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <VFolderNodeListPage />
          </Suspense>
        ),
        handle: {
          scope: 'project',
          menuKey: 'data',
          labelKey: 'webui.menu.Data',
        },
      },
      {
        path: 'my-environment',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <MyEnvironmentPage />
          </Suspense>
        ),
        handle: {
          scope: 'project',
          menuKey: 'my-environment',
          labelKey: 'webui.menu.MyEnvironments',
        },
      },
      {
        path: 'agent-summary',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <AgentSummaryPage />
          </Suspense>
        ),
        handle: {
          scope: 'project',
          menuKey: 'agent-summary',
          labelKey: 'webui.menu.AgentSummary',
        },
      },
      {
        path: 'statistics',
        Component: () => {
          useSuspendedBackendaiClient();
          return (
            <Suspense
              fallback={
                <BAIFlex direction="column" style={{ maxWidth: 700 }}>
                  <BAISkeleton rows={4} />
                </BAIFlex>
              }
            >
              <StatisticsPage />
            </Suspense>
          );
        },
        handle: {
          scope: 'project',
          menuKey: 'statistics',
          labelKey: 'webui.menu.Statistics',
        },
      },
      {
        path: 'ai-agent',
        Component: () => {
          const [experimentalAIAgents] = useBAISettingUserState(
            'experimental_ai_agents',
          );
          return experimentalAIAgents ? (
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <AIAgentPage />
            </Suspense>
          ) : (
            <WebUINavigate to={'/dashboard'} replace />
          );
        },
        handle: {
          scope: 'project',
          menuKey: 'ai-agent',
          labelKey: 'webui.menu.AIAgents',
        },
      },
      // --- project-admin scope: /project/:projectName/admin/* ---
      {
        path: 'admin',
        // Subtree default (FR-3383): project-admin pages need superadmin
        // or project-admin rights over the URL project.
        handle: { access: 'projectAdmin' },
        children: [
          // Bare `/project/:name/admin` -> first project-admin menu item.
          { index: true, element: <ScopeIndexRedirect scope="projectAdmin" /> },
          // Router-owned 404: any URL unmatched within this scope falls here
          // (plugin-aware — see UnknownRoutePage).
          {
            path: '*',
            handle: { hideBreadcrumb: true, notFound: true },
            Component: UnknownRoutePage,
          },
          {
            // Domain admins reach it by URL through the subtree default; the menu hides it.
            path: 'dashboard',
            Component: () => (
              <BAIErrorBoundary>
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <AdminDashboardPage page="projectAdmin" />
                </Suspense>
              </BAIErrorBoundary>
            ),
            handle: {
              scope: 'projectAdmin',
              menuKey: 'admin-dashboard',
              labelKey: 'webui.menu.Dashboard',
            },
          },
          {
            path: 'chat/:id?',
            Component: () => {
              useSuspendedBackendaiClient();
              return (
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <ChatPage />
                </Suspense>
              );
            },
            handle: {
              scope: 'projectAdmin',
              menuKey: 'admin-chat',
              labelKey: 'webui.menu.Chat',
            },
          },
          {
            path: 'session',
            handle: {
              scope: 'projectAdmin',
              menuKey: 'project-admin-session',
              labelKey: 'webui.menu.ProjectSessions',
            },
            children: [
              {
                index: true,
                Component: () => {
                  useSuspendedBackendaiClient();
                  return (
                    <Suspense fallback={<BAISkeleton rows={4} />}>
                      <ProjectAdminSessionPage />
                    </Suspense>
                  );
                },
                handle: {
                  scope: 'projectAdmin',
                  menuKey: 'project-admin-session',
                },
              },
              {
                path: ':sessionId',
                element: (
                  <Suspense fallback={<BAISkeleton rows={4} />}>
                    <SessionDetailPage />
                  </Suspense>
                ),
                handle: {
                  scope: 'projectAdmin',
                  menuKey: 'project-admin-session',
                  hideBreadcrumb: true,
                },
              },
            ],
          },
          {
            path: 'deployments',
            handle: {
              scope: 'projectAdmin',
              menuKey: 'project-admin-deployments',
              labelKey: 'webui.menu.ProjectDeployments',
            },
            children: [
              {
                index: true,
                Component: () => {
                  useSuspendedBackendaiClient();
                  return (
                    <Suspense fallback={<BAISkeleton rows={4} />}>
                      <ProjectAdminDeploymentsPage />
                    </Suspense>
                  );
                },
                handle: {
                  scope: 'projectAdmin',
                  menuKey: 'project-admin-deployments',
                },
              },
              {
                path: ':deploymentId',
                element: (
                  <Suspense fallback={<BAISkeleton rows={4} />}>
                    <DeploymentDetailPage />
                  </Suspense>
                ),
                handle: {
                  scope: 'projectAdmin',
                  menuKey: 'project-admin-deployments',
                  labelKey: 'webui.menu.DeploymentDetail',
                },
              },
            ],
          },
          {
            path: 'audit-log',
            Component: () => {
              useSuspendedBackendaiClient();
              const currentProject = useCurrentProjectValue();
              return (
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <ProjectAdminAuditLogPage />
                  <SessionDetailAndContainerLogOpenerLegacy
                    project={toProjectContext(currentProject)}
                  />
                </Suspense>
              );
            },
            handle: {
              scope: 'projectAdmin',
              menuKey: 'project-admin-audit-log',
              labelKey: 'auditLog.AuditLog',
            },
          },
          {
            path: 'users',
            Component: () => {
              useSuspendedBackendaiClient();
              return (
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <ProjectAdminUsersPage />
                </Suspense>
              );
            },
            handle: {
              scope: 'projectAdmin',
              menuKey: 'project-admin-users',
              labelKey: 'webui.menu.ProjectMembers',
            },
          },
        ],
      },
    ],
  },
  // Global admin subtree: `/admin/*`. Segment names follow the confirmed scope
  // decisions (e.g. `credential -> users`, `admin-session -> session`,
  // `admin-data -> data`). `handle.menuKey` preserves the legacy menu key so
  // role gating / sider highlighting keep working unchanged.
  {
    path: 'admin',
    element: <AdminScopeLayout />,
    // Subtree default (FR-3383): the pages a domain admin reaches (Users,
    // Sessions) need a superadmin or `scope_admin` on the own domain. Every
    // other leaf overrides with `access: 'superadmin'`.
    handle: { access: 'admin' },
    children: [
      // Bare `/admin` -> first admin menu item. Inherits the subtree's
      // 'admin' requirement, so the /admin namespace (including its root) is
      // for a superadmin or a domain admin — project admins get the forbidden
      // page.
      { index: true, element: <ScopeIndexRedirect scope="admin" /> },
      // Router-owned 404: any URL unmatched within this scope falls here
      // (plugin-aware — see UnknownRoutePage).
      {
        path: '*',
        handle: { hideBreadcrumb: true, notFound: true },
        Component: UnknownRoutePage,
      },
      {
        path: 'session',
        handle: {
          scope: 'admin',
          menuKey: 'admin-session',
          labelKey: 'webui.menu.Sessions',
        },
        children: [
          {
            index: true,
            element: (
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <AdminSessionPage />
              </Suspense>
            ),
            handle: { scope: 'admin', menuKey: 'admin-session' },
          },
          {
            path: ':sessionId',
            element: (
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <SessionDetailPage />
              </Suspense>
            ),
            handle: {
              scope: 'admin',
              menuKey: 'admin-session',
              hideBreadcrumb: true,
            },
          },
        ],
      },
      {
        path: 'deployments',
        handle: {
          scope: 'admin',
          menuKey: 'admin-deployments',
          access: 'superadmin',
          labelKey: 'webui.menu.Serving',
        },
        children: [
          {
            index: true,
            Component: () => {
              return (
                <BAIErrorBoundary>
                  <Suspense fallback={<BAICard loading />}>
                    <AdminDeploymentPage />
                  </Suspense>
                </BAIErrorBoundary>
              );
            },
            handle: {
              scope: 'admin',
              menuKey: 'admin-deployments',
              access: 'superadmin',
            },
          },
          {
            path: 'deployment-presets/new',
            element: (
              <BAIErrorBoundary>
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <AdminDeploymentPresetSettingPage />
                </Suspense>
              </BAIErrorBoundary>
            ),
            handle: {
              scope: 'admin',
              menuKey: 'admin-deployments',
              access: 'superadmin',
              labelKey: 'adminDeploymentPreset.CreatePreset',
            },
          },
          {
            path: 'deployment-presets/:presetId/edit',
            element: (
              <BAIErrorBoundary>
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <AdminDeploymentPresetSettingPage />
                </Suspense>
              </BAIErrorBoundary>
            ),
            handle: {
              scope: 'admin',
              menuKey: 'admin-deployments',
              access: 'superadmin',
              labelKey: 'adminDeploymentPreset.EditPreset',
            },
          },
          {
            path: 'runtime-variants',
            handle: {
              scope: 'admin',
              menuKey: 'admin-deployments',
              access: 'superadmin',
              labelKey: 'adminRuntimeVariant.TabTitle',
              altPath: '/admin/deployments?tab=runtime-variants',
            },
            children: [
              {
                index: true,
                element: (
                  <WebUINavigate
                    to="/admin/deployments?tab=runtime-variants"
                    replace
                  />
                ),
              },
              {
                path: ':runtimeVariantId',
                element: (
                  <BAIErrorBoundary>
                    <Suspense fallback={<BAISkeleton rows={4} />}>
                      <AdminRuntimeVariantDetailPage />
                    </Suspense>
                  </BAIErrorBoundary>
                ),
                handle: {
                  scope: 'admin',
                  menuKey: 'admin-deployments',
                  access: 'superadmin',
                  labelKey: 'adminRuntimeVariant.DetailTitle',
                },
              },
            ],
          },
          {
            path: ':deploymentId',
            element: (
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <DeploymentDetailPage />
              </Suspense>
            ),
            handle: {
              scope: 'admin',
              menuKey: 'admin-deployments',
              access: 'superadmin',
              labelKey: 'webui.menu.DeploymentDetail',
            },
          },
        ],
      },
      {
        path: 'data',
        Component: () => {
          useSuspendedBackendaiClient();
          return (
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <AdminVFolderNodeListPage />
            </Suspense>
          );
        },
        handle: {
          scope: 'admin',
          menuKey: 'admin-data',
          access: 'superadmin',
          labelKey: 'webui.menu.Data',
        },
      },
      {
        path: 'dashboard',
        Component: () => (
          <BAIErrorBoundary>
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <AdminDashboardPage page="admin" />
            </Suspense>
          </BAIErrorBoundary>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'admin-dashboard',
          access: 'superadmin',
          labelKey: 'webui.menu.Dashboard',
        },
      },
      {
        path: 'chat/:id?',
        Component: () => {
          useSuspendedBackendaiClient();
          return (
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <ChatPage />
            </Suspense>
          );
        },
        handle: {
          scope: 'admin',
          menuKey: 'admin-chat',
          access: 'superadmin',
          labelKey: 'webui.menu.Chat',
        },
      },
      {
        path: 'users',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <AdminUsersPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'credential',
          labelKey: 'webui.menu.UserCredentials&Policies',
        },
      },
      {
        path: 'environment',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <EnvironmentPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'environment',
          access: 'superadmin',
          labelKey: 'webui.menu.Environments',
        },
      },
      {
        path: 'resource-policy',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <ResourcePolicyPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'resource-policy',
          access: 'superadmin',
          labelKey: 'webui.menu.ResourcePolicies',
        },
      },
      {
        path: 'reservoir',
        element: <ReservoirFeatureGate />,
        handle: {
          scope: 'admin',
          menuKey: 'reservoir',
          access: 'superadmin',
          labelKey: 'webui.menu.Reservoir',
        },
        children: [
          {
            index: true,
            element: (
              <Suspense
                fallback={
                  <BAIFlex direction="column" style={{ maxWidth: 700 }}>
                    <BAISkeleton rows={4} />
                  </BAIFlex>
                }
              >
                <ReservoirPage />
              </Suspense>
            ),
            handle: { scope: 'admin', menuKey: 'reservoir' },
          },
          {
            path: ':artifactId',
            element: (
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <ReservoirArtifactDetailPage />
              </Suspense>
            ),
            handle: {
              scope: 'admin',
              menuKey: 'reservoir',
              labelKey: 'webui.menu.ArtifactDetails',
            },
          },
        ],
      },
      {
        path: 'audit-log',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <AdminAuditLogPage />
            {/* Super-admin page (ADR-0001): no ambient project context. */}
            <SessionDetailAndContainerLogOpenerLegacy project={null} />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'admin-audit-log',
          access: 'superadmin',
          labelKey: 'auditLog.AuditLog',
        },
      },
      {
        path: 'scheduler',
        handle: {
          scope: 'admin',
          menuKey: 'scheduler',
          access: 'superadmin',
          labelKey: 'webui.menu.Scheduler',
        },
        children: [
          {
            index: true,
            element: (
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <SchedulerPage />
                {/* Super-admin page (ADR-0001): no ambient project context —
                    the session-detail project-mismatch alert is suppressed. */}
                <SessionDetailAndContainerLogOpenerLegacy project={null} />
              </Suspense>
            ),
            handle: { scope: 'admin', menuKey: 'scheduler' },
          },
          {
            path: 'profiles/:profileId',
            element: (
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <SchedulingProfileDetailPage />
              </Suspense>
            ),
            handle: {
              scope: 'admin',
              menuKey: 'scheduler',
              access: 'superadmin',
              labelKey: 'webui.menu.SchedulingProfileDetail',
            },
          },
        ],
      },
      {
        path: 'agent',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <ResourcesPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'agent',
          access: 'superadmin',
          labelKey: 'webui.menu.Resources',
        },
      },
      {
        path: 'ingress-gateway-groups',
        handle: {
          scope: 'admin',
          menuKey: 'ingress-gateway-group',
          access: 'superadmin',
          labelKey: 'webui.menu.IngressGatewayGroups',
        },
        children: [
          {
            index: true,
            element: (
              <BAIErrorBoundary>
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <AdminIngressGatewayGroupListPage />
                </Suspense>
              </BAIErrorBoundary>
            ),
            handle: { scope: 'admin', menuKey: 'ingress-gateway-group' },
          },
          {
            path: ':ingressGatewayGroupId',
            element: (
              <BAIErrorBoundary>
                <Suspense fallback={<BAISkeleton rows={4} />}>
                  <AdminIngressGatewayGroupDetailPage />
                </Suspense>
              </BAIErrorBoundary>
            ),
            handle: {
              scope: 'admin',
              menuKey: 'ingress-gateway-group',
              access: 'superadmin',
              labelKey: 'ingressGatewayGroup.DetailTitle',
            },
          },
        ],
      },
      {
        // Old URLs of the ingress gateway group pages.
        path: 'ingress-groups',
        children: [
          {
            index: true,
            Component: () => (
              <AdminRedirect featureKey="ingress-gateway-groups" />
            ),
          },
          {
            path: ':id',
            Component: () => (
              <AdminRedirect
                featureKey="ingress-gateway-groups"
                options={{ param: 'id' }}
              />
            ),
          },
        ],
      },
      {
        path: 'project',
        element: (
          <BAIErrorBoundary>
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <ProjectPage />
            </Suspense>
          </BAIErrorBoundary>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'project',
          access: 'superadmin',
          labelKey: 'webui.menu.Projects',
        },
      },
      {
        // Configurations lives in the System Settings page (#10684); the
        // old URL keeps its menu key so the block list and 401 still apply.
        path: 'settings',
        element: (
          <WebUINavigate
            to="/admin/system-settings?tab=configurations"
            replace
          />
        ),
        handle: {
          scope: 'admin',
          menuKey: 'settings',
          access: 'superadmin',
        },
      },
      {
        path: 'maintenance',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <MaintenancePage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'maintenance',
          access: 'superadmin',
          labelKey: 'webui.menu.Maintenance',
        },
      },
      {
        path: 'diagnostics',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <DiagnosticsPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'diagnostics',
          access: 'superadmin',
          labelKey: 'webui.menu.Diagnostics',
        },
      },
      {
        path: 'rbac',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <RBACManagementPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'rbac',
          access: 'superadmin',
          labelKey: 'webui.menu.RBACManagement',
        },
      },
      {
        path: 'branding',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <BrandingPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'branding',
          access: 'superadmin',
          labelKey: 'webui.menu.Branding',
        },
      },
      {
        path: 'system-settings',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <WebUISettingsPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'system-settings',
          access: 'superadmin',
          labelKey: 'webui.menu.SystemSettings',
        },
      },
      {
        path: 'information',
        element: (
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <InformationPage />
          </Suspense>
        ),
        handle: {
          scope: 'admin',
          menuKey: 'information',
          access: 'superadmin',
          labelKey: 'webui.menu.Information',
        },
      },
    ],
  },
  // --- Backward-compat redirect shims (old flat URLs -> canonical) ---
  // Legacy flat redirect shims. Old, project-less URLs `replace`-redirect to
  // the new canonical scope-aware paths so deep links / bookmarks / external
  // `react-navigate` events keep working.
  //
  // Class A (static admin): no runtime project needed.
  // Class B (runtime project): inject the current project NAME via
  // `useActiveProjectName()`; render the "no accessible projects" notice when none is resolvable.
  // --- Class B: user (project) scope ---
  {
    path: '/start',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="dashboard" />
    ),
    handle: { labelKey: 'webui.menu.Dashboard' },
  },
  {
    path: '/dashboard',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="dashboard" />
    ),
    handle: { labelKey: 'webui.menu.Dashboard' },
  },
  {
    // alias -> dashboard
    path: '/summary',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="dashboard" />
    ),
    handle: { labelKey: 'webui.menu.Summary' },
  },
  {
    path: '/session',
    handle: { labelKey: 'webui.menu.Sessions' },
    children: [
      {
        index: true,
        Component: () => (
          <ProjectScopedRedirect scope="project" featureKey="session" />
        ),
      },
      {
        path: '/session/start',
        Component: () => (
          <ProjectScopedRedirect
            scope="project"
            featureKey="session"
            options={{ subPath: 'start' }}
          />
        ),
        handle: { labelKey: 'session.launcher.StartNewSession' },
      },
    ],
  },
  {
    // alias -> session
    path: '/job',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="session" />
    ),
    handle: { labelKey: 'webui.menu.Sessions' },
  },
  {
    path: '/deployments',
    handle: { labelKey: 'webui.menu.Deployments' },
    children: [
      {
        index: true,
        Component: () => (
          <ProjectScopedRedirect scope="project" featureKey="deployments" />
        ),
      },
      {
        path: ':deploymentId',
        Component: () => (
          <ProjectScopedRedirect
            scope="project"
            featureKey="deployments"
            options={{ param: 'deploymentId' }}
          />
        ),
      },
    ],
  },
  {
    path: '/app-addresses',
    handle: { labelKey: 'webui.menu.AppAddresses' },
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="app-addresses" />
    ),
  },
  {
    // FR-2664 — Legacy /serving fallback -> project deployments.
    path: '/serving',
    handle: { labelKey: 'webui.menu.Deployments' },
    children: [
      {
        index: true,
        Component: () => (
          <ProjectScopedRedirect scope="project" featureKey="deployments" />
        ),
      },
      {
        path: ':serviceId',
        Component: () => (
          <ProjectScopedRedirect
            scope="project"
            featureKey="deployments"
            options={{ param: 'serviceId' }}
          />
        ),
      },
    ],
  },
  {
    path: '/service',
    handle: { labelKey: 'webui.menu.Serving' },
    children: [
      {
        index: true,
        Component: () => (
          <ProjectScopedRedirect scope="project" featureKey="deployments" />
        ),
      },
      {
        path: ':endpointId',
        Component: () => (
          <ProjectScopedRedirect
            scope="project"
            featureKey="deployments"
            options={{ param: 'endpointId' }}
          />
        ),
      },
    ],
  },
  {
    path: '/model-store',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="model-store" />
    ),
    handle: { labelKey: 'data.ModelStore' },
  },
  {
    path: '/chat/:id?',
    Component: () => {
      const { id } = useParams<{ id: string }>();
      return (
        <ProjectScopedRedirect
          scope="project"
          featureKey={id ? `chat/${id}` : 'chat'}
        />
      );
    },
    handle: { labelKey: 'webui.menu.Chat' },
  },
  {
    path: '/data',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="data" />
    ),
    handle: { labelKey: 'webui.menu.Data' },
  },
  {
    path: '/my-environment',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="my-environment" />
    ),
    handle: { labelKey: 'webui.menu.MyEnvironments' },
  },
  {
    path: '/agent-summary',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="agent-summary" />
    ),
    handle: { labelKey: 'webui.menu.AgentSummary' },
  },
  {
    path: '/statistics',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="statistics" />
    ),
    handle: { labelKey: 'webui.menu.Statistics' },
  },
  {
    path: '/ai-agent',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="ai-agent" />
    ),
    handle: { labelKey: 'webui.menu.AIAgents' },
  },
  // legacy aliases that historically pointed at /start; the dashboard opens their import links
  {
    path: '/import',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="dashboard" />
    ),
  },
  {
    path: '/github',
    Component: () => (
      <ProjectScopedRedirect scope="project" featureKey="dashboard" />
    ),
  },
  // --- Class B: project-admin scope ---
  {
    path: '/project-admin-session',
    Component: () => (
      <ProjectScopedRedirect scope="projectAdmin" featureKey="session" />
    ),
    handle: { labelKey: 'webui.menu.ProjectSessions' },
  },
  {
    path: '/project-admin-users',
    Component: () => (
      <ProjectScopedRedirect scope="projectAdmin" featureKey="users" />
    ),
    handle: { labelKey: 'webui.menu.ProjectMembers' },
  },
  {
    path: '/project-admin-deployments',
    handle: { labelKey: 'webui.menu.ProjectDeployments' },
    children: [
      {
        index: true,
        Component: () => (
          <ProjectScopedRedirect
            scope="projectAdmin"
            featureKey="deployments"
          />
        ),
      },
      {
        path: ':deploymentId',
        Component: () => (
          <ProjectScopedRedirect
            scope="projectAdmin"
            featureKey="deployments"
            options={{ param: 'deploymentId' }}
          />
        ),
      },
    ],
  },
  // --- Class A: global admin scope ---
  {
    path: '/admin-session',
    Component: () => <AdminRedirect featureKey="session" />,
    handle: { labelKey: 'webui.menu.Sessions' },
  },
  {
    path: '/admin-deployments',
    handle: { labelKey: 'webui.menu.Serving' },
    children: [
      {
        index: true,
        Component: () => <AdminRedirect featureKey="deployments" />,
      },
      {
        path: 'deployment-presets/new',
        Component: () => (
          <AdminRedirect
            featureKey="deployments"
            options={{ subPath: 'deployment-presets/new' }}
          />
        ),
      },
      {
        path: 'deployment-presets/:presetId/edit',
        Component: () => {
          const { presetId } = useParams<{ presetId: string }>();
          return (
            <AdminRedirect
              featureKey="deployments"
              options={{ subPath: `deployment-presets/${presetId}/edit` }}
            />
          );
        },
      },
      {
        path: ':deploymentId',
        Component: () => (
          <AdminRedirect
            featureKey="deployments"
            options={{ param: 'deploymentId' }}
          />
        ),
      },
    ],
  },
  {
    // FR-2664 — Legacy /admin-serving fallback -> admin deployments.
    path: '/admin-serving',
    handle: { labelKey: 'webui.menu.Serving' },
    children: [
      {
        index: true,
        Component: () => <AdminRedirect featureKey="deployments" />,
      },
      {
        path: ':serviceId',
        Component: () => (
          <AdminRedirect
            featureKey="deployments"
            options={{ param: 'serviceId' }}
          />
        ),
      },
    ],
  },
  {
    path: '/admin-data',
    Component: () => <AdminRedirect featureKey="data" />,
    handle: { labelKey: 'webui.menu.Data' },
  },
  {
    path: '/admin-dashboard',
    Component: () => <AdminSharedPageRedirect featureKey="dashboard" />,
    handle: { labelKey: 'webui.menu.Dashboard' },
  },
  {
    path: '/admin-chat',
    Component: () => <AdminSharedPageRedirect featureKey="chat" />,
    handle: { labelKey: 'webui.menu.Chat' },
  },
  {
    path: '/credential',
    Component: () => <AdminRedirect featureKey="users" />,
    handle: { labelKey: 'webui.menu.UserCredentials&Policies' },
  },
  {
    path: '/environment',
    Component: () => <AdminRedirect featureKey="environment" />,
    handle: { labelKey: 'webui.menu.Environments' },
  },
  {
    path: '/resource-policy',
    Component: () => <AdminRedirect featureKey="resource-policy" />,
    handle: { labelKey: 'webui.menu.ResourcePolicies' },
  },
  {
    path: '/reservoir',
    handle: { labelKey: 'webui.menu.Reservoir' },
    children: [
      {
        index: true,
        Component: () => <AdminRedirect featureKey="reservoir" />,
      },
      {
        path: '/reservoir/:artifactId',
        Component: () => (
          <AdminRedirect
            featureKey="reservoir"
            options={{ param: 'artifactId' }}
          />
        ),
        handle: { labelKey: 'webui.menu.ArtifactDetails' },
      },
    ],
  },
  {
    path: '/scheduler',
    Component: () => <AdminRedirect featureKey="scheduler" />,
    handle: { labelKey: 'webui.menu.Scheduler' },
  },
  {
    path: '/agent',
    Component: () => <AdminRedirect featureKey="agent" />,
    handle: { labelKey: 'webui.menu.Resources' },
  },
  {
    path: '/project',
    Component: () => <AdminRedirect featureKey="project" />,
    handle: { labelKey: 'webui.menu.Projects' },
  },
  {
    path: '/settings',
    Component: () => <AdminRedirect featureKey="settings" />,
    handle: { labelKey: 'webui.menu.Configurations' },
  },
  {
    path: '/maintenance',
    Component: () => <AdminRedirect featureKey="maintenance" />,
    handle: { labelKey: 'webui.menu.Maintenance' },
  },
  {
    path: '/diagnostics',
    Component: () => <AdminRedirect featureKey="diagnostics" />,
    handle: { labelKey: 'webui.menu.Diagnostics' },
  },
  {
    path: '/rbac',
    Component: () => <AdminRedirect featureKey="rbac" />,
    handle: { labelKey: 'webui.menu.RBACManagement' },
  },
  {
    path: '/branding',
    Component: () => <AdminRedirect featureKey="branding" />,
    handle: { labelKey: 'webui.menu.Branding' },
  },
  {
    path: '/information',
    Component: () => <AdminRedirect featureKey="information" />,
    handle: { labelKey: 'webui.menu.Information' },
  },
  {
    path: '/storage-settings/:hostname',
    element: <WebUINavigate to="/admin/agent?tab=storages" replace />,
  },
  // --- Global, no-prefix, unchanged ---
  {
    // The settings surface is a modal now (`UserSettingsModalOpener`); this
    // route survives only to convert legacy `?tab=` deep links into it.
    path: '/usersettings',
    handle: { labelKey: 'webui.menu.Settings&Logs' },
    element: <UserSettingsRouteRedirect />,
  },
  {
    path: '/logs',
    handle: { labelKey: 'webui.menu.Logs' },
  },
  {
    path: '/error',
    handle: { hideBreadcrumb: true },
    Component: Page404,
  },
  // Router-owned 404: any path that matches no route above falls here.
  // UnknownRoutePage waits for the plugin list and renders nothing for Lit
  // plugin pages (they have no React routes); everything else is a real 404.
  {
    path: '*',
    handle: { hideBreadcrumb: true, notFound: true },
    Component: UnknownRoutePage,
  },
];

/**
 * Runs auto-diagnostics after login, superadmin only — the diagnostics hooks
 * fire superadmin-scoped requests (e.g. storage_volume_list) as soon as they
 * run, so non-superadmins must not mount the runner (FR-3892).
 */
const AutoDiagnosticsEffect = () => {
  'use memo';
  const baiClient = useSuspendedBackendaiClient();
  const setDiagnosticsBadgeSeverity = useSetAtom(diagnosticsBadgeSeverityAtom);
  const isSuperAdmin = !!baiClient?.is_superadmin;

  useEffect(() => {
    if (!isSuperAdmin) {
      setDiagnosticsBadgeSeverity(null);
    }
  }, [isSuperAdmin, setDiagnosticsBadgeSeverity]);

  return isSuperAdmin ? <AutoDiagnosticsRunner /> : null;
};

const isHttpsUrl = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

const ProductAnalyticsGate = () => {
  'use memo';
  const [analyticsConfig] = useMyAppConfig<{
    posthogKey?: unknown;
    posthogHost?: unknown;
  }>('domainConfig', 'analytics');
  const apiKey = analyticsConfig?.posthogKey;
  const apiHost = analyticsConfig?.posthogHost;

  if (
    typeof apiKey !== 'string' ||
    !apiKey.trim() ||
    !isHttpsUrl(apiHost) ||
    getActAsTarget()
  ) {
    return null;
  }
  return (
    // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
    <Suspense fallback={null}>
      <ProductAnalytics apiKey={apiKey} apiHost={apiHost} />
    </Suspense>
  );
};

/** Suspends until sign-in, so lazy children are not fetched for the login page. */
const AfterSignIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  'use memo';
  useSuspendedBackendaiClient();
  return <>{children}</>;
};

/**
 * Route-level gate that delegates to `STokenLoginBoundary` when an sToken
 * is present in the URL (transparently passes through otherwise). Sourced
 * here so the regular `LoginView` + `MainLayout` tree never re-reads the
 * URL query for authentication (ADR 0022).
 *
 * On boundary success, the route-level `onSuccess` persists the login
 * state (saved-credential cleanup, `api_endpoint`, `client.ready`) and nulls both `sToken` / `stoken` keys
 * from the URL via the nuqs setter so the token doesn't leak into browser
 * history or referer headers.
 */
const STokenGuard: React.FC<{
  children: React.ReactNode;
  /** Starts the shell download once the token login passed the manager version check. */
  preloadShell?: boolean;
}> = ({ children, preloadShell = false }) => {
  'use memo';
  const [sToken, clearSToken] = useSToken();
  const setPluginApiEndpoint = useSetAtom(pluginApiEndpointState);
  if (!sToken) {
    return <>{children}</>;
  }
  return (
    <STokenLoginBoundary
      sToken={sToken}
      onManagerSupported={preloadShell ? preloadAfterSignIn : undefined}
      onSuccess={(client) => {
        persistPostLoginState(client);
        // Mirror LoginView's postConnectSetup so `PluginLoader` (which gates
        // on this atom) loads plugins on the sToken entry paths too. Without
        // this set, Electron and plugin-enabled deployments would leave
        // plugins permanently unloaded on any sToken-based login.
        const endpoint = (client as { _config?: { endpoint?: unknown } })
          ?._config?.endpoint;
        if (typeof endpoint === 'string' && endpoint) {
          setPluginApiEndpoint(endpoint);
        }
        clearSToken(null);
      }}
    >
      {children}
    </STokenLoginBoundary>
  );
};

/**
 * nuqs parser spec for the EduAppLauncher URL query parameters (every
 * key except `sToken` / `stoken`, which `useSToken` owns). Covers the
 * full set consumed by `EduAppLauncher._launch` and `_createEduSession`,
 * and forwarded verbatim to `client.token_login(sToken, extraParams)`.
 * Any new URL param expected by the launcher or a backend auth hook
 * must be added here so nuqs surfaces it as a typed value.
 */
const eduAppExtraParamSpec = {
  app: parseAsString,
  session_id: parseAsString,
  session_template: parseAsString,
  sessionTemplate: parseAsString,
  cpu: parseAsString,
  mem: parseAsString,
  shmem: parseAsString,
  'cuda-shares': parseAsString,
  'cuda-device': parseAsString,
  // LMS signing envelope: the upstream launcher URL carries these alongside
  // `sToken` and the manager-side auth hook validates the signature against
  // them. Dropping any of them causes token_login to reject as tampered.
  api_version: parseAsString,
  date: parseAsString,
  endpoint: parseAsString,
};

/**
 * Root routes configuration
 */
export const routes: RouteObject[] = [
  {
    path: '/interactive-login',
    errorElement: <ErrorView />,
    element: (
      <BAIErrorBoundary>
        <DefaultProvidersForReactRoot>
          <STokenGuard>
            <Suspense>
              <LoginView waitForMainLayout={false} />
            </Suspense>
            <LogoutEventHandler />
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <InteractiveLoginPage />
            </Suspense>
          </STokenGuard>
        </DefaultProvidersForReactRoot>
      </BAIErrorBoundary>
    ),
  },
  {
    // Browser-delegated Agent CLI login (FR-3763). Not linked from any menu.
    path: '/cli-login',
    errorElement: <ErrorView />,
    element: (
      <BAIErrorBoundary>
        <DefaultProvidersForReactRoot>
          <STokenGuard>
            <Suspense>
              <LoginView waitForMainLayout={false} />
            </Suspense>
            <LogoutEventHandler />
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <CliLoginPage />
            </Suspense>
          </STokenGuard>
        </DefaultProvidersForReactRoot>
      </BAIErrorBoundary>
    ),
  },
  {
    path: '/verify-email',
    errorElement: <ErrorView />,
    element: (
      <BAIErrorBoundary>
        <DefaultProvidersForReactRoot>
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <EmailVerificationPage />
          </Suspense>
        </DefaultProvidersForReactRoot>
      </BAIErrorBoundary>
    ),
  },
  {
    path: '/change-password',
    errorElement: <ErrorView />,
    element: (
      <BAIErrorBoundary>
        <DefaultProvidersForReactRoot>
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <ChangePasswordPage />
          </Suspense>
        </DefaultProvidersForReactRoot>
      </BAIErrorBoundary>
    ),
  },
  {
    path: '/edu-applauncher',
    errorElement: <ErrorView />,
    Component: () => {
      'use memo';
      const [sToken] = useSToken();
      const [rawExtraParams] = useQueryStates(eduAppExtraParamSpec);
      // Narrow via type-guard reducer so `extraParams` is inferred as
      // `Record<string, string>` without a type assertion. Non-string values
      // are dropped defensively — nuqs parsers can emit `null`, and future
      // schema changes might add non-string shapes that shouldn't silently
      // leak into `client.token_login` via `extraParams`.
      const extraParams = Object.entries(rawExtraParams).reduce<
        Record<string, string>
      >((accumulator, [key, value]) => {
        if (typeof value === 'string') {
          accumulator[key] = value;
        }
        return accumulator;
      }, {});

      return (
        <BAIErrorBoundary>
          <DefaultProvidersForReactRoot>
            <STokenLoginBoundary
              sToken={sToken ?? ''}
              extraParams={extraParams}
              // URL is intentionally NOT stripped on success here —
              // EduAppLauncher's `_createEduSession` still reads
              // `sToken` (for the customer-specific
              // `eduApp.get_user_credential` call) and other URL params
              // drive the launch sequence. The edu token URL is issued
              // by the integrating LMS, so leaking it into browser
              // history is considered acceptable in this flow.
              onSuccess={persistPostLoginState}
            >
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <EduAppLauncherPage sToken={sToken} extraParams={extraParams} />
              </Suspense>
            </STokenLoginBoundary>
          </DefaultProvidersForReactRoot>
        </BAIErrorBoundary>
      );
    },
  },
  {
    path: '/applauncher',
    errorElement: <ErrorView />,
    Component: () => {
      'use memo';
      const [sToken] = useSToken();
      const [rawExtraParams] = useQueryStates(eduAppExtraParamSpec);
      // Narrow via type-guard reducer so `extraParams` is inferred as
      // `Record<string, string>` without a type assertion. Non-string values
      // are dropped defensively — nuqs parsers can emit `null`, and future
      // schema changes might add non-string shapes that shouldn't silently
      // leak into `client.token_login` via `extraParams`.
      const extraParams = Object.entries(rawExtraParams).reduce<
        Record<string, string>
      >((accumulator, [key, value]) => {
        if (typeof value === 'string') {
          accumulator[key] = value;
        }
        return accumulator;
      }, {});

      return (
        <BAIErrorBoundary>
          <DefaultProvidersForReactRoot>
            <STokenLoginBoundary
              sToken={sToken ?? ''}
              extraParams={extraParams}
              // URL retained — see comment on `/edu-applauncher`.
              onSuccess={persistPostLoginState}
            >
              <Suspense fallback={<BAISkeleton rows={4} />}>
                <EduAppLauncherPage sToken={sToken} extraParams={extraParams} />
              </Suspense>
            </STokenLoginBoundary>
          </DefaultProvidersForReactRoot>
        </BAIErrorBoundary>
      );
    },
  },
  {
    path: '/',
    errorElement: <ErrorView />,
    element: (
      <BAIErrorBoundary>
        <DefaultProvidersForReactRoot>
          <STokenGuard preloadShell>
            <Suspense>
              <LoginView onManagerSupported={preloadAfterSignIn} />
            </Suspense>
            {/* Signed-out visitors never load the shell; LoginView stays up
                until MainLayout dispatches `main-layout-ready`. */}
            <Suspense fallback={null}>
              <AfterSignIn>
                <MainLayoutLoader />
              </AfterSignIn>
            </Suspense>
            {/* Renders nothing unless WebMCP is on; its chunk waits for login. */}
            <Suspense fallback={null}>
              <AfterSignIn>
                <ErrorBoundary
                  // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                  fallback={null}
                >
                  <WebMCPGlobalTools />
                </ErrorBoundary>
              </AfterSignIn>
            </Suspense>
            <ErrorBoundary
              // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
              fallback={null}
            >
              <RoutingEventHandler />
            </ErrorBoundary>
            <ErrorBoundary
              // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
              fallback={null}
            >
              <RouteDocumentTitle />
            </ErrorBoundary>
            {/* Handoff to the review overlay (FR-3811). Dev servers: on
                unless VITE_DEV_REVIEW_OVERLAY opts out, as in the Vite
                plugin. Built bundles: only where VITE_REVIEW_OVERLAY_BUILD
                opts IN (FR-3880 — the nightly deployment). Every operand is
                a literal after Vite's env substitution, so a release build,
                which sets neither, folds the whole branch — and the imported
                module — away. */}
            {(
              import.meta.env.DEV
                ? isDevReviewOverlayEnabled()
                : import.meta.env.VITE_REVIEW_OVERLAY_BUILD === '1' ||
                  import.meta.env.VITE_REVIEW_OVERLAY_BUILD === 'true'
            ) ? (
              <ErrorBoundary
                // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                fallback={null}
              >
                <DevReviewRouteLabel />
              </ErrorBoundary>
            ) : null}
            <ErrorBoundary
              // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
              fallback={null}
            >
              <ProductAnalyticsGate />
            </ErrorBoundary>
            <Suspense>
              <ErrorBoundary
                // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                fallback={null}
              >
                <AutoDiagnosticsEffect />
              </ErrorBoundary>
            </Suspense>
            <Suspense fallback={null}>
              <AfterSignIn>
                {/* Mounted only after sign-in, as when it shared a boundary
                    with the client-suspending openers below. */}
                <ErrorBoundary
                  // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                  fallback={null}
                >
                  <LoginView onManagerSupported={preloadAfterSignIn} />
                </ErrorBoundary>
                <ErrorBoundary
                  // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                  fallback={null}
                >
                  <FolderExplorerOpener />
                </ErrorBoundary>
                <ErrorBoundary
                  // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                  fallback={null}
                >
                  <Suspense fallback={null}>
                    <FolderInvitationResponseModalOpener />
                  </Suspense>
                </ErrorBoundary>
                <ErrorBoundary
                  // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                  fallback={null}
                >
                  <FileUploadManager />
                </ErrorBoundary>
              </AfterSignIn>
            </Suspense>
            {/* Its own boundary: the opener suspends on the client, and
                sharing the block above would unmount `FileUploadManager`
                and drop in-flight uploads. */}
            <Suspense fallback={null}>
              <AfterSignIn>
                <ErrorBoundary
                  // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                  fallback={null}
                >
                  <UserSettingsModalOpener />
                </ErrorBoundary>
              </AfterSignIn>
            </Suspense>
          </STokenGuard>
        </DefaultProvidersForReactRoot>
      </BAIErrorBoundary>
    ),
    children: [
      {
        // Pathless boundary: thrown Response errors (404/401/403) from pages
        // or future loaders render INSIDE the shell via RouteErrorBoundary.
        errorElement: <RouteErrorBoundary />,
        children: [
          {
            // Route-handle-declared access control (FR-3383): throws
            // Response 401/404 per the deepest `handle.access` declaration,
            // caught by RouteErrorBoundary above.
            element: <RouteAccessGuard />,
            children: mainLayoutChildRoutes,
          },
        ],
      },
    ],
  },
];
