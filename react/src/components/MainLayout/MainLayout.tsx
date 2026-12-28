/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIApp } from '../../app-shim';
import { useWebUIThemes, WebUIThemeProvider } from '../../astryx-theme';
import { preloadOnLinkIntent } from '../../helper/routePreload';
import { useWebUINavigate } from '../../hooks';
import { useResourceSlotsDetails } from '../../hooks/backendai';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import useKeyboardShortcut from '../../hooks/useKeyboardShortcut';
import { useLogoutEventListeners } from '../../hooks/useLogout';
import { useRouteAccessDecision } from '../../hooks/useRouteAccess';
import { useCurrentMenuKey, useRouteScope } from '../../hooks/useRouteScope';
import {
  useSiderCollapsedState,
  webUIAssistantDrawerOpenState,
} from '../../hooks/useShellPanels';
import { useSetupWebUIPluginEffect } from '../../hooks/useWebUIPluginState';
import ActAsBanner from '../ActAsBanner';
import AnnouncementBanner from '../AnnouncementBanner';
import BAIContentWithDrawerArea from '../BAIContentWithDrawerArea';
import BAIErrorBoundary from '../BAIErrorBoundary';
import { SIDER_WIDTH } from '../BAISider';
import DevApiEndpointMismatchAlert from '../DevApiEndpointMismatchAlert';
import NetworkStatusBanner from '../NetworkStatusBanner';
import NoResourceGroupAlert from '../NoResourceGroupAlert';
import PasswordChangeRequestAlert from '../PasswordChangeRequestAlert';
import PluginLoader from '../PluginLoader';
import ProjectAdminScopeAlert from '../ProjectAdminScopeAlert';
import SessionMonitorWatcher from '../SessionMonitor/SessionMonitorWatcher';
import ThemePreviewModeAlert from '../ThemePreviewModeAlert';
import { DRAWER_WIDTH } from '../WEBUINotificationDrawer.constants';
import WebUIBreadcrumb from '../WebUIBreadcrumb';
import AccountThemeFamilyGate from './AccountThemeFamilyGate';
import './MainLayout.css';
import WebUIHeader from './WebUIHeader';
import WebUISider, { useSiderThemeReversed } from './WebUISider';
import WebUISiderFooter from './WebUISiderFooter';
import WebUISiderLogo from './WebUISiderLogo';
import WebUISiderNavigation from './WebUISiderNavigation';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAI_Z_INDEX,
  BAIAppShell,
  BAIFlex,
  BAIOverlayScrollbar,
  BAIRefreshFailureNotice,
  BAIResourceSlotsProvider,
  BAISkeleton,
  useBAIBreakpoint,
  useLabelableEntityTypes,
} from 'backend.ai-ui';
import { atom, useAtomValue, useSetAtom } from 'jotai';
import * as _ from 'lodash-es';
import React, {
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { Outlet, useMatches, useLocation } from 'react-router-dom';

const WebUIAssistant = React.lazy(
  () => import('../WebUIAssistant/WebUIAssistant'),
);

export const mainContentDivRefState = atom<React.RefObject<HTMLElement | null>>(
  {
    current: null,
  },
);

/**
 * FR-3612: BUI's `BAIAppShell` (Astryx `AppShell` + mobile drawer) is the shell
 * frame. Two contracts must hold: the app's scroll container stays INSIDE the
 * main slot, below the header (pages depend on `mainContentDivRefState`;
 * AppShell's own scroller must never engage), and `topNav` stays unused on
 * purpose (the header lives in the content column). Full rationale: PR #8935.
 */
function MainLayout() {
  const { t } = useTranslation();
  const navigate = useWebUINavigate();
  const [compactSidebarActive] = useBAISettingUserState('compact_sidebar');
  // Lifted to Jotai so the search palette's "Toggle sidebar" action drives the
  // same state as the `[` shortcut.
  const [sideCollapsed, setSideCollapsed] = useSiderCollapsedState();
  // Below xl an open WebUI Assistant drawer takes its room from the sidebar, which shows compact meanwhile.
  const isAssistantDrawerOpen = useAtomValue(webUIAssistantDrawerOpenState);
  const { xl } = useBAIBreakpoint();
  const isSiderCompact = sideCollapsed || (isAssistantDrawerOpen && !xl);
  // The operator's `theme.siderMode` polarity override applies to the drawer's
  // navigation surface too.
  const shouldReverse = useSiderThemeReversed();

  const matches = useMatches();
  // @ts-ignore
  const isHiddenBreadcrumb = _.last(matches)?.handle?.hideBreadcrumb ?? false;
  const location = useLocation();
  const pageTestId = usePageTestId();

  const [prevCompactSidebarActive, setPrevCompactSidebarActive] =
    useState(compactSidebarActive);
  if (prevCompactSidebarActive !== compactSidebarActive) {
    setPrevCompactSidebarActive(compactSidebarActive);
    setSideCollapsed(!!compactSidebarActive);
  }

  useKeyboardShortcut(
    (event) => {
      if (event.key === '[') {
        event.preventDefault();
        setSideCollapsed((v) => !v);
      }
    },
    {
      skipShortcutOnMetaKey: true,
    },
  );

  const { token } = useTheme();
  const isSystemAdminScope = useRouteScope() === 'admin';
  const { brand, admin } = useWebUIThemes();
  const contentScrollFlexRef = useRef<HTMLDivElement>(null);
  const setMainContentDivRefState = useSetAtom(mainContentDivRefState);
  useEffect(() => {
    setMainContentDivRefState(contentScrollFlexRef);
  }, [contentScrollFlexRef, setMainContentDivRefState]);

  // Plugin config is now set directly by useInitializeConfig in LoginView.
  // useSetupWebUIPluginEffect is kept as a no-op for backward compatibility.
  useSetupWebUIPluginEffect();

  useEffect(() => preloadOnLinkIntent(), []);

  // Register logout/app-close/beforeunload event listeners at the app level.
  // These were previously in the Lit shell (backend-ai-webui.ts).
  useLogoutEventListeners();

  // Gates the title-bar-strip rules (BAISider.css, WebUIHeader.css,
  // AnnouncementBanner.css) to the desktop app, where main.js keeps the macOS
  // window controls always visible above the top band (FR-3828).
  useLayoutEffect(() => {
    if (globalThis.isElectron && /Mac/i.test(navigator.platform)) {
      document.body.classList.add('electron-macos');
      return () => document.body.classList.remove('electron-macos');
    }
  }, []);

  useLayoutEffect(() => {
    const handleNavigate = (e: Event) => {
      const { detail } = e as CustomEvent<string>;
      if (typeof detail === 'string') {
        navigate(detail);
      }
    };
    document.addEventListener('react-navigate', handleNavigate);

    return () => {
      document.removeEventListener('react-navigate', handleNavigate);
    };
  }, [navigate]);

  return (
    <>
      <CSSTokenVariables />
      {/* The gate suspends until sign-in has applied the domain settings, so
          nothing below mounts before then: pages need no wait of their own. */}
      <Suspense fallback={null}>
        <AccountThemeFamilyGate>
          <DismissSplashOnMount />
          <PrefetchLabelableEntityTypes />
          <WebUIThemeProvider theme={isSystemAdminScope ? admin : brand}>
            <BAIApp>
              <BAIAppShell
                data-testid={pageTestId}
                // `wash` paints `--color-background-body` behind nav and content.
                // The `body`/splash backdrop is the same VALUE but declared as a
                // literal (index.html) — the token is unusable before the brand
                // theme registers; see the note in index.html's critical <style>.
                variant="wash"
                contentPadding={0}
                pathname={location.pathname}
                banner={
                  <>
                    <ActAsBanner />
                    <ErrorBoundary
                      // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                      fallback={null}
                    >
                      <Suspense fallback={null}>
                        <AnnouncementBanner />
                      </Suspense>
                    </ErrorBoundary>
                  </>
                }
                sideNav={
                  <WebUISider
                    collapsed={isSiderCompact}
                    onCollapse={(collapsed, type) => {
                      type === 'clickTrigger' && setSideCollapsed(collapsed);
                    }}
                  />
                }
                drawer={{
                  'data-testid': 'webui-mobile-nav',
                  header: <WebUISiderLogo />,
                  label: t('webui.menu.Menu'),
                  // The rail's own width, so a menu row is the same size on both
                  // surfaces.
                  width: SIDER_WIDTH,
                  wrap: (drawer) =>
                    shouldReverse ? (
                      <WebUIThemeProvider theme={brand} mode="invert">
                        {drawer}
                      </WebUIThemeProvider>
                    ) : (
                      drawer
                    ),
                  children: (
                    <>
                      <WebUISiderNavigation />
                      <WebUISiderFooter />
                    </>
                  ),
                }}
              >
                <BAIContentWithDrawerArea drawerWidth={DRAWER_WIDTH}>
                  <BAIErrorBoundary>
                    {/* The header sits above the scroll column, not inside it, so a
                  trackpad overscroll bounces the content but never the header. */}
                    <div
                      style={{
                        position: 'relative',
                        zIndex: BAI_Z_INDEX.appHeader,
                      }}
                    >
                      <Suspense
                        fallback={
                          <div
                            style={{
                              height: 'var(--webui-header-height)',
                              backgroundColor: token(
                                isSystemAdminScope
                                  ? '--header-bg-admin'
                                  : '--header-bg',
                              ),
                            }}
                          />
                        }
                      >
                        <WebUIHeader />
                      </Suspense>
                      {/* Alert components pinned under the header */}
                      <ErrorBoundary
                        // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                        fallback={null}
                      >
                        <Suspense fallback={null}>
                          <NetworkStatusBanner />
                        </Suspense>
                      </ErrorBoundary>
                      <ErrorBoundary
                        // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                        fallback={null}
                      >
                        <Suspense fallback={null}>
                          <SessionMonitorWatcher />
                        </Suspense>
                      </ErrorBoundary>
                    </div>
                    {/* Anchors the overlay scrollbar's track to the scroll column. */}
                    <div
                      style={{ position: 'relative', flex: 1, minHeight: 0 }}
                    >
                      <BAIFlex
                        ref={contentScrollFlexRef}
                        direction="column"
                        align="stretch"
                        // Stable hook for e2e and page-level styles. The native
                        // scrollbar is hidden by `BAIOverlayScrollbar` below.
                        className="main-layout-content-scroll"
                        style={{
                          paddingLeft: token('--spacing-6'),
                          paddingRight: token('--spacing-6'),
                          paddingBottom: token('--spacing-3'),
                          height: '100%',
                          overflow: 'auto',
                        }}
                      >
                        {/* Non sticky Alert components */}
                        <Suspense
                          fallback={<div style={{ minHeight: '0px' }} />}
                        >
                          <BAIFlex
                            direction="column"
                            gap={'sm'}
                            align="stretch"
                            className="main-layout-alert-wrapper"
                          >
                            {/* Dev-only: warn when the connected backend differs from
                        VITE_DEFAULT_API_ENDPOINT. Guarded by import.meta.env.DEV
                        so it is dead-code eliminated from production builds. */}
                            {import.meta.env.DEV && (
                              <ErrorBoundary
                                // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                                fallback={null}
                              >
                                <DevApiEndpointMismatchAlert />
                              </ErrorBoundary>
                            )}
                            <ErrorBoundary
                              // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                              fallback={null}
                            >
                              <ThemePreviewModeAlert />
                            </ErrorBoundary>
                            <ErrorBoundary
                              // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                              fallback={null}
                            >
                              <ProjectAdminScopeAlert />
                            </ErrorBoundary>
                            <ErrorBoundary
                              // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                              fallback={null}
                            >
                              <NoResourceGroupAlert />
                            </ErrorBoundary>
                            <ErrorBoundary
                              // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                              fallback={null}
                            >
                              <PasswordChangeRequestAlert
                                showIcon
                                icon={undefined}
                                banner={false}
                                closable
                              />
                            </ErrorBoundary>
                          </BAIFlex>
                        </Suspense>
                        {/* Owns the breadcrumb AND the Outlet, so it is on screen for
                    the whole lazy-route fetch. With no fallback that window
                    rendered nothing — the shell with an empty body. */}
                        <Suspense fallback={<BAISkeleton rows={4} />}>
                          <ErrorBoundary
                            // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                            fallback={null}
                          >
                            <RouteAccessBreadcrumbGate>
                              {isHiddenBreadcrumb ? (
                                <div
                                  style={{
                                    marginBottom: token('--spacing-5'),
                                  }}
                                />
                              ) : (
                                <WebUIBreadcrumb
                                  style={{
                                    marginBottom: token('--spacing-5'),
                                    marginLeft: `calc(${token('--spacing-6')} * -1)`,
                                    marginRight: `calc(${token('--spacing-6')} * -1)`,
                                  }}
                                />
                              )}
                            </RouteAccessBreadcrumbGate>
                          </ErrorBoundary>
                          {/* Fills the viewport space left below header/alerts/
                      breadcrumb so route-error screens (RouteErrorContent
                      `flex: 1`) center in the Outlet area, identically in
                      every scope. Taller pages still grow and scroll. */}
                          <BAIFlex
                            direction="column"
                            align="stretch"
                            style={{ flexGrow: 1 }}
                          >
                            <BAIErrorBoundary>
                              <BAIRefreshFailureNotice
                                style={{
                                  position: 'sticky',
                                  top: 0,
                                  zIndex: 1,
                                  marginBottom: token('--spacing-4'),
                                }}
                              />
                              <AutoAdminPrimaryColorProvider>
                                <ResourceSlotsWrapper>
                                  <Outlet />
                                </ResourceSlotsWrapper>
                              </AutoAdminPrimaryColorProvider>
                            </BAIErrorBoundary>
                          </BAIFlex>
                        </Suspense>
                        <ErrorBoundary
                          // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                          fallback={null}
                        >
                          <PluginLoader />
                        </ErrorBoundary>
                      </BAIFlex>
                      <BAIOverlayScrollbar targetRef={contentScrollFlexRef} />
                    </div>
                    <ErrorBoundary
                      // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
                      fallback={null}
                    >
                      <Suspense fallback={null}>
                        <WebUIAssistant />
                      </Suspense>
                    </ErrorBoundary>
                  </BAIErrorBoundary>
                </BAIContentWithDrawerArea>
              </BAIAppShell>
            </BAIApp>
          </WebUIThemeProvider>
        </AccountThemeFamilyGate>
      </Suspense>
    </>
  );
}

/**
 * Feeds the server's resource slots to `backend.ai-ui`. Sits inside the routed
 * subtree because the fetch is authenticated; the static metadata stays
 * app-wide in `DefaultProvidersForReactRoot`.
 */
const ResourceSlotsWrapper = ({ children }: { children: React.ReactNode }) => {
  const { resourceSlotsInRG } = useResourceSlotsDetails();

  return (
    <BAIResourceSlotsProvider resourceSlots={resourceSlotsInRG}>
      {children}
    </BAIResourceSlotsProvider>
  );
};

/**
 * Hides the breadcrumb row while a route-error screen owns the content area.
 * Access enforcement itself lives in `RouteAccessGuard` (a route element in
 * routes.tsx) which throws `Response` 401/404 into `RouteErrorBoundary`; this
 * gate only mirrors that decision for the breadcrumb, matching the
 * breadcrumb-less catch-all 404s (`handle.hideBreadcrumb`).
 */
const RouteAccessBreadcrumbGate = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const decision = useRouteAccessDecision();

  if (decision === 'unauthorized' || decision === 'blocked') {
    return null;
  }

  return children;
};

const AutoAdminPrimaryColorProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  // Apply the admin primary color on any non-project scope (global `admin` and
  // `projectAdmin`). Derived from the matched route handle via `useRouteScope`
  // rather than the role-filtered `isSelectedAdminCategoryMenu`, so the admin
  // theming is driven by the URL scope itself — correct under the
  // scope-prefixed routes and independent of which admin menu items the
  // current user's role happens to surface.
  const isAdminScope = useRouteScope() !== 'project';
  const { admin } = useWebUIThemes();
  if (isAdminScope) {
    return (
      <WebUIThemeProvider theme={admin}>
        <BAIApp>{children}</BAIApp>
      </WebUIThemeProvider>
    );
  }

  return children;
};

/**
 * Stable page test id for e2e (`page-<menuKey>`), scope-aware so
 * `/project/<name>/session` and `/admin/session` don't leak the project name
 * into the selector; falls back to the cleaned pathname for routes without a
 * feature handle (login utils, error, etc.). Applied to the AppShell root.
 */
const usePageTestId = () => {
  const location = useLocation();
  const currentMenuKey = useCurrentMenuKey();
  const cleanPath = location.pathname.replace(/^\//, '').replace(/\//g, '-');
  return currentMenuKey
    ? `page-${currentMenuKey}`
    : cleanPath
      ? `page-${cleanPath}`
      : 'page-root';
};

/**
 * Minimal `:root` bridge exposing only the antd tokens that OUT-OF-TREE global
 * CSS still needs: `resources/webui.css` styles `body` (outside the React /
 * antd cssVar scope), so it reads these via `var(--token-...)`. In-tree styles
 * reference Astryx custom properties directly (co-located CSS files, P17) and
 * no longer depend on this bridge.
 *
 * to-astryx ticket 33: this used to be an antd-style `createGlobalStyle` that
 * re-emitted a nonce'd `<style>` on every theme change. The values are now
 * written straight to `document.documentElement` through the CSSOM, which the
 * strict CSP does not intercept (`style-src` governs parsed `<style>` elements
 * and `style` ATTRIBUTES, not `CSSStyleDeclaration.setProperty`) — so the
 * nonce plumbing goes away with the last antd-style import.
 */
export const CSSTokenVariables = () => {
  const { token } = useTheme();
  const colorPrimary = token('--color-accent');
  const colorBgBase = token('--color-background-body');
  const colorBgContainer = token('--color-background-surface');
  const colorBorder = token('--color-border-emphasized');
  const headerHeight = '60px';

  useLayoutEffect(() => {
    const root = document.documentElement;
    const bridged: Record<string, string> = {
      '--token-colorPrimary': colorPrimary,
      '--token-colorBgBase': colorBgBase,
      '--token-colorBgContainer': colorBgContainer,
      '--token-colorBorder': colorBorder,
      '--webui-header-height': headerHeight,
    };
    _.forEach(bridged, (value, name) => root.style.setProperty(name, value));
    return () => {
      _.forEach(bridged, (_value, name) => root.style.removeProperty(name));
    };
  }, [colorPrimary, colorBgBase, colorBgContainer, colorBorder, headerHeight]);

  return null;
};

/**
 * Dismisses the HTML splash overlay when mounted. Mounts with the shell under
 * `AccountThemeFamilyGate`, which suspends until sign-in finished, so the
 * splash goes only after the account's theme family is applied.
 */
const DismissSplashOnMount = () => {
  useEffect(() => {
    (globalThis as any).__dismissSplash?.();
    (globalThis as any).__mainLayoutReady = true;
    document.dispatchEvent(new CustomEvent('main-layout-ready'));
    return () => {
      (globalThis as any).__mainLayoutReady = false;
    };
  }, []);
  return null;
};

// Asks `entityTypes` once after login; label UIs read the cached answer.
const PrefetchLabelableEntityTypes = () => {
  useLabelableEntityTypes();
  return null;
};

export default MainLayout;
