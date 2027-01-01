/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isMetricStoreError } from './metricQuery';
import { isPermissionDeniedCode } from 'backend.ai-ui';
import type { TFunction } from 'i18next';

// Any other failed read is the error boundary's.
const REFUSAL = /_(bad-request|too-many-requests)$/;

/** A failed metric read that a usage trend explains in place of its graphs. */
export const isExplainedMetricReadError = (code: string): boolean =>
  isMetricStoreError(code) ||
  REFUSAL.test(code) ||
  isPermissionDeniedCode(code);

/** The notice for a refused metric read; `null` when the read was not refused. */
export const getMetricRefusalReason = (
  t: TFunction,
  code: string,
): string | null =>
  isPermissionDeniedCode(code)
    ? t('session.usageTrend.NoPermission')
    : code.endsWith('_too-many-requests')
      ? t('session.usageTrend.TooManyRequests')
      : code.endsWith('_bad-request')
        ? t('session.usageTrend.QueryRefused')
        : null;
