/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  resolveDashboardScope,
  cardResourceGroup,
  defaultResourceGroupOf,
  resourceGroupScopeOf,
  type ResolveDashboardScopeInput,
} from './dashboardScope';

const DOMAIN = { id: 'domain-uuid', name: 'default' };

const input = (
  overrides: Partial<ResolveDashboardScopeInput>,
): ResolveDashboardScopeInput => ({
  page: 'project',
  urlProjectId: 'p-url',
  currentDomain: DOMAIN,
  ...overrides,
});

describe('resolveDashboardScope', () => {
  it('reads the viewer own data in the page project on the member page', () => {
    expect(resolveDashboardScope(input({}))).toEqual({
      kind: 'mine',
      projectId: 'p-url',
    });
    expect(resolveDashboardScope(input({ urlProjectId: null }))).toEqual({
      kind: 'mine',
      projectId: null,
    });
  });

  it('reads the URL project on the project admin page', () => {
    expect(resolveDashboardScope(input({ page: 'projectAdmin' }))).toEqual({
      kind: 'projects',
      projectIds: ['p-url'],
      domain: DOMAIN,
    });
  });

  it('reads every project of the current domain on the superadmin page', () => {
    expect(
      resolveDashboardScope(input({ page: 'admin', urlProjectId: null })),
    ).toEqual({ kind: 'projects', projectIds: 'all', domain: DOMAIN });
  });
});

const CUDA = '11111111-1111-4111-8111-111111111111';
const DEFAULT = '22222222-2222-4222-8222-222222222222';
const BEYOND = '33333333-3333-4333-8333-333333333333';

describe('cardResourceGroup', () => {
  const allowed = { ids: [CUDA, DEFAULT], isComplete: true };

  it('uses the card setting while the project may use it', () => {
    expect(cardResourceGroup([DEFAULT], allowed)).toBe(DEFAULT);
    expect(cardResourceGroup([DEFAULT, CUDA], allowed)).toBe(DEFAULT);
  });

  it('defaults to the first allowed group without a setting', () => {
    expect(cardResourceGroup(undefined, allowed)).toBe(CUDA);
    expect(cardResourceGroup([], allowed)).toBe(CUDA);
  });

  it('falls back to the default when the project may no longer use the setting', () => {
    expect(cardResourceGroup([BEYOND], allowed)).toBe(CUDA);
  });

  it('falls back to the default for a setting saved as a name', () => {
    expect(cardResourceGroup(['default'], allowed)).toBe(CUDA);
    expect(
      cardResourceGroup(['default'], { ...allowed, isComplete: false }),
    ).toBe(CUDA);
  });

  it('keeps a setting it cannot check against a truncated list', () => {
    expect(cardResourceGroup([BEYOND], { ...allowed, isComplete: false })).toBe(
      BEYOND,
    );
  });

  it('reads no group when the project may use none', () => {
    expect(
      cardResourceGroup(undefined, { ids: [], isComplete: true }),
    ).toBeNull();
    expect(cardResourceGroup([BEYOND], { ids: [], isComplete: true })).toBe(
      null,
    );
  });
});

describe('defaultResourceGroupOf', () => {
  it('is the first allowed group, in the order given', () => {
    expect(
      defaultResourceGroupOf({ ids: [DEFAULT, CUDA], isComplete: true }),
    ).toBe(DEFAULT);
    expect(defaultResourceGroupOf({ ids: [], isComplete: true })).toBeNull();
  });
});

describe('resourceGroupScopeOf', () => {
  it('lists only the page project groups, without its domain', () => {
    expect(resourceGroupScopeOf({ kind: 'mine', projectId: 'p-url' })).toEqual({
      projectIds: ['p-url'],
    });
    expect(
      resourceGroupScopeOf({
        kind: 'projects',
        projectIds: ['p-url'],
        domain: DOMAIN,
      }),
    ).toEqual({ projectIds: ['p-url'] });
    expect(resourceGroupScopeOf({ kind: 'mine', projectId: null })).toEqual({
      projectIds: [],
    });
  });

  it('lists the domain groups on the superadmin page', () => {
    expect(
      resourceGroupScopeOf({
        kind: 'projects',
        projectIds: 'all',
        domain: DOMAIN,
      }),
    ).toEqual({ domainIds: [DOMAIN.id] });
  });
});
