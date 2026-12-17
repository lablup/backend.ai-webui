/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Every session field the manager's queryfilter accepts
 (`gql_legacy/session.py::_queryfilter_fieldspec`), so a custom panel can
 express any condition the backend supports instead of the three the picker
 used to offer (FR-3654).
*/
import { getSessionTypeLabel } from '../../helper/sessionTypeLabel';
import {
  isValidUUID,
  type BAIGraphQLFilterProperty,
  type FilterProperty,
} from 'backend.ai-ui';
import type { TFunction } from 'i18next';

/** Enum values are shown verbatim unless a `toLabel` is given. */
const asOptions = (
  values: ReadonlyArray<string>,
  toLabel: (value: string) => string = (value) => value,
) => values.map((value) => ({ label: toLabel(value), value }));

/** `SessionStatus` (manager `data/session/types.py`). */
export const SESSION_STATUSES = [
  'PENDING',
  'DEPRIORITIZING',
  'RESERVED',
  'SCHEDULED',
  'PREPARING',
  'PULLING',
  'PREPARED',
  'CREATING',
  'RUNNING',
  'RESTARTING',
  'RUNNING_DEGRADED',
  'PREEMPTED',
  'RESCHEDULING',
  'TERMINATING',
  'TERMINATED',
  'ERROR',
  'CANCELLED',
] as const;

/** `SessionTypes`, `SessionResult`, `ClusterMode` (`common/types.py`). */
const SESSION_TYPES = ['interactive', 'batch', 'inference', 'system'] as const;
const SESSION_RESULTS = ['undefined', 'success', 'failure'] as const;
const CLUSTER_MODES = ['single-node', 'multi-node'] as const;

/**
 * Postgres rejects a partial UUID outright, so surface it in the control's
 * status. `rule` is advisory by design (see `BAIPropertyFilter`'s header), as
 * on every other UUID filter in the app. `isValidUUID` is lowercase-only.
 */
const uuidProperty = (key: string, propertyLabel: string, t: TFunction) =>
  ({
    key,
    propertyLabel,
    type: 'uuid',
    rule: {
      message: t('general.InvalidUUID'),
      validate: (value: string) => isValidUUID(value.toLowerCase()),
    },
  }) satisfies FilterProperty;

const enumProperty = (
  key: string,
  propertyLabel: string,
  values: ReadonlyArray<string>,
  toLabel?: (value: string) => string,
): FilterProperty => ({
  key,
  propertyLabel,
  type: 'string',
  defaultOperator: '==',
  strictSelection: true,
  options: asOptions(values, toLabel),
});

/**
 * `project_id` / `group_name` are absent because the panel query is already
 * scoped to the current project; `scheduled_at` because the manager compares
 * its JSON text extraction against a parsed datetime, which no backend
 * accepts.
 */
export const getSessionFilterProperties = (
  t: TFunction,
): Array<FilterProperty> => [
  { key: 'name', propertyLabel: t('session.SessionName'), type: 'string' },
  enumProperty('status', t('session.Status'), SESSION_STATUSES),
  enumProperty('type', t('session.SessionType'), SESSION_TYPES, (value) =>
    getSessionTypeLabel(t, value),
  ),
  {
    key: 'scaling_group',
    propertyLabel: t('session.ResourceGroup'),
    type: 'string',
  },
  { key: 'agent_ids', propertyLabel: t('session.Agent'), type: 'string' },
  { key: 'image', propertyLabel: t('general.Image'), type: 'string' },
  {
    key: 'user_email',
    propertyLabel: t('session.launcher.OwnerEmail'),
    type: 'string',
  },
  uuidProperty('user_id', t('credential.UserID'), t),
  { key: 'full_name', propertyLabel: t('credential.FullName'), type: 'string' },
  {
    key: 'access_key',
    propertyLabel: t('general.AccessKey'),
    type: 'string',
  },
  enumProperty('cluster_mode', t('session.ClusterMode'), CLUSTER_MODES),
  {
    key: 'cluster_size',
    propertyLabel: t('session.launcher.ClusterSize'),
    type: 'number',
  },
  { key: 'priority', propertyLabel: t('session.Priority'), type: 'number' },
  enumProperty('result', t('session.Result'), SESSION_RESULTS),
  {
    key: 'status_info',
    propertyLabel: t('session.StatusInfo'),
    type: 'string',
  },
  {
    key: 'startup_command',
    propertyLabel: t('session.StartupCommand'),
    type: 'string',
  },
  uuidProperty('id', t('session.SessionId'), t),
  {
    key: 'created_at',
    propertyLabel: t('session.CreatedAt'),
    type: 'datetime',
  },
  {
    key: 'starts_at',
    propertyLabel: t('session.StartsAt'),
    type: 'datetime',
  },
  {
    key: 'terminated_at',
    propertyLabel: t('session.TerminatedAt'),
    type: 'datetime',
  },
];

/** `SessionState` of the v2 schema. */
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

const SESSION_TYPE_VALUES = [
  'INTERACTIVE',
  'BATCH',
  'INFERENCE',
  'SYSTEM',
] as const;

/**
 * The `ScopedSessionFilter` fields a custom session panel can express.
 * `projectId` and `userId` are absent because the panel query is already
 * scoped to the current project, domain or viewer.
 */
export const getSessionGraphQLFilterProperties = (
  t: TFunction,
): Array<BAIGraphQLFilterProperty> => [
  { key: 'name', propertyLabel: t('session.SessionName'), type: 'string' },
  {
    key: 'state',
    propertyLabel: t('session.Status'),
    type: 'enum',
    strictSelection: true,
    options: SESSION_STATES.map((value) => ({ label: value, value })),
  },
  {
    key: 'sessionType',
    propertyLabel: t('session.SessionType'),
    type: 'enum',
    strictSelection: true,
    options: SESSION_TYPE_VALUES.map((value) => ({
      label: getSessionTypeLabel(t, value.toLowerCase()),
      value,
    })),
  },
  { key: 'priority', propertyLabel: t('session.Priority'), type: 'number' },
  {
    key: 'clusterSize',
    propertyLabel: t('session.launcher.ClusterSize'),
    type: 'number',
  },
  {
    key: 'entityId',
    propertyLabel: t('session.SessionId'),
    type: 'uuid',
    rule: {
      message: t('general.InvalidUUID'),
      validate: (value: string) => isValidUUID(value.toLowerCase()),
    },
  },
  {
    key: 'createdAt',
    propertyLabel: t('session.CreatedAt'),
    type: 'datetime',
  },
  {
    key: 'startedAt',
    propertyLabel: t('session.StartsAt'),
    type: 'datetime',
  },
  {
    key: 'terminatedAt',
    propertyLabel: t('session.TerminatedAt'),
    type: 'datetime',
  },
];
