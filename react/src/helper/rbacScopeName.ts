/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

/**
 * A role scope with the name fields the RBAC documents select on the resolved
 * `scope` node: `name` of a domain or a project, `email` of a user.
 */
export interface RBACScopeNameSource {
  scopeType?: string | null;
  scope?: {
    name?: string | null;
    email?: string | null;
  } | null;
}

/**
 * The scope's human-readable name from its resolved node, or `null` when the
 * type is not a domain, a project or a user or the node carries no name.
 * Callers fall back to the raw scope id.
 */
export const resolveRBACScopeName = (
  source: RBACScopeNameSource,
): string | null => {
  const scope = source.scope;
  if (!scope || !source.scopeType) return null;
  switch (source.scopeType.toLowerCase()) {
    case 'domain':
    case 'project':
      return scope.name ?? null;
    case 'user':
      return scope.email ?? null;
    default:
      return null;
  }
};
