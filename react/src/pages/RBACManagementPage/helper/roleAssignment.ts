/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

// A failure carries no reason code, so "already holds the role" is recognised
// by the manager's message (the v2 link conflict, and the earlier bulk assign
// error); anything unrecognised stays a failure.
const ALREADY_ASSIGNED_MESSAGE =
  /is already assigned to user|is granted to the user already/;

/** Whether a failure only says the user already holds the role. */
export const isAlreadyAssignedFailure = (failure: { message: string }) =>
  ALREADY_ASSIGNED_MESSAGE.test(failure.message);

// A project role is linked only to a member of the project; the conflict
// names the project and says to join it with the role.
const NOT_PROJECT_MEMBER_MESSAGE = /does not belong to project/;

/** Whether a failure only says the user is not a member of the role's project. */
export const isNotProjectMemberFailure = (failure: { message: string }) =>
  NOT_PROJECT_MEMBER_MESSAGE.test(failure.message);

export interface RoleAssignmentResult<TFailure> {
  assigned: number;
  failed: ReadonlyArray<TFailure>;
}

/**
 * Links users to a role. With `join` (a project role), a user the link
 * refused as a non-member is sent to `join`, which adds them to the project
 * with the role; members never reach it.
 */
export const assignUsersToRole = async <
  TFailure extends { userId: string; message: string },
>({
  userIds,
  link,
  join,
}: {
  userIds: ReadonlyArray<string>;
  link: (
    userIds: ReadonlyArray<string>,
  ) => Promise<RoleAssignmentResult<TFailure>>;
  join?: (
    refused: ReadonlyArray<TFailure>,
  ) => Promise<RoleAssignmentResult<TFailure>>;
}): Promise<RoleAssignmentResult<TFailure>> => {
  const linked = await link(userIds);
  const nonMembers = join
    ? linked.failed.filter(isNotProjectMemberFailure)
    : [];
  if (!join || nonMembers.length === 0) return linked;
  const joined = await join(nonMembers);
  return {
    assigned: linked.assigned + joined.assigned,
    failed: [
      ...linked.failed.filter((failure) => !isNotProjectMemberFailure(failure)),
      ...joined.failed,
    ],
  };
};
