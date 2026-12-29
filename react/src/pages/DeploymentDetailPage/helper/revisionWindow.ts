/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { deploymentKindOf } from '../../../helper/deploymentKind';

/** Whether "Add revision" opens the general deployment window. */
export const usesGeneralRevisionModal = (deployment: {
  readonly managedBy?: string | null;
}): boolean => deploymentKindOf(deployment.managedBy) !== 'model';
