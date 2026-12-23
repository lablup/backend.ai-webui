/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useRouteScope } from '../hooks/useRouteScope';
import { parseAsStringLiteral } from 'nuqs';

/** The kind tabs of the three deployment lists (ADR 0065); the first is the default. */
export const DEPLOYMENT_KINDS = ['model', 'general'] as const;

export type DeploymentKind = (typeof DEPLOYMENT_KINDS)[number];

export const deploymentKindParser =
  parseAsStringLiteral(DEPLOYMENT_KINDS).withDefault('model');

/** The search param of the kind tabs; on the admin page `tab` names its page tab. */
export const deploymentKindParamKey = (
  scope: ReturnType<typeof useRouteScope>,
) => (scope === 'admin' ? 'kind' : 'tab');

/** The kind of a deployment, from its `managedBy`: the list tab it is on. */
export const deploymentKindOf = (
  managedBy: string | null | undefined,
): DeploymentKind => (managedBy === 'MODEL_DEPLOYMENT' ? 'model' : 'general');
