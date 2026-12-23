/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { VisuallyHidden } from '@lablup/ui-common/VisuallyHidden';
import {
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useId } from 'react';
import { useTranslation } from 'react-i18next';

export const DEPLOYMENT_STATUS_CATEGORIES = [
  'serving',
  'paused',
  'finished',
] as const;

export type DeploymentStatusCategory =
  (typeof DEPLOYMENT_STATUS_CATEGORIES)[number];

/**
 * The conditions of a deployment filter the tabs own. A `ScopedDeploymentFilter`
 * and an `AdminDeploymentFilter` both accept it.
 */
export interface DeploymentStatusCategoryFilter {
  desiredState?: { equals: 'READY' | 'TERMINATED' } | null;
  replicaCount?: { equals?: number; greaterThanOrEqual?: number } | null;
}

/**
 * The tab sorts a deployment by what the user asked for (`desiredState`), so a
 * terminate request moves the row to Terminated at once, where its state goes
 * from TERMINATING to TERMINATED.
 */
export const deploymentStatusCategoryFilter = (
  category: DeploymentStatusCategory,
): DeploymentStatusCategoryFilter =>
  category === 'finished'
    ? { desiredState: { equals: 'TERMINATED' } }
    : {
        desiredState: { equals: 'READY' },
        replicaCount:
          category === 'serving' ? { greaterThanOrEqual: 1 } : { equals: 0 },
      };

/**
 * True once a termination was asked for. `terminateDeployment` changes only
 * `desiredState`, so `state` stays READY until the deployment moves on.
 */
export const isDeploymentTerminationRequested = (
  deployment:
    { state?: string | null; desiredState?: string | null } | null | undefined,
): boolean =>
  deployment?.desiredState === 'TERMINATED' ||
  deployment?.state === 'TERMINATING' ||
  deployment?.state === 'TERMINATED';

/** True while a requested termination has not reached TERMINATED. */
export const isDeploymentTerminating = (
  deployment:
    { state?: string | null; desiredState?: string | null } | null | undefined,
): boolean =>
  deployment?.state === 'TERMINATING' ||
  (deployment?.desiredState === 'TERMINATED' &&
    deployment?.state !== 'TERMINATED');

/** Reads the tab back from a filter built by `deploymentStatusCategoryFilter`. */
export const deploymentStatusCategoryOf = (
  filter:
    | {
        desiredState?: { equals?: string | null } | null;
        replicaCount?: { equals?: number | null } | null;
      }
    | null
    | undefined,
): DeploymentStatusCategory => {
  if (filter?.desiredState?.equals === 'TERMINATED') return 'finished';
  if (filter?.replicaCount?.equals === 0) return 'paused';
  return 'serving';
};

/**
 * Drops the conditions the tabs own from a stored filter, with the keys a
 * filter saved before v2 used (`status`, `desiredReplicas`), which the server
 * rejects.
 */
export const omitDeploymentStatusCategoryScope = <T extends object>(
  filter: T | null | undefined,
): Omit<T, 'desiredState' | 'replicaCount'> | undefined =>
  filter
    ? (_.omit(filter, [
        'desiredState',
        'replicaCount',
        'status',
        'desiredReplicas',
      ]) as Omit<T, 'desiredState' | 'replicaCount'>)
    : undefined;

/** The condition keys the user and project admin deployment lists offer. */
export const DEPLOYMENT_FILTER_KEYS = [
  'name',
  'url',
  'openToPublic',
  'labels.some.key',
  'labels.some.value',
] as const;

/** The condition keys the admin deployment list offers. */
export const ADMIN_DEPLOYMENT_FILTER_KEYS = [
  ...DEPLOYMENT_FILTER_KEYS,
  'resourceGroupId',
  'projectId',
  'createdAt',
  'terminatedAt',
  'creatorId',
  'replicas.some.state',
  'replicas.some.traffic',
] as const;

/** `ScopedModelDeploymentFilter` has no `labels`. */
export const MODEL_DEPLOYMENT_FILTER_KEYS = [
  'name',
  'url',
  'openToPublic',
] as const;

/** `AdminModelDeploymentFilter` has no `labels` and no `replicas`. */
export const ADMIN_MODEL_DEPLOYMENT_FILTER_KEYS = [
  ...MODEL_DEPLOYMENT_FILTER_KEYS,
  'resourceGroupId',
  'projectId',
  'createdAt',
  'terminatedAt',
  'creatorId',
] as const;

