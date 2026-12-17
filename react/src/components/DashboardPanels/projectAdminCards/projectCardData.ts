/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AuditLogScope, DashboardScope } from '../types';

/** The project admin page's project (the URL project); null on any other page. */
export const adminProjectId = (scope: DashboardScope): string | null =>
  scope.kind === 'projects' && Array.isArray(scope.projectIds)
    ? (scope.projectIds[0] ?? null)
    : null;

/** The audit log scope of a project: the records whose target is the project entity. */
export const projectAuditScope = (projectId: string): AuditLogScope => ({
  kind: 'target',
  target: { entity: { type: 'project', id: projectId } },
});
