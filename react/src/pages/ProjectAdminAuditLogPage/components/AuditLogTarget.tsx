/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { buildPath } from '../../../helper/pathBuilder';
import { auditLogTargetKind } from './useAuditLogTargetNames';
import { BAIFlex, BAIId, BAILink } from 'backend.ai-ui';
import { useLocation } from 'react-router-dom';

interface AuditLogTargetProps {
  entityType?: string | null;
  entityId?: string | null;
  typeLabel?: string;
  /** Absent when the viewer cannot read the target, or it is purged. */
  name?: string;
  /** The project of the screen; null on the system screen. */
  project: { name: string } | null;
}

/** What an audit record's action was on: a link where the target has a page. */
const AuditLogTarget = ({
  entityType,
  entityId,
  typeLabel,
  name,
  project,
}: AuditLogTargetProps) => {
  'use memo';
  const location = useLocation();
  if (!entityId) return typeLabel ?? '-';
  const kind = auditLogTargetKind(entityType);
  if (!kind || !name) {
    return (
      <BAIFlex gap="xs" align="center">
        {typeLabel}
        <BAIId uuid={entityId} />
      </BAIFlex>
    );
  }
  // Sessions and folders open over the current page.
  const search = new URLSearchParams(location.search);
  search.set(kind === 'session' ? 'sessionDetail' : 'folder', entityId);
  const to =
    kind === 'deployment'
      ? `${buildPath(
          project ? 'projectAdmin' : 'admin',
          'deployments',
          project?.name,
        )}/${entityId}`
      : { pathname: location.pathname, search: search.toString() };
  return <BAILink to={to}>{name}</BAILink>;
};

export default AuditLogTarget;
