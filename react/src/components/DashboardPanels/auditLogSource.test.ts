/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  CLUSTER_AUDIT_SCOPE,
  isClusterAuditScope,
} from './cards/AuditLogPanel';
import { resourceRegistry } from './resourceRegistry';

describe('audit log source variables', () => {
  const base = {
    limit: 10,
    offset: 0,
    domainId: 'd-1',
    domainName: 'default',
    ownerId: null,
    projectId: null,
  };
  const build = resourceRegistry.auditLog.buildVariables;

  it('reads the scope the page resolved, as given', () => {
    const auditScope = {
      kind: 'target',
      target: { triggeredByUserId: 'u-1' },
    } as const;
    expect(build({ ...base, ownerId: 'u-1', auditScope }).target).toBe(
      auditScope.target,
    );
  });

  it('refuses to build a read without a resolved scope', () => {
    expect(() => build({ ...base, projectId: 'p-1' })).toThrow();
    expect(() => build({ ...base, auditScope: null })).toThrow();
  });

  it('passes a filter through without an order', () => {
    const filter = { status: { notIn: ['SUCCESS'] } };
    const variables = build({
      ...base,
      filter,
      auditScope: CLUSTER_AUDIT_SCOPE,
    });
    expect(variables.filter).toEqual(filter);
    expect(variables).not.toHaveProperty('orderBy');
  });
});

describe('isClusterAuditScope', () => {
  it('marks only the cluster scope as the cluster read', () => {
    expect(isClusterAuditScope(CLUSTER_AUDIT_SCOPE)).toBe(true);
    expect(
      isClusterAuditScope({
        kind: 'target',
        target: { triggeredByUserId: 'u-1' },
      }),
    ).toBe(false);
    expect(
      isClusterAuditScope({
        kind: 'target',
        target: { entity: { type: 'project', id: 'p-1' } },
      }),
    ).toBe(false);
    expect(isClusterAuditScope(null)).toBe(false);
  });
});
