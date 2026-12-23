/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import { useCurrentProjectValue } from '../../hooks/useCurrentProject';
import AuditLogList from './components/AuditLogList';
import { BAICard, BAISkeleton } from 'backend.ai-ui';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

const ProjectAdminAuditLogPage = () => {
  'use memo';
  const { t } = useTranslation();
  const { id, name } = useCurrentProjectValue();

  return (
    <BAICard variant="borderless" title={t('auditLog.AuditLog')}>
      <BAIErrorBoundary>
        <Suspense fallback={<BAISkeleton />}>
          {id && name ? (
            <AuditLogList key={id} project={{ id, name }} />
          ) : (
            <BAISkeleton />
          )}
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default ProjectAdminAuditLogPage;
