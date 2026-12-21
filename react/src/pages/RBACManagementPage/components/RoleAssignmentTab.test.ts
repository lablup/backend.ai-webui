/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isProjectAdminSystemRole } from './RoleAssignmentTab';
import { describe, expect, it } from 'vitest';

describe('isProjectAdminSystemRole', () => {
  const base = {
    source: 'SYSTEM',
    scopeType: 'project',
    scopeAdminPermissionCount: 1,
  };

  it('is true for a system project role holding scope_admin', () => {
    expect(isProjectAdminSystemRole(base)).toBe(true);
  });

  it('does not read the role name: a project role without scope_admin is editable', () => {
    expect(
      isProjectAdminSystemRole({ ...base, scopeAdminPermissionCount: 0 }),
    ).toBe(false);
  });

  it('is false for a custom role or a role on another scope type', () => {
    expect(isProjectAdminSystemRole({ ...base, source: 'CUSTOM' })).toBe(false);
    expect(isProjectAdminSystemRole({ ...base, scopeType: 'domain' })).toBe(
      false,
    );
  });
});
