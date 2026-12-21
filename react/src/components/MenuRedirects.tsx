/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useEffectiveAdminRole } from '../hooks/useCurrentUserProjectRoles';
import { useActiveProjectName } from '../hooks/useRouteScope';
import {
  getPathFromMenuKey,
  useWebUIMenuItems,
} from '../hooks/useWebUIMenuItems';
import { AdminRedirect, ProjectScopedRedirect } from '../legacyRedirects';
import WebUINavigate from './WebUINavigate';
import React from 'react';

export const DefaultMenuRedirect: React.FC = () => {
  'use memo';
  const { defaultMenuPath } = useWebUIMenuItems();
  return <WebUINavigate to={defaultMenuPath} replace />;
};

/** The app root: a superadmin lands on the system admin pages. */
export const RootRedirect: React.FC = () => {
  'use memo';
  const { defaultMenuPath, firstAvailableAdminMenuItem } = useWebUIMenuItems();
  const isSuperAdmin = useEffectiveAdminRole() === 'superadmin';
  return (
    <WebUINavigate
      to={(isSuperAdmin && firstAvailableAdminMenuItem?.to) || defaultMenuPath}
      replace
    />
  );
};

/**
 * Index redirect for the bare scope roots `/admin` and
 * `/project/:name/admin`: send the user to the first menu item valid in that
 * scope, mirroring what `DefaultMenuRedirect` does for `/` (and for
 * `/project/:name`, which reuses `DefaultMenuRedirect` directly since its
 * target is the first *general* menu item).
 */
export const ScopeIndexRedirect: React.FC<{
  scope: 'admin' | 'projectAdmin';
}> = ({ scope }) => {
  'use memo';
  const {
    firstAvailableAdminMenuItem,
    firstAvailableProjectAdminMenuKey,
    defaultMenuPath,
  } = useWebUIMenuItems();
  const activeProjectName = useActiveProjectName();

  if (scope === 'projectAdmin') {
    // First project-admin page in sider order, already narrowed by the
    // config blocklist / inactive-list (so a hidden Users page falls through
    // to Data, etc.). Only superadmins and project admins of the
    // URL project reach this element (RouteAccessGuard enforces
    // `access: 'projectAdmin'`). When the config hides every project-admin
    // page, fall back to the user's general default page.
    return (
      <WebUINavigate
        to={
          firstAvailableProjectAdminMenuKey
            ? getPathFromMenuKey(
                firstAvailableProjectAdminMenuKey,
                activeProjectName,
                'currentProjectAdmin',
              )
            : defaultMenuPath
        }
        replace
      />
    );
  }

  // `/admin`: first admin menu item. Only superadmins and domain admins reach this
  // element (RouteAccessGuard enforces the subtree's 'admin' requirement),
  // so an admin menu item always exists; defaultMenuPath is a defensive
  // fallback only.
  return (
    <WebUINavigate
      to={firstAvailableAdminMenuItem?.to ?? defaultMenuPath}
      replace
    />
  );
};

/** Legacy `/admin-dashboard` and `/admin-chat`: superadmins go to the `/admin` route, others to the project admin one. */
export const AdminSharedPageRedirect: React.FC<{
  featureKey: 'dashboard' | 'chat';
}> = ({ featureKey }) => {
  'use memo';
  return useEffectiveAdminRole() === 'superadmin' ? (
    <AdminRedirect featureKey={featureKey} />
  ) : (
    <ProjectScopedRedirect scope="projectAdmin" featureKey={featureKey} />
  );
};
