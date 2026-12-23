/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { deploymentKindOf } from '../../../helper/deploymentKind';

interface RevisionModelFields {
  readonly modelMountConfig?: { readonly vfolderId?: unknown } | null;
  readonly runtimeVariantId?: unknown;
  readonly modelDefinition?: unknown;
}

/** Whether a revision names a model, which a general deployment does not. */
export const hasModelSettings = (revision?: RevisionModelFields | null) =>
  !!(
    revision?.modelMountConfig?.vfolderId ||
    revision?.runtimeVariantId ||
    revision?.modelDefinition
  );

/**
 * Whether "Add revision" opens the general deployment window. A deployment no
 * model deployment owns still takes the model window while its revision names a
 * model: it is a model deployment not yet moved.
 */
export const usesGeneralRevisionModal = (deployment: {
  readonly managedBy?: string | null;
  readonly currentRevision?: RevisionModelFields | null;
  readonly targetRevision?: RevisionModelFields | null;
}): boolean => {
  if (deploymentKindOf(deployment.managedBy) === 'model') return false;
  // Before the first rollout ends there is only the target revision.
  return !hasModelSettings(
    deployment.currentRevision ?? deployment.targetRevision,
  );
};
