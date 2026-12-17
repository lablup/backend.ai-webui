/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { sanitizeDeploymentFilter } from '../components/DeploymentStatusCategoryControl';
import * as _ from 'lodash-es';

export const ADMIN_MODEL_CARD_FILTER_KEYS = [
  'name',
  'title',
  'category',
  'task',
  'projectId',
  'accessLevel',
  'createdAt',
] as const;

export const MODEL_STORE_FILTER_KEYS = ['name'] as const;

const ACCESS_LEVELS = ['PUBLIC', 'INTERNAL'];

// An older URL holds the lowercase text (`public`); the v2 enum is uppercase.
const normalizeAccessLevel = (condition: unknown): unknown => {
  if (!_.isPlainObject(condition)) return undefined;
  const result: Record<string, unknown> = {};
  _.forEach(condition as Record<string, unknown>, (value, operator) => {
    if (Array.isArray(value)) {
      const levels = value
        .map((v) => (_.isString(v) ? v.toUpperCase() : v))
        .filter((v) => ACCESS_LEVELS.includes(v));
      if (levels.length > 0) result[operator] = levels;
    } else if (
      _.isString(value) &&
      ACCESS_LEVELS.includes(value.toUpperCase())
    ) {
      result[operator] = value.toUpperCase();
    }
  });
  return _.isEmpty(result) ? undefined : result;
};

const normalize = (node: unknown): unknown => {
  if (!_.isPlainObject(node)) return undefined;
  const result: Record<string, unknown> = {};
  _.forEach(node as Record<string, unknown>, (value, key) => {
    if (key === 'AND' || key === 'OR' || key === 'NOT') {
      const parts = (Array.isArray(value) ? value : [])
        .map(normalize)
        .filter((part) => !_.isEmpty(part));
      if (parts.length > 0) result[key] = parts;
    } else if (key === 'accessLevel') {
      const condition = normalizeAccessLevel(value);
      if (condition) result[key] = condition;
    } else {
      result[key] = value;
    }
  });
  return result;
};

/**
 * Cuts a stored (URL) model card filter to the keys the screen offers and
 * fixes the access level to the v2 enum values.
 */
export const sanitizeModelCardFilter = <T extends object>(
  filter: T | null | undefined,
  keys: ReadonlyArray<string>,
): T | undefined => {
  const sanitized = normalize(sanitizeDeploymentFilter(filter, keys));
  return _.isEmpty(sanitized) ? undefined : (sanitized as T);
};