/**
 * Keeps the conditions of a stored (URL) filter whose key is one of `keys`
 * (dotted paths) and the `AND`, `OR` and `NOT` combinators around them. The
 * server rejects a query that holds a key the v2 filter does not have.
 */
export const sanitizeDeploymentFilter = <T extends object>(
  filter: T | null | undefined,
  keys: ReadonlyArray<string>,
): T | undefined => {
  const prefixes = new Set(
    keys.flatMap((key) => {
      const parts = key.split('.');
      return parts.map((_part, i) => parts.slice(0, i + 1).join('.'));
    }),
  );
  const walk = (node: unknown, path: string): unknown => {
    if (!_.isPlainObject(node)) return undefined;
    const result: Record<string, unknown> = {};
    _.forEach(node as Record<string, unknown>, (value, key) => {
      if (path === '' && (key === 'AND' || key === 'OR')) {
        const parts = (Array.isArray(value) ? value : [])
          .map((part) => walk(part, ''))
          .filter((part) => !_.isEmpty(part));
        if (parts.length > 0) result[key] = parts;
        return;
      }
      if (path === '' && key === 'NOT') {
        const parts = (Array.isArray(value) ? value : [])
          .map((part) => walk(part, ''))
          .filter((part) => !_.isEmpty(part));
        if (parts.length > 0) result[key] = parts;
        return;
      }
      const next = path === '' ? key : `${path}.${key}`;
      if (!prefixes.has(next)) return;
      if (keys.includes(next)) {
        result[key] = value;
        return;
      }
      const inner = walk(value, next);
      if (!_.isEmpty(inner)) result[key] = inner;
    });
    return result;
  };
  const sanitized = walk(filter, '');
  return _.isEmpty(sanitized) ? undefined : (sanitized as T);
};

/**
 * Splits a stored filter into the tab it carries and the user's conditions.
 * The tab is read before the keys are cut, since the tab keys are not among
 * the user's.
 */
export const splitDeploymentFilter = <T extends object>(
  filter: T | null | undefined,
  keys: ReadonlyArray<string>,
): { statusCategory: DeploymentStatusCategory; userFilter: T | undefined } => ({
  statusCategory: deploymentStatusCategoryOf(
    filter as Parameters<typeof deploymentStatusCategoryOf>[0],
  ),
  userFilter: sanitizeDeploymentFilter(filter, keys),
});

// The icon's aria-label would join the segment's name from content, so the
// segment is named by its label and described by the help sentence instead.
const renderTabLabel = (label: string, help: string, id: string) => (
  <BAIFlex gap="xxs" align="center">
    <BAIFlex id={`${id}-label`}>{label}</BAIFlex>
    {/* Not focusable: the trigger sits inside the segment's own button. */}
    <BAIQuestionIconWithTooltip title={help} focusable={false} />
    <VisuallyHidden id={`${id}-help`}>{help}</VisuallyHidden>
  </BAIFlex>
);

const tabA11yProps = (id: string) => ({
  'aria-labelledby': `${id}-label`,
  'aria-describedby': `${id}-help`,
});

interface DeploymentStatusCategoryControlProps {
  value: DeploymentStatusCategory;
  onChange: (value: DeploymentStatusCategory) => void;
}

const DeploymentStatusCategoryControl: React.FC<
  DeploymentStatusCategoryControlProps
> = ({ value, onChange }) => {
  'use memo';
  const { t } = useTranslation();
  const servingId = useId();
  const pausedId = useId();
  return (
    <BAISegmentedControl
      value={value}
      onChange={(next) => onChange(next as DeploymentStatusCategory)}
    >
      <BAISegmentedControlItem
        value="serving"
        {...tabA11yProps(servingId)}
        label={renderTabLabel(
          t('deployment.Serving'),
          t('deployment.ServingTooltip'),
          servingId,
        )}
      />
      <BAISegmentedControlItem
        value="paused"
        {...tabA11yProps(pausedId)}
        label={renderTabLabel(
          t('deployment.Paused'),
          t('deployment.PausedTooltip'),
          pausedId,
        )}
      />
      <BAISegmentedControlItem
        value="finished"
        label={t('deployment.status.Terminated')}
      />
    </BAISegmentedControl>
  );
};

export default DeploymentStatusCategoryControl;
