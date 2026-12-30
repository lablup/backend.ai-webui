/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  buildPath,
  type MenuAdminRole,
  PROJECT_ADMIN_MENU_KEY_ROUTES,
  resolveMenuKeyScopeFeature,
} from '../helper/pathBuilder';
import { useCurrentUserRole } from './backendai';
import { useDiagnosticsBadgeSeverity } from './diagnosticsBadgeSeverity';
import { useBAISettingUserState } from './useBAISetting';
import {
  useEffectiveAdminRole,
  useIsCurrentProjectAdmin,
} from './useCurrentUserProjectRoles';
import { useCustomThemeConfig } from './useCustomThemeConfig';
import { useIsDomainAdmin } from './useIsDomainAdmin';
import {
  getRouteScopeAndKey,
  useActiveProjectName,
  useCurrentMenuKey,
} from './useRouteScope';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import {
  useWebUIMenuCatalog,
  type WebUIMenuCatalogEntry,
  type WebUIMenuCatalogKey,
} from './useWebUIMenuCatalog';
import {
  PluginPage,
  useWebUIPluginLoadedValue,
  useWebUIPluginValue,
} from './useWebUIPluginState';
import {
  BAIBadgeCount,
  filterOutEmpty,
  useSessionStorageState,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { ExternalLinkIcon, LinkIcon, Plug } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

export type MenuGroupName =
  | 'none'
  | 'playground'
  | 'storage'
  | 'workload'
  | 'service'
  | 'metrics'
  | 'mlops';

export type AdminMenuGroupName =
  | 'none'
  | 'admin-playground'
  | 'admin-operations'
  | 'admin-infrastructure'
  | 'admin-system';

/**
 * Single source of truth for all valid menu keys.
 * MenuKeys type is derived from this array.
 */
export const VALID_MENU_KEYS = [
  // generalMenu keys
  'start', // alias to dashboard (the retired Start page); blocking it hides the dashboard's Start cards
  'dashboard',
  'summary', // alias to dashboard for backward compatibility
  'session',
  'job', // alias to session for backward compatibility
  'deployments',
  'app-addresses',
  'model-store',
  'ai-agent',
  'chat',
  'data',
  'my-environment',
  'agent-summary',
  'statistics',
  'pipeline',
  // adminMenu keys
  'admin-session',
  'admin-audit-log',
  'credential',
  'environment',
  'scheduler',
  'resource-policy',
  'reservoir',
  'admin-deployments',
  'admin-dashboard',
  'admin-chat',
  'admin-data',
  'project-admin-users',
  'project-admin-deployments',
  'project-admin-session',
  'project-admin-audit-log',
  'agent',
  'ingress-gateway-group',
  'project',
  'settings',
  'maintenance',
  'diagnostics',
  'branding',
  'rbac',
  'information',
  'system-settings',
] as const;

export type MenuKeys = (typeof VALID_MENU_KEYS)[number];

// All page keys that require at least admin role (not filtered by current user role).
// Used for 401 vs 404 distinction regardless of the current user's role-filtered menu.
const ALL_ADMIN_PAGE_KEYS: ReadonlySet<string> = new Set([
  'admin-session',
  'admin-audit-log',
  'credential',
  'environment',
  'scheduler',
  'resource-policy',
  'reservoir',
  'admin-deployments',
  'admin-serving', // legacy redirect path; treat as admin so goBackPath is not polluted
  'admin-dashboard',
  'admin-chat',
  'admin-data',
  'project-admin-users',
  'project-admin-deployments',
  'project-admin-session',
  'project-admin-audit-log',
  'agent',
  'ingress-gateway-group',
  'project',
  'settings',
  'maintenance',
  'diagnostics',
  'branding',
  'rbac',
  'information',
  'system-settings',
]);

// Admin-category page keys reachable by a project admin (3-tier admin gating).
// Project admins see the dashboard, Chat, Sessions, Deployments and Members within
// the admin category; the project's folders are on its Data page. Other admin
// pages remain visible only to superadmins.
const PROJECT_ADMIN_PAGE_KEYS = [
  'admin-dashboard',
  'admin-chat',
  'project-admin-users',
  'project-admin-deployments',
  'project-admin-session',
  'project-admin-audit-log',
] as const;

export const PROJECT_ADMIN_PAGE_KEY_SET: ReadonlySet<string> = new Set(
  PROJECT_ADMIN_PAGE_KEYS,
);

// Project-admin keys a superadmin also sees, at the route `resolveMenuKeyScopeFeature` picks.
const SUPERADMIN_SHARED_PAGE_KEY_SET: ReadonlySet<string> = new Set([
  'admin-dashboard',
  'admin-chat',
]);

// The admin pages a domain admin reaches: the leaves of the `/admin` subtree
// that do not require `access: 'superadmin'` (`routeMatching.test.tsx` checks
// the two stay equal). Both pages read the scoped searches of the own domain,
// and hide what has no scoped read (login sessions, pending sessions, the
// resource policy choice).
export const DOMAIN_ADMIN_PAGE_KEY_SET: ReadonlySet<string> = new Set([
  'credential',
  'admin-session',
]);

// Legacy flat path for a menu key (the pre-scope-aware URL, e.g. `/session`,
// `/project-admin-users`, `/admin-session`). These flat paths are still mounted as
// backward-compat redirect shims (`legacyRedirects.tsx`), so emitting one is a
// safe fallback: the shim resolves it to the canonical scope-aware URL at
// runtime. Used when a project-scoped menu key has no resolvable project name
// (avoids producing an invalid `/project//<feature>` path).
const getLegacyFlatPath = (key: MenuKeys): string => {
  // 'job' is an alias for '/session' (backward compatibility)
  if (key === 'job') return '/session';
  if (key === 'summary' || key === 'start') return '/dashboard';
  return `/${key}`;
};

// Convert a menu key to its scope-aware URL path (`session` ->
// `/project/<name>/session`, `project-admin-users` ->
// `/project/<name>/admin/users`, `admin-session` -> `/admin/session`). `adminRole` picks the route of a key
// that has one per role (`admin-dashboard`, `admin-chat`). Without a project name a
// project-scoped key falls back to its legacy flat path, which the redirect
// shims resolve, instead of a broken `/project//...` URL.
export const getPathFromMenuKey = (
  key: MenuKeys,
  projectName?: string | null,
  adminRole?: MenuAdminRole,
): string => {
  const scopeFeature = resolveMenuKeyScopeFeature(key, adminRole);
  if (!scopeFeature) {
    // Unknown key (e.g. a plugin url passed through): preserve legacy behavior.
    return getLegacyFlatPath(key);
  }
  const { scope, featureKey } = scopeFeature;
  if (scope !== 'admin' && !projectName) {
    return getLegacyFlatPath(key);
  }
  return buildPath(scope, featureKey, projectName);
};

/**
 * to-astryx ticket 24 — the menu model is now UI-library-neutral.
 *
 * It used to extend antd's `MenuItemType` and carry a `label` that was
 * already a rendered `<WebUILink>` element. Astryx `SideNavItem` takes a
 * **required `label: string`** plus `href` + `as` (the three universal
 * contracts, §1), so the link is built by the renderer (`BAIMenu`) from
 * `labelText` + `to` instead of being baked into the data.
 */
export interface WebUIMenuItemBase {
  key: MenuKeys;
  /** Accessible/visible label — a plain string, never JSX (P2). */
  labelText: string;
  icon: React.ReactNode;
  /** Router destination; absent for action-only entries (e.g. FastTrack). */
  to?: string;
  disabled?: boolean;
  onClick?: () => void;
}

type MenuItem = WebUIMenuItemBase & { group?: string };

export interface WebUIGeneralMenuItemType extends WebUIMenuItemBase {
  group: MenuGroupName;
}

export interface WebUIAdminMenuItemType extends WebUIMenuItemBase {
  group: AdminMenuGroupName;
}

/** A titled group of menu items (antd's `{type:'group'}` shape, de-antd'd). */
export interface WebUIMenuGroupType<T> {
  type: 'group';
  name: string;
  /** Plain string — `SideNavSection.title` is a required string. */
  labelText: string;
  children: Array<T>;
}

export interface UseWebUIMenuItemsProps {
  hideGroupName?: boolean;
}

export const useWebUIMenuItems = (props?: UseWebUIMenuItemsProps) => {
  'use memo';

  // `hideGroupName` is now consumed by the RENDERER (`BAIMenu` passes it
  // to `SideNavSection.isHeaderHidden`); the grouped data always carries
  // its title string. Kept on the props type for call-site compatibility.
  void props?.hideGroupName;
  const plugins = useWebUIPluginValue();
  const isPluginLoaded = useWebUIPluginLoadedValue();
  const currentUserRole = useCurrentUserRole();
  const effectiveAdminRole = useEffectiveAdminRole();
  const isCurrentProjectAdmin = useIsCurrentProjectAdmin();
  const isDomainAdmin = useIsDomainAdmin();

  // Scope-aware current menu key (legacy hyphenated key, e.g. 'admin-session',
  // 'project-admin-users', 'session'). Derived from the matched route `handle.menuKey`
  // (with a pathname-parse fallback) so it stays correct under the new
  // `/project/:name/<feature>` and `/admin/<feature>` URL shapes, where
  // `location.pathname.split('/')[1]` would return the scope prefix
  // ('project'/'admin') instead of the feature key.
  const currentMenuKeyFromRoute = useCurrentMenuKey();
  const routerLocation = useLocation();
  // Active project NAME (URL `:projectName` if present, else current project
  // atom). Used to build scope-aware menu `to` paths via `getPathFromMenuKey` /
  // `buildPath` so every menu link points at `/project/<name>/<feature>` (or
  // `/admin/<feature>` for admin keys, where the name is ignored).
  const activeProjectName = useActiveProjectName();
  const { t } = useTranslation();
  const loginConfig = useEffectiveLoginConfig();
  const isHideAgents = loginConfig.hideAgents ?? true;
  const fasttrackEndpoint = loginConfig.fasttrackEndpoint ?? null;
  // System Settings is where both lists are edited, so it can never be
  // hidden or disabled by them (that would lock the admin out of undoing it).
  const withoutSystemSettings = (list?: Array<string> | null) =>
    list ? _.without(list, 'system-settings') : null;
  const blockList = withoutSystemSettings(loginConfig.blockList);
  const inactiveList = withoutSystemSettings(loginConfig.inactiveList);

  const [experimentalAIAgents] = useBAISettingUserState(
    'experimental_ai_agents',
  );

  const [isThemePreviewMode] = useSessionStorageState('isThemePreviewMode', {
    defaultValue: false,
  });

  const diagnosticsBadgeSeverity = useDiagnosticsBadgeSeverity();

  const catalog = _.keyBy(useWebUIMenuCatalog(), 'key') as Record<
    WebUIMenuCatalogKey,
    WebUIMenuCatalogEntry
  >;

  // `to` comes from the key (`getPathFromMenuKey`), label and icon from the
  // catalog, so the sidebar and the System Settings menu-key selector agree.
  const createMenuItem = (
    key: WebUIMenuCatalogKey,
    group: MenuGroupName,
  ): WebUIGeneralMenuItemType => ({
    to: getPathFromMenuKey(key, activeProjectName),
    icon: catalog[key].icon,
    key,
    group,
    labelText: catalog[key].labelText,
  });

  const createAdminMenuItem = (
    key: WebUIMenuCatalogKey,
    group: AdminMenuGroupName,
    icon: React.ReactNode = catalog[key].icon,
  ): WebUIAdminMenuItemType => ({
    to: getPathFromMenuKey(key, activeProjectName, effectiveAdminRole),
    icon,
    key,
    group,
    labelText: catalog[key].labelText,
  });

  const generalMenu = filterOutEmpty<WebUIGeneralMenuItemType>([
    createMenuItem('dashboard', 'none'),
    createMenuItem('session', 'workload'),
    createMenuItem('deployments', 'service'),
    createMenuItem('app-addresses', 'service'),
    createMenuItem('model-store', 'service'),
    experimentalAIAgents && createMenuItem('ai-agent', 'playground'),
    createMenuItem('chat', 'playground'),
    createMenuItem('data', 'storage'),
    createMenuItem('my-environment', 'workload'),
    !isHideAgents && createMenuItem('agent-summary', 'metrics'),
    createMenuItem('statistics', 'metrics'),
    !!fasttrackEndpoint && {
      icon: catalog.pipeline.icon,
      key: 'pipeline' as MenuKeys,
      onClick: () => {
        window.open(fasttrackEndpoint, '_blank', 'noopener noreferrer');
      },
      group: 'mlops' as MenuGroupName,
      labelText: catalog.pipeline.labelText,
    },
  ]);

  const isSuperAdmin = currentUserRole === 'superadmin';

  const diagnosticsIcon = diagnosticsBadgeSeverity ? (
    <BAIBadgeCount
      hasDot
      offset={[-2, 2]}
      variant={diagnosticsBadgeSeverity === 'critical' ? 'error' : 'warning'}
      title={catalog.diagnostics.labelText}
    >
      {catalog.diagnostics.icon}
    </BAIBadgeCount>
  ) : (
    catalog.diagnostics.icon
  );

  const fullAdminMenu: Array<WebUIAdminMenuItemType> = filterOutEmpty([
    // Superadmins and the current project's admins only; not domain admins.
    (isSuperAdmin || isCurrentProjectAdmin) &&
      createAdminMenuItem('admin-dashboard', 'none'),
    // Under Playground, as the user menu places Chat.
    createAdminMenuItem('admin-chat', 'admin-playground'),
    // --- Operations group ---
    createAdminMenuItem('credential', 'admin-operations'),
    createAdminMenuItem('project-admin-users', 'admin-operations'),
    createAdminMenuItem('project-admin-session', 'admin-operations'),
    createAdminMenuItem('project-admin-deployments', 'admin-operations'),
    createAdminMenuItem('project-admin-audit-log', 'admin-operations'),
    isSuperAdmin && createAdminMenuItem('project', 'admin-operations'),
    isSuperAdmin && createAdminMenuItem('admin-data', 'admin-operations'),
    createAdminMenuItem('admin-session', 'admin-operations'),
    isSuperAdmin &&
      createAdminMenuItem('admin-deployments', 'admin-operations'),
    createAdminMenuItem('environment', 'admin-operations'),
    loginConfig.enableReservoir &&
      createAdminMenuItem('reservoir', 'admin-operations'),
    isSuperAdmin && createAdminMenuItem('scheduler', 'admin-operations'),
    createAdminMenuItem('resource-policy', 'admin-operations'),
    isSuperAdmin && createAdminMenuItem('admin-audit-log', 'admin-operations'),
    // --- Infrastructure group (superadmin only) ---
    isSuperAdmin && createAdminMenuItem('agent', 'admin-infrastructure'),
    isSuperAdmin &&
      createAdminMenuItem('ingress-gateway-group', 'admin-infrastructure'),
    isSuperAdmin && createAdminMenuItem('maintenance', 'admin-infrastructure'),
    isSuperAdmin &&
      createAdminMenuItem(
        'diagnostics',
        'admin-infrastructure',
        diagnosticsIcon,
      ),
    // --- System group (superadmin only) ---
    isSuperAdmin && createAdminMenuItem('rbac', 'admin-system'),
    isSuperAdmin &&
      !isThemePreviewMode &&
      createAdminMenuItem('branding', 'admin-system'),
    isSuperAdmin && createAdminMenuItem('information', 'admin-system'),
    isSuperAdmin && createAdminMenuItem('system-settings', 'admin-system'),
  ]);

  // Admin gating by the held permission:
  // - superadmin (`is_superadmin`): full admin menu MINUS project-admin-only
  //   pages, which their broader equivalents (e.g. `credential`) already
  //   cover, except the keys a superadmin shares at its own route.
  // - `scope_admin` on the current project: PROJECT_ADMIN_PAGE_KEYS.
  // - `scope_admin` on the own domain: DOMAIN_ADMIN_PAGE_KEYS.
  // A user holding both project and domain tiers sees the union.
  const adminMenu: Array<WebUIAdminMenuItemType> =
    effectiveAdminRole === 'superadmin'
      ? fullAdminMenu.filter(
          (item) =>
            !PROJECT_ADMIN_PAGE_KEY_SET.has(item.key as string) ||
            (isSuperAdmin &&
              SUPERADMIN_SHARED_PAGE_KEY_SET.has(item.key as string)),
        )
      : fullAdminMenu.filter(
          (item) =>
            (effectiveAdminRole === 'currentProjectAdmin' &&
              PROJECT_ADMIN_PAGE_KEY_SET.has(item.key as string)) ||
            (isDomainAdmin &&
              DOMAIN_ADMIN_PAGE_KEY_SET.has(item.key as string)),
        );

  // The project-admin pages' sider menu: every admin tier can open them. A key
  // with a route per role always leads to its project-admin route here.
  const projectAdminMenu: Array<WebUIAdminMenuItemType> =
    effectiveAdminRole === 'none'
      ? []
      : fullAdminMenu
          .filter((item) => PROJECT_ADMIN_PAGE_KEY_SET.has(item.key as string))
          .map((item) =>
            PROJECT_ADMIN_MENU_KEY_ROUTES[item.key as string]
              ? {
                  ...item,
                  to: getPathFromMenuKey(
                    item.key,
                    activeProjectName,
                    'currentProjectAdmin',
                  ),
                }
              : item,
          );

  const pluginMap: Record<string, MenuItem[]> = {
    'menuitem-user': generalMenu as unknown as MenuItem[],
    'menuitem-admin': adminMenu as unknown as MenuItem[],
    // Only accept superadmin plugin items when user is actually superadmin,
    // to prevent superadmin-only plugin menus from being visible to admin users.
    ...(isSuperAdmin && {
      'menuitem-superadmin': adminMenu as unknown as MenuItem[],
    }),
  };

  const pluginIconMap: {
    [key: string]: React.ReactNode;
  } = {
    link: <LinkIcon />,
    externalLink: <ExternalLinkIcon />,
  };
  // Add plugin pages according to the user role.
  // Iterates over own enumerable string keyed properties of an object and invokes iteratee for each property.
  _.forOwn(plugins, (value, key) => {
    // Check if the `pluginMap` object has the current key using the `_.has` function.
    if (_.has(pluginMap, key)) {
      const menu = pluginMap[key as keyof typeof pluginMap] as MenuItem[];
      const pluginPages = plugins?.page;
      _.map(value, (name) => {
        // Find page item belonging to each of menuitem-user, menuitem-admin, menuitem-superadmin in webuiplugins.page
        const page = _.find(pluginPages, { name: name }) as PluginPage;
        // if menuitem is empty, skip adding menu item
        if (page && page.menuitem) {
          const menuItem: MenuItem = {
            labelText: page?.menuitem,
            to: `/${page?.url}`,
            icon: pluginIconMap[page.icon || ''] || <Plug size="1em" />,
            key: page?.url as MenuKeys,
            group: page.group || 'none',
          };
          menu?.push(menuItem);
        }
      });
    }
  });

  _.forEach(
    [
      generalMenu as MenuItem[],
      adminMenu as unknown as MenuItem[],
      projectAdminMenu as unknown as MenuItem[],
    ],
    (menu) => {
      // Remove menu items that are in blockList
      _.remove(menu, (item) => _.includes(blockList, item?.key));
      // Disable menu items that are in inactiveList
      _.forEach(menu, (item) => {
        if (_.includes(inactiveList, item?.key)) {
          _.extend(item, { disabled: true });
        }
      });
    },
  );

  const aliasGroupNameMap: {
    [key in MenuGroupName]: string;
  } = {
    none: '',
    storage: t('webui.menu.groupName.Storage'),
    workload: t('webui.menu.groupName.Workload'),
    playground: t('webui.menu.groupName.Playground'),
    service: t('webui.menu.groupName.Service'),
    mlops: t('webui.menu.groupName.Mlops'),
    metrics: t('webui.menu.groupName.Metrics'),
  };

  const aliasAdminGroupNameMap: {
    [key in AdminMenuGroupName]: string;
  } = {
    none: '',
    'admin-playground': t('webui.menu.groupName.Playground'),
    'admin-operations': t('webui.menu.groupName.superadmin.Operations'),
    'admin-infrastructure': t('webui.menu.groupName.superadmin.Infrastructure'),
    'admin-system': t('webui.menu.groupName.superadmin.System'),
  };
  const groupedGeneralMenu = _.map(
    _.groupBy(generalMenu, 'group'),
    (items, group) => {
      if (group === 'none') {
        return items;
      }
      // The group header used to be a JSX node (a bordered flex with a
      // secondary `Typography.Text`). `SideNavSection.title` is a required
      // string and the section renders its own header, so the group carries
      // only the STRING; `hideGroupName` (collapsed sider) is passed to
      // `SideNavSection.isHeaderHidden` by the renderer instead of blanking
      // the label here. The 1px bottom rule has no destination.
      return {
        type: 'group' as const,
        name: group,
        labelText: aliasGroupNameMap[group as MenuGroupName] ?? group,
        children: items,
      };
    },
  )
    .flat()
    .sort((a, b) => {
      const groupOrder: Array<MenuGroupName | undefined> = [
        undefined,
        'none',
        'storage',
        'workload',
        'playground',
        'service',
        'mlops',
        'metrics',
      ];

      // if item is not group type, place it at the beginning
      // if item is group type but not in the groupOrder, place it at the end
      const getWeight = (item: any) => {
        if (item?.type !== 'group') return -1; // non-group items first
        const idx = groupOrder.indexOf(item.name as MenuGroupName | undefined);
        return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
      };

      return getWeight(a) - getWeight(b);
    });

  const buildGroupedMenu = <T extends AdminMenuGroupName>(
    menu: Array<WebUIMenuItemBase & { group?: T }>,
    groupNameMap: Record<T, string>,
    groupOrder: Array<T | undefined>,
  ): Array<
    | (WebUIMenuItemBase & { group?: T })
    | WebUIMenuGroupType<WebUIMenuItemBase & { group?: T }>
  > => {
    return _.map(_.groupBy(menu, 'group'), (items, group) => {
      if (group === 'none' || !group) {
        return items;
      }
      return {
        type: 'group' as const,
        name: group,
        labelText: groupNameMap[group as T] ?? group,
        children: items,
      };
    })
      .flat()
      .filter((item: any) => {
        // Filter out empty groups (e.g. when all children removed by blockList)
        if (item?.type === 'group' && 'children' in item) {
          return item.children.length > 0;
        }
        return true;
      })
      .sort((a: any, b: any) => {
        const getWeight = (item: any) => {
          if (item?.type !== 'group') return -1;
          const idx = groupOrder.indexOf(item.name as T | undefined);
          return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
        };
        return getWeight(a) - getWeight(b);
      });
  };

  const adminGroupOrder: Array<AdminMenuGroupName | undefined> = [
    undefined,
    'none',
    'admin-operations',
    'admin-playground',
    'admin-infrastructure',
    'admin-system',
  ];

  const groupedAdminMenu = buildGroupedMenu(
    adminMenu,
    aliasAdminGroupNameMap,
    adminGroupOrder,
  );

  const groupedProjectAdminMenu = buildGroupedMenu(
    projectAdminMenu,
    aliasAdminGroupNameMap,
    adminGroupOrder,
  );

  // First admin menu item reachable by the current user, after role filtering
  // (`adminMenu` is already narrowed by `effectiveAdminRole`) and blocklist /
  // inactive-list filtering. Treat this as the single source of truth for
  // "does the current user have any admin category page to enter?" — callers
  // should NOT combine this with a separate role check; a `null` value already
  // means the admin category is unreachable for this user.
  const firstAvailableAdminMenuItem = (() => {
    for (const item of groupedAdminMenu) {
      // Non-group item (direct menu item)
      if (item && 'key' in item && item.key && !item.disabled) {
        return item as WebUIAdminMenuItemType;
      }
      // Group item with children
      if (
        item &&
        'type' in item &&
        item.type === 'group' &&
        'children' in item
      ) {
        const firstActiveChild = _.find(
          item.children as Array<WebUIAdminMenuItemType>,
          (child) => child?.key && !child.disabled,
        );
        if (firstActiveChild) {
          return firstActiveChild;
        }
      }
    }
    return null;
  })();

  // First project-admin page in sider order that survives blocklist /
  // inactive-list filtering. Computed from the un-role-filtered fullAdminMenu
  // (superadmins' `adminMenu` excludes project-admin items, but they
  // can access all of them) — the redirect target for `/project/:name/admin`.
  // `undefined` when the config hides every project-admin page.
  const firstAvailableProjectAdminMenuKey = _.find(
    fullAdminMenu,
    (item) =>
      PROJECT_ADMIN_PAGE_KEY_SET.has(item.key as string) &&
      !_.includes(blockList, item.key) &&
      !_.includes(inactiveList, item.key),
  )?.key;

  // The sider's Project Settings entry: only for a project admin of the
  // current project, even for superadmins (who can still open the
  // pages by URL).
  const firstAvailableProjectAdminMenuItem = isCurrentProjectAdmin
    ? _.find(projectAdminMenu, (item) => !item.disabled)
    : undefined;

  // A key with a route per role (`admin-dashboard`) is selected only in the
  // menu whose item points at the current URL's scope.
  const currentUrlScope = getRouteScopeAndKey(routerLocation.pathname).scope;
  const isCurrentMenuItem = (item: WebUIAdminMenuItemType) =>
    item.key === currentMenuKeyFromRoute &&
    (!PROJECT_ADMIN_MENU_KEY_ROUTES[item.key as string] ||
      getRouteScopeAndKey(item.to ?? '').scope === currentUrlScope);

  // The URL scope also counts: a page whose menu item is turned off (config or
  // blocklist) keeps the menu of its console, if the user has one.
  const isSelectedProjectAdminMenu =
    (currentUrlScope === 'projectAdmin' && projectAdminMenu.length > 0) ||
    _.some(projectAdminMenu, isCurrentMenuItem);

  const isSelectedAdminCategoryMenu =
    currentUrlScope === 'admin' ||
    _.some(
      adminMenu,
      (item) => !!item && 'key' in item && isCurrentMenuItem(item),
    );

  // Role-independent variant: true when the current path is *any* admin
  // category page, regardless of whether the current user's effective role
  // can reach it. Callers that track "last visited general (non-admin) page"
  // must use this flag rather than `isSelectedAdminCategoryMenu`, which is
  // role-filtered and would otherwise classify an admin page as "general"
  // when the user's role excludes it from the admin menu (e.g. superadmin on
  // `/project-admin-users`, or a user switched into a project where they
  // lack admin rights).
  const currentPageMenuKey = currentMenuKeyFromRoute ?? '';
  // Also treat any admin-scoped URL as admin category, keyed on the URL scope
  // itself. The menu-key sets alone miss the bare scope roots (`/admin`,
  // `/project/:name/admin`): their feature key is empty during the index
  // redirect, which used to classify them as "general" and pollute the
  // sider's `goBackPath` with `/admin` — making "go back" a no-op loop
  // (FR-3388, deep-link-then-login repro).
  const isCurrentPathAdminCategory =
    ALL_ADMIN_PAGE_KEYS.has(currentPageMenuKey) ||
    PROJECT_ADMIN_PAGE_KEY_SET.has(currentPageMenuKey) ||
    currentUrlScope !== 'project';

  // Get the first available menu item from groupedGeneralMenu
  // (after blocklist filtering, excluding disabled/inactive items)
  // This reflects the actual order shown in the UI
  const firstAvailableMenuItem = (() => {
    for (const item of groupedGeneralMenu) {
      // Non-group item (direct menu item)
      if (item && 'key' in item && item.key && !item.disabled) {
        return item as WebUIGeneralMenuItemType;
      }
      // Group item with children
      if (
        item &&
        'type' in item &&
        item.type === 'group' &&
        'children' in item
      ) {
        // Find first non-disabled child
        const firstActiveChild = _.find(
          item.children as Array<WebUIGeneralMenuItemType>,
          (child) => child?.key && !child.disabled,
        );
        if (firstActiveChild) {
          return firstActiveChild;
        }
      }
    }
    return null;
  })();

  // Check if current page is in blocklist.
  // `currentMenuKeyFromRoute` is the scope-aware legacy menu key (from the
  // matched route handle), so it equals the feature key for general pages and
  // the hyphenated admin key for admin pages — exactly what
  // `ALL_ADMIN_PAGE_KEYS` and `PROJECT_ADMIN_PAGE_KEY_SET` are keyed on. Empty
  // (`''`) means "root / no feature matched" and is treated as always valid.
  const currentPathKey = currentMenuKeyFromRoute ?? '';
  const currentMenuKey = currentPathKey;
  // Root path '/' should not be blocked (it redirects to first available menu)
  const isCurrentPageBlocked =
    currentPathKey !== '' && _.includes(blockList, currentMenuKey);

  // Get theme config for custom logo href
  const { rawThemeConfig } = useCustomThemeConfig();

  // Default menu path considering theme config's logo href.
  // Priority: rawThemeConfig.branding.logo.href > firstAvailableMenuItem path > '/dashboard'.
  // Project-aware: `getPathFromMenuKey` builds `/project/<name>/<feature>` for
  // the first general menu item using the active project name. When no project
  // is resolvable it falls back to the legacy flat path (e.g. `/dashboard`), which
  // the redirect shims resolve to the canonical project URL at runtime.
  const defaultMenuPath =
    rawThemeConfig?.branding?.logo?.href ||
    (firstAvailableMenuItem?.key
      ? getPathFromMenuKey(firstAvailableMenuItem.key, activeProjectName)
      : '/dashboard');

  return {
    generalMenu,
    adminMenu,
    groupedGeneralMenu,
    groupedAdminMenu,
    groupedProjectAdminMenu,
    isSelectedAdminCategoryMenu,
    isSelectedProjectAdminMenu,
    isCurrentPathAdminCategory,
    firstAvailableMenuItem,
    firstAvailableAdminMenuItem,
    firstAvailableProjectAdminMenuKey,
    firstAvailableProjectAdminMenuItem,
    defaultMenuPath,
    isCurrentPageBlocked,
    isPluginLoaded,
    blockList,
  };
};
