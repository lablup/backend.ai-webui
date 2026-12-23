/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  BAIDrawer,
  BAIId,
  BAIMetadataList,
  BAIMetadataListItem,
  BAIText,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export interface AuditLogDetail {
  createdAt: string;
  actor: ReactNode;
  action: string;
  target: ReactNode;
  result: string;
  requestId?: string | null;
  description?: string | null;
}

interface AuditLogDetailDrawerProps {
  detail: AuditLogDetail | null;
  onClose: () => void;
}

const AuditLogDetailDrawer = ({
  detail,
  onClose,
}: AuditLogDetailDrawerProps) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIDrawer
      open={!!detail}
      onClose={onClose}
      size={560}
      title={t('auditLog.Detail')}
    >
      {detail && (
        <BAIMetadataList bordered columns="single">
          <BAIMetadataListItem label={t('auditLog.Time')}>
            {dayjs(detail.createdAt).format('ll LTS')}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('auditLog.TriggeredBy')}>
            {detail.actor}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('auditLog.Action')}>
            {detail.action}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('auditLog.Target')}>
            {detail.target}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('auditLog.Result')}>
            {detail.result}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('auditLog.RequestId')}>
            {detail.requestId ? (
              <BAIId
                uuid={detail.requestId}
                ellipsis={false}
                style={{ maxWidth: 'none' }}
              />
            ) : (
              '-'
            )}
          </BAIMetadataListItem>
          <BAIMetadataListItem label={t('auditLog.Description')}>
            <BAIText style={{ wordBreak: 'break-word' }}>
              {detail.description || '-'}
            </BAIText>
          </BAIMetadataListItem>
        </BAIMetadataList>
      )}
    </BAIDrawer>
  );
};

export default AuditLogDetailDrawer;
