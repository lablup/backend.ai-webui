/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BAIGraphQLFilterProperty as FilterProperty } from 'backend.ai-ui';
import type { TFunction } from 'i18next';

export const SESSION_STATES = [
  'PENDING',
  'RESERVED',
  'PREPARING',
  'CREATING',
  'RUNNING',
  'STOPPING',
  'STOPPED',
  'TERMINATING',
  'TERMINATED',
  'CANCELLED',
] as const;

const SESSION_TYPES = ['INTERACTIVE', 'BATCH', 'INFERENCE', 'SYSTEM'] as const;
const SESSION_RESULTS = ['UNDEFINED', 'SUCCESS', 'FAILURE'] as const;

const asOptions = (values: ReadonlyArray<string>) =>
  values.map((value) => ({ label: value, value }));

/**
 * The fields of the v2 session filter that a person types or picks. Identical
 * for `mySessions`, `scopedSessions` and `adminSessions`.
 */
export const getSessionFilterProperties = (
  t: TFunction,
): Array<FilterProperty> => [
  {
    key: 'name',
    propertyLabel: t('session.SessionName'),
    type: 'string',
    fixedOperator: 'contains',
  },
  {
    key: 'state',
    propertyLabel: t('session.Status'),
    type: 'enum',
    strictSelection: true,
    options: asOptions(SESSION_STATES),
  },
  {
    key: 'sessionType',
    propertyLabel: t('session.SessionType'),
    type: 'enum',
    strictSelection: true,
    options: asOptions(SESSION_TYPES),
  },
  {
    key: 'result',
    propertyLabel: t('session.Result'),
    type: 'enum',
    strictSelection: true,
    options: asOptions(SESSION_RESULTS),
  },
  { key: 'tier', propertyLabel: t('session.Tier'), type: 'number' },
  { key: 'priority', propertyLabel: t('session.Priority'), type: 'number' },
  {
    key: 'entityId',
    propertyLabel: t('session.SessionId'),
    type: 'uuid',
    fixedOperator: 'equals',
  },
  {
    key: 'userId',
    propertyLabel: t('credential.UserID'),
    type: 'uuid',
    fixedOperator: 'equals',
  },
  {
    key: 'createdAt',
    propertyLabel: t('session.CreatedAt'),
    type: 'datetime',
    defaultOperator: 'after',
  },
  {
    key: 'terminatedAt',
    propertyLabel: t('session.TerminatedAt'),
    type: 'datetime',
    defaultOperator: 'after',
  },
];
