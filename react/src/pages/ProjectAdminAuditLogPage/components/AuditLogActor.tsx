/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIId } from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';

interface AuditLogActorProps {
  /** Null for a record no user made. */
  triggeredBy?: string | null;
  /** Absent when the viewer cannot read the user. */
  email?: string | null;
}

/** Who did an audit record's action: the e-mail, else the UUID, else the system. */
const AuditLogActor = ({ triggeredBy, email }: AuditLogActorProps) => {
  'use memo';
  const { t } = useTranslation();
  if (!triggeredBy) return t('auditLog.System');
  return email || <BAIId uuid={triggeredBy} />;
};

export default AuditLogActor;
