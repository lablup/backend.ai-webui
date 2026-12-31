/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

interface RevisionHealthCheck {
  /** The revision's UUID, which a replica carries as `revisionId`. */
  fieldId: string;
  hasHealthCheck: boolean;
}

/**
 * Replicas that serve requests: the healthy ones, plus the running unchecked
 * ones whose revision has no health check. With a health check, an unchecked
 * replica is still loading. A replica of a revision not given here, or one the
 * list left out, counts only when no given revision has a health check.
 */
export const countAvailableReplicas = ({
  healthyCount,
  uncheckedCount,
  uncheckedRevisionIds,
  revisions,
}: {
  healthyCount: number;
  uncheckedCount: number;
  uncheckedRevisionIds: ReadonlyArray<string>;
  revisions: ReadonlyArray<RevisionHealthCheck>;
}) => {
  const hasAnyHealthCheck = revisions.some(
    (revision) => revision.hasHealthCheck,
  );
  const listed = uncheckedRevisionIds.filter((revisionId) => {
    const revision = revisions.find((item) => item.fieldId === revisionId);
    return revision ? !revision.hasHealthCheck : !hasAnyHealthCheck;
  }).length;
  const unlisted = Math.max(uncheckedCount - uncheckedRevisionIds.length, 0);
  return healthyCount + listed + (hasAnyHealthCheck ? 0 : unlisted);
};
