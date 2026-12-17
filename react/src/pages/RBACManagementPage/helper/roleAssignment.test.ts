/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { assignUsersToRole, isAlreadyAssignedFailure } from './roleAssignment';
import { describe, expect, it, vi } from 'vitest';

const NOT_MEMBER = 'the user does not belong to project p1: join the project';
const failure = (userId: string, message: string) => ({ userId, message });

describe('assignUsersToRole', () => {
  it('sends only the non-members to join, after the link', async () => {
    const link = vi.fn().mockResolvedValue({
      assigned: 1,
      failed: [failure('u2', NOT_MEMBER), failure('u3', 'boom')],
    });
    const join = vi.fn().mockResolvedValue({ assigned: 1, failed: [] });

    const result = await assignUsersToRole({
      userIds: ['u1', 'u2', 'u3'],
      link,
      join,
    });

    expect(link).toHaveBeenCalledWith(['u1', 'u2', 'u3']);
    expect(join).toHaveBeenCalledWith([failure('u2', NOT_MEMBER)]);
    expect(result).toEqual({ assigned: 2, failed: [failure('u3', 'boom')] });
  });

  it('keeps the join failures with the link failures', async () => {
    const left = failure('u2', NOT_MEMBER);
    const result = await assignUsersToRole({
      userIds: ['u2'],
      link: async () => ({ assigned: 0, failed: [left] }),
      join: async (refused) => ({ assigned: 0, failed: refused }),
    });
    expect(result).toEqual({ assigned: 0, failed: [left] });
  });

  it('does not call join when every user is a member', async () => {
    const join = vi.fn();
    const result = await assignUsersToRole({
      userIds: ['u1'],
      link: async () => ({ assigned: 1, failed: [] }),
      join,
    });
    expect(join).not.toHaveBeenCalled();
    expect(result).toEqual({ assigned: 1, failed: [] });
  });

  it('leaves a non-member failure alone without join', async () => {
    const left = failure('u2', NOT_MEMBER);
    const result = await assignUsersToRole({
      userIds: ['u2'],
      link: async () => ({ assigned: 0, failed: [left] }),
    });
    expect(result.failed).toEqual([left]);
  });
});

describe('isAlreadyAssignedFailure', () => {
  it('matches the v2 link conflict', () => {
    expect(
      isAlreadyAssignedFailure({
        message: 'the role is granted to the user already',
      }),
    ).toBe(true);
  });
});
