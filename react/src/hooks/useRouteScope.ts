/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Scope-aware routing primitives.
 *
 * These hooks read the scope / feature key from the DEEPEST `useMatches()`
 * handle (populated by the route generator as `handle.scope` /
 * `handle.menuKey`). When no handle is present (e.g. legacy redirect shims or
 * navigation code that runs before the new subtree is mounted), they fall back
 * to parsing the pathname via `getRouteScopeAndKey`.
 *
 * The point of these primitives is to replace every `location.pathname.split('/')[1]`
 * / `startsWith('/admin-...')` first-segment check with a single, scope-aware
 * source of truth.
 */
import { useWebUINavigate } from '.';
import {
  buildPath,
  featureKeyInScope,
  RouteScope,
  FeatureKey,
} from '../helper/pathBuilder';
import {
  useCurrentProjectValue,
  useSetCurrentProject,
} from './useCurrentProject';
import { useLocation, useMatches } from 'react-router-dom';

/**
 * Shape of the route `handle` attached by the route generator. Optional fields
 * because not every match carries scope metadata (e.g. layout routes).
 */
interface ScopeRouteHandle {
  scope?: RouteScope;
  menuKey?: string;
  /** `helpAnchors.json` path of a page whose manual page is not its menu's. */
  helpKey?: string;
}

interface RouteScopeInfo {
  scope: RouteScope;
  featureKey: FeatureKey;
  projectName?: string;
}

/**
 * Parses a pathname into `{scope, featureKey, projectName?}`.
 *
 * Recognizes (in order of specificity):
 *   - `/project/:name/admin/:feature`           -> projectAdmin
 *   - `/project/:name/:feature`                 -> project
 *   - `/admin/:feature`                         -> admin
 *   - legacy unprefixed `/:feature` (and deeper) -> project (default scope)
 *
 * `projectName` is decoded with `decodeURIComponent` so it matches the stored
 * project name exactly. The default scope is `project` (the most common case),
 * matching the historical assumption that the first segment is a project-scoped
 * feature key.
 *
 * This is a pure helper (no React) so it can be used outside of components and
 * unit-tested directly.
 */
export const getRouteScopeAndKey = (pathname: string): RouteScopeInfo => {
  // Strip leading slash and split into non-empty segments.
  const segments = pathname.split('/').filter((s) => s.length > 0);

  if (segments[0] === 'admin') {
    return {
      scope: 'admin',
      featureKey: segments[1] ?? '',
    };
  }

  if (segments[0] === 'project') {
    const projectName = decodeSafe(segments[1] ?? '');
    if (segments[2] === 'admin') {
      return {
        scope: 'projectAdmin',
        featureKey: segments[3] ?? '',
        projectName,
      };
    }
    return {
      scope: 'project',
      featureKey: segments[2] ?? '',
      projectName,
    };
  }

  // Legacy unprefixed path: first segment is the feature key, default scope.
  return {
    scope: 'project',
    featureKey: segments[0] ?? '',
  };
};

// The `RootRedirect` routes in `routes.tsx`.
const ROOT_REDIRECT_PATHS: ReadonlySet<string> = new Set([
  '/',
  '/build/electron-app/app/index.html',
  '/app/index.html',
]);

/**
 * Whether `pathname` is a user (general) page that renders in place, so it can
 * be the target of leaving an admin view. Rejects root redirects, which send a
 * superadmin to the admin pages, and paths without a feature key or project
 * name, such as the legacy `/project` that redirects to `/admin/project`.
 */
export const isUserViewPath = (pathname: string): boolean => {
  const { scope, featureKey, projectName } = getRouteScopeAndKey(pathname);
  return (
    scope === 'project' &&
    !!featureKey &&
    projectName !== '' &&
    !ROOT_REDIRECT_PATHS.has(pathname.replace(/\/+$/, '') || '/')
  );
};

const decodeSafe = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    // Malformed URI component — fall back to the raw value rather than throwing.
    return value;
  }
};

/**
 * Rewrites the `:projectName` segment of a project-scoped path to
 * `projectName`, preserving the rest of the path (and any query / hash).
 *
 * Used when reading a stored navigation target (e.g. the sider's
 * `goBackPath`) that was captured under a possibly-different project: if the
 * user switched projects in the meantime, going "back" should land on the
 * CURRENT project, not the stale one baked into the stored path.
 *
 *   rewriteProjectNameInPath('/project/old/session', 'new')
 *     -> '/project/new/session'
 *   rewriteProjectNameInPath('/project/old/admin/users?x=1', 'new')
 *     -> '/project/new/admin/users?x=1'
 *
 * Non-project paths (e.g. `/admin/session`, `/usersettings`) are returned
 * unchanged. When `projectName` is falsy the original path is returned (we
 * cannot synthesize a valid `/project//...` segment).
 */
