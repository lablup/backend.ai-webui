/**
 * Mock response for ScopedAuditLogQuery on the mocked session.
 *
 * Provides three audit log records whose `actionName` values have translations
 * in the BUI locale (create_from_params → "Create session", commit_session →
 * "Commit session", destroy_session → "Terminate session"). The handler applies
 * the `actionName.contains` filter the way the manager does, on the raw name.
 */
export function scopedAuditLogMockResponse(variables: Record<string, any>) {
  const baseDateMs = new Date('2025-06-01T10:00:00Z').getTime();

  const records = [
    {
      actionName: 'create_from_params',
      operation: 'CREATE',
      status: 'SUCCESS',
      description: '',
      offsetMs: 0,
    },
    {
      actionName: 'commit_session',
      operation: 'UPDATE',
      status: 'ERROR',
      description: 'Mock commit failure',
      offsetMs: 60_000,
    },
    {
      actionName: 'destroy_session',
      operation: 'DELETE',
      status: 'SUCCESS',
      description: '',
      offsetMs: 120_000,
    },
  ].map((record, index) => ({
    __typename: 'AuditLog' as const,
    id: `00000000-0000-4000-8000-00000000030${index + 1}`,
    createdAt: new Date(baseDateMs + record.offsetMs).toISOString(),
    actionName: record.actionName,
    operation: record.operation,
    status: record.status,
    description: record.description,
    durationMs: 123.456,
    requestId: `00000000-0000-4000-8000-00000000010${index + 1}`,
    actionId: `00000000-0000-4000-8000-00000000020${index + 1}`,
    entityType: 'session',
    entityId: '00000000-0000-4000-8000-000000000001',
    triggeredBy: null,
    clientIp: '127.0.0.1',
  }));

  const contains: string | undefined = variables?.filter?.actionName?.contains;
  const filtered = contains
    ? records.filter((record) =>
        record.actionName.toLowerCase().includes(contains.toLowerCase()),
      )
    : records;

  return {
    scopedAuditLogs: {
      __typename: 'AuditLogPage',
      totalCount: filtered.length,
      items: filtered,
    },
  };
}
