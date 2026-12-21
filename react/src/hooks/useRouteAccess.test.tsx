/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useRouteAccessDecision } from './useRouteAccess';
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let mockMatches: Array<{ handle?: unknown }> = [];
let mockAdminRole: 'superadmin' | 'currentProjectAdmin' | 'none' = 'none';
let mockIsDomainAdmin = false;

vi.mock('react-router-dom', () => ({ useMatches: () => mockMatches }));
vi.mock('./useCurrentUserProjectRoles', () => ({
  useEffectiveAdminRole: () => mockAdminRole,
}));
vi.mock('./useIsDomainAdmin', () => ({
  useIsDomainAdmin: () => mockIsDomainAdmin,
}));
vi.mock('./useUrlProjectValidity', () => ({
  useUrlProjectValidity: () => ({ isInvalid: false }),
}));
vi.mock('./useWebUIMenuItems', () => ({
  useWebUIMenuItems: () => ({ isCurrentPageBlocked: false }),
}));

const decide = (
  access: 'superadmin' | 'admin' | 'projectAdmin',
  adminRole: typeof mockAdminRole,
  isDomainAdmin: boolean,
) => {
  mockMatches = [{ handle: { access } }];
  mockAdminRole = adminRole;
  mockIsDomainAdmin = isDomainAdmin;
  return renderHook(() => useRouteAccessDecision()).result.current;
};

describe('useRouteAccessDecision', () => {
  beforeEach(() => {
    mockMatches = [];
  });

  it("allows 'admin' for a superadmin and for a domain admin only", () => {
    expect(decide('admin', 'superadmin', false)).toBe('allowed');
    expect(decide('admin', 'none', true)).toBe('allowed');
    expect(decide('admin', 'currentProjectAdmin', false)).toBe('unauthorized');
    expect(decide('admin', 'none', false)).toBe('unauthorized');
  });

  it("keeps 'superadmin' to a superadmin", () => {
    expect(decide('superadmin', 'superadmin', false)).toBe('allowed');
    expect(decide('superadmin', 'none', true)).toBe('unauthorized');
  });

  it("does not open 'projectAdmin' to a domain admin", () => {
    expect(decide('projectAdmin', 'none', true)).toBe('unauthorized');
    expect(decide('projectAdmin', 'currentProjectAdmin', false)).toBe(
      'allowed',
    );
    expect(decide('projectAdmin', 'superadmin', false)).toBe('allowed');
  });
});