export const rewriteProjectNameInPath = (
  path: string,
  projectName?: string | null,
): string => {
  if (!projectName) {
    return path;
  }
  // Match a leading `/project/<segment>` and replace only `<segment>`,
  // keeping everything after it (further path, search, hash) intact.
  return path.replace(
    /^\/project\/[^/?#]*/,
    `/project/${encodeURIComponent(projectName)}`,
  );
};

/**
 * Returns the deepest route match handle that carries scope metadata, or
 * `undefined`. We prefer the deepest match so detail/child routes resolve
 * correctly even when parent layout routes also carry handles.
 */
const useDeepestScopeHandle = (): ScopeRouteHandle | undefined => {
  const matches = useMatches();
  for (let i = matches.length - 1; i >= 0; i--) {
    const handle = matches[i]?.handle as ScopeRouteHandle | undefined;
    if (handle && (handle.scope || handle.menuKey)) {
      return handle;
    }
  }
  return undefined;
};

/**
 * The current routing scope. Reads the deepest match `handle.scope`; falls back
 * to parsing the pathname. Defaults to `project`.
 */
export const useRouteScope = (): RouteScope => {
  const handle = useDeepestScopeHandle();
  const location = useLocation();
  if (handle?.scope) {
    return handle.scope;
  }
  return getRouteScopeAndKey(location.pathname).scope;
};

/**
 * The current menu key (legacy hyphenated key, e.g. 'admin-session'). Reads the
 * deepest match `handle.menuKey`; falls back to the pathname-derived feature
 * key. May be `undefined` when nothing matches.
 */
export const useCurrentMenuKey = (): string | undefined => {
  const handle = useDeepestScopeHandle();
  const location = useLocation();
  if (handle?.menuKey) {
    return handle.menuKey;
  }
  const { featureKey } = getRouteScopeAndKey(location.pathname);
  return featureKey || undefined;
};

/** The current route's own `helpAnchors.json` path, when it has one. */
export const useCurrentHelpKey = (): string | undefined =>
  useDeepestScopeHandle()?.helpKey;

/** The `:projectName` URL param of the current route, or `undefined` off project-scoped URLs. */
const useUrlProjectName = (): string | undefined => {
  const matches = useMatches();
  // Find the deepest match that carries a `projectName` param. Router params
  // are already percent-decoded — decoding again would corrupt project names
  // that contain a literal escape sequence (e.g. `a%20b`).
  for (let i = matches.length - 1; i >= 0; i--) {
    const params = matches[i]?.params as
      Record<string, string | undefined> | undefined;
    const name = params?.projectName;
    if (name) {
      return name;
    }
  }
  return undefined;
};

/**
 * The active project NAME for the current route. Prefers the `:projectName`
 * param from the URL (via `useMatches`); falls back to the current project atom
 * value. This is the key shim that lets project-dependent hooks/components keep
 * reading the atom while still being URL-accurate on project routes (the layout
 * effect converges the atom to the URL).
 */
export const useActiveProjectName = (): string | undefined => {
  const urlProjectName = useUrlProjectName();
  const currentProject = useCurrentProjectValue();
  return urlProjectName ?? currentProject.name ?? undefined;
};

interface ProjectPathOptions {
  scope?: RouteScope;
  /**
   * Build the link for this project instead of the ambient active one
   * (ADR-0001).
   *
   * Replaces the project NAME only — the scope stays ambient, and `buildPath`
   * ignores this entirely on `admin` scope. Callers that can render outside
   * `project` scope must pass `scope: 'project'` too, or they build a path
   * into a subtree where the feature has no route.
   */
  projectName?: string;
}

/**
 * Returns a link builder bound to the current scope / active project.
 *
 *   const buildLink = useProjectPath();
 *   buildLink('session');                          // current scope + project
 *   buildLink('users', { scope: 'admin' });        // /admin/users
 *   buildLink('session/start', { scope: 'project', projectName: p.name });
 */
export const useProjectPath = (): ((
  key: FeatureKey,
  opts?: ProjectPathOptions,
) => string) => {
  const scope = useRouteScope();
  const activeProjectName = useActiveProjectName();

  return (key: FeatureKey, opts?: ProjectPathOptions): string => {
    return buildPath(
      opts?.scope ?? scope,
      key,
      opts?.projectName ?? activeProjectName,
    );
  };
};

interface SwitchProjectInput {
  projectId: string;
  projectName: string;
}

/**
 * The canonical way to change the current project from a component (FR-3428).
 *
 * Since FR-3055 the URL owns the current project on `/project/:projectName/*`
 * routes: on `project` / `projectAdmin` scope this hook navigates to the same
 * page with ONLY the `:projectName` segment rewritten (query string preserved)
 * and lets `ProjectScopeLayout` converge `currentProjectAtom` to the new URL.
 * Writing the atom directly there would leave the URL on the old project, so
 * sider links, reloads, and the next navigation would all snap back.
 *
 * Outside project-scoped URLs (global `admin` scope) there is no
 * `:projectName` segment to own the project, so the atom is updated directly.
 *
 * Do NOT call `useSetCurrentProject` from components — it is reserved for the
 * URL→atom sync layer (`ProjectScopeLayout`) and this hook, enforced by the
 * `no-restricted-imports` rule in `react/eslint.config.js`.
 */
export const useSwitchProject = (): ((info: SwitchProjectInput) => void) => {
  const routeScope = useRouteScope();
  const currentMenuKey = useCurrentMenuKey();
  const location = useLocation();
  const webuiNavigate = useWebUINavigate();
  const setCurrentProject = useSetCurrentProject();

  return ({ projectId, projectName }: SwitchProjectInput): void => {
    if (routeScope === 'project' || routeScope === 'projectAdmin') {
      // Stay on the exact same page and swap ONLY the project name, preserving
      // everything after it (e.g. a detail `:id`) and the query string, so
      // in-progress UI state survives.
      const segments = location.pathname.split('/');
      if (segments[1] === 'project' && segments.length > 2) {
        webuiNavigate(
          rewriteProjectNameInPath(location.pathname, projectName) +
            location.search,
        );
        return;
      }
      // Defensive fallback: reconstruct from the current feature key when the
      // path is not under `/project/:projectName` for some reason.
      const featureKey =
        (currentMenuKey && featureKeyInScope(currentMenuKey, routeScope)) ||
        'session';
      webuiNavigate(
        buildPath(routeScope, featureKey, projectName) + location.search,
      );
      return;
    }

    // Global admin scope has no project-aware layout — update the atom
    // directly.
    setCurrentProject({ projectId, projectName });
  };
};
