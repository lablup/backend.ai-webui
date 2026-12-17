import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIAuditLogNodes',
  displayName: 'BAI Audit Log Nodes',
  category: 'Table & List',
  keywords: ['audit', 'log', 'history', 'activity', 'event', 'table', 'trail'],
  usage: {
    description:
      'The shared audit-log table used by the session, vfolder and model-deployment detail surfaces. It reads the plural Relay fragment `BAIAuditLogNodesFragment` on `AuditLog`, so the caller spreads that fragment on each audit-log node in its own query and passes the array as `auditLogFrgmt`; null and undefined entries are dropped and rows are keyed by `id`. Up to twelve columns are built internally — time, action (the action name translated through `comp:BAIAuditLogNodes.ActionName_<actionName>`, or the raw name when no key exists), operation, result (the `status` field shown as a translated outcome through `comp:BAIAuditLogNodes.Result*` — `SUCCESS` as Success, `ERROR` as Failed in red, `DENIED` as Denied — or the raw value for anything else), description (shown only on `ERROR` and `DENIED` rows, `-` otherwise), duration (`durationMs`, shown compactly by `formatCompactDuration` — `123 ms`, `1.23 s`, `1 h 2 min 3 s`), triggered-by and client IP are visible by default, while entity type, entity id, request id and action id ship as `defaultHidden`. The client IP value is shown exactly as the manager returns it, since the server applies the client IP masking policy, so the cell may hold a masked address or `-` when the policy records none. Filtering, pagination and refetch stay in the consuming surface; the component renders BAITable with resizing on and size "small", and every BAITable prop except `dataSource`, `columns` and `onChangeOrder` passes through. No column sorts: the server returns the records newest first. The triggered-by cell shows the UUID of the user who made the request; pass `userEmails` to show the email in front of it.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Scope the query to one resource and put the property filter and refresh button above the table, since the component renders neither.',
      },
      {
        guidance: true,
        description:
          'Expose the id columns through `tableSettings` rather than `customizeColumns` when the surface only needs them occasionally — they exist already and merely start hidden.',
      },
      {
        guidance: true,
        description:
          'Show an action name outside the table through the exported `useAuditLogActionLabel()` hook, so the two never name one action two ways.',
      },
      {
        guidance: false,
        description:
          'Expect a column to sort — the server returns the records newest first and takes no order.',
      },
      {
        guidance: false,
        description:
          'Assume the triggered-by cell always shows an email; it renders "email (id)" only when `userEmails` holds the user’s UUID, and the UUID alone otherwise.',
      },
    ],
  },
  props: [
    {
      name: 'auditLogFrgmt',
      type: 'BAIAuditLogNodesFragment$key',
      description:
        'Plural fragment reference on `AuditLog` — the rows, in the order given. Null and undefined entries are filtered out before rendering.',
      required: true,
    },
    {
      name: 'userEmails',
      type: 'Readonly<Record<string, string | null | undefined>>',
      description:
        'Emails of the users who made the requests, keyed by the user UUID (`triggeredBy`). The caller reads them with a user search; a user without an entry shows the UUID only.',
    },
    {
      name: 'customizeColumns',
      type: '(baseColumns: BAIColumnsType<AuditLogNodeInList>) => BAIColumnsType<AuditLogNodeInList>',
      description:
        'Transforms the base columns into the final column set — reorder, drop, or splice in a column. Left unset, the base columns are used as-is.',
    },
  ],
  examples: [
    {
      label: 'Scoped audit log with pagination',
      code: `<BAIAuditLogNodes
  resizable
  loading={isRefetching}
  auditLogFrgmt={data.scopedAuditLogs.items}
  userEmails={userEmails}
  pagination={{
    pageSize,
    current,
    total: data.scopedAuditLogs.totalCount,
  }}
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
