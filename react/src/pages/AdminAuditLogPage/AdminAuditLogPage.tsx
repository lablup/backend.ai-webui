/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import AuditLogList from '../ProjectAdminAuditLogPage/components/AuditLogList';
import { BAICard, BAISkeleton } from 'backend.ai-ui';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

const AdminAuditLogPage = () => {
  'use memo';
  const { t } = useTranslation();

  return (
    <BAICard variant="borderless" title={t('auditLog.AuditLog')}>
      <BAIErrorBoundary>
        <Suspense fallback={<BAISkeleton />}>
          <AuditLogList project={null} />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default AdminAuditLogPage;
