import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAILoginSessionTable',
  displayName: 'BAI Login Session Table',
  category: 'Table & List',
  keywords: [
    'login session',
    'session',
    'active sessions',
    'login client type',
    'table',
    'data table',
    'security',
  ],
  usage: {
    description:
      'The presentational table over a plural `LoginSession` Relay fragment, listing the live sign-in sessions on record. A session that ended is removed from this list and appears in the login history instead. It renders four columns — the session owner (the user email, falling back to a dash), the login client type name, the creation time and the last access time, both formatted as `lll` (date, hours and minutes) — and the created-at column is server-sortable. The last access time is what tells a user which session to end. Filtering, pagination, query orchestration and the revoke action belong to the consuming surface: it renders BAITable, and every remaining BAITableProps prop passes straight through.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Add the revoke action by overriding the `user` column in `customizeColumns` with a BAINameActionCell whose action carries a `popConfirm` — revoking a session is recoverable by signing in again, so the anchored confirm is the right tier.',
      },
      {
        guidance: true,
        description:
          'Show the login client type or the creation time in the revoke confirmation description, so the user can tell two sessions apart before confirming.',
      },
      {
        guidance: true,
        description:
          'Translate `onChangeOrder` into the query `orderBy` and reset the offset to 0, so a re-sort starts from the first page.',
      },
      {
        guidance: false,
        description:
          'Add a status or invalidated-at column — every listed session is live, and a session that ended is deleted rather than marked, so those fields carry no meaningful value. Show ended sessions through BAILoginHistoryTable.',
      },
      {
        guidance: false,
        description:
          'Run pagination or filtering inside this component; pass `pagination`, `loading` and the filtered fragment references down from the page that owns the query.',
      },
    ],
  },
  props: [
    {
      name: 'loginSessionsFrgmt',
      type: 'BAILoginSessionTableFragment$key',
      description:
        'Plural fragment reference for the `LoginSession` rows to render. Null and undefined entries are dropped before the table sees them.',
      required: true,
    },
    {
      name: 'customizeColumns',
      type: '(baseColumns: BAIColumnsType<LoginSessionNodeInList>) => BAIColumnsType<LoginSessionNodeInList>',
      description:
        'Transforms the built-in column list before render — the hook for adding the revoke action, removing columns, or setting widths. Receives the columns in display order and must return the full list.',
    },
    {
      name: 'disableSorter',
      type: 'boolean',
      description:
        'Strips the `sorter` flag from every column, turning the table into a fixed-order view. Use it where the surrounding query cannot re-order.',
    },
    {
      name: 'onChangeOrder',
      type: "(order: 'createdAt' | '-createdAt' | null) => void",
      description:
        'Fired when the user sorts by creation time, with a "-" prefix for descending, or null when sorting is cleared. Convert it to the query `orderBy`; the table does not sort its own rows.',
    },
  ],
  examples: [
    {
      label: 'Session list with a revoke row action',
      code: `<BAILoginSessionTable
  loginSessionsFrgmt={filterOutNullAndUndefined(
    data.myLoginSessions?.items,
  )}
  resizable
  loading={isRefetching}
  order={order}
  onChangeOrder={(nextOrder) =>
    onReload({
      ...queryRef.variables,
      orderBy: convertToV2OrderBy<LoginSessionOrderBy>(nextOrder),
      offset: 0,
    })
  }
  customizeColumns={(baseColumns) =>
    _.map(baseColumns, (column) =>
      column.key === 'user'
        ? {
            ...column,
            render: (__: unknown, record: LoginSessionNodeInList) => (
              <BAINameActionCell
                title={record.user?.email || '-'}
                showActions="always"
                actions={[
                  {
                    key: 'revoke',
                    title: t('loginSession.RevokeSession'),
                    icon: <LogOut size="1em" />,
                    type: 'danger' as const,
                    popConfirm: {
                      title: t('loginSession.RevokeSessionConfirm'),
                      description: dayjs(record.createdAt).format('lll'),
                      okText: t('button.Revoke'),
                      okButtonProps: { danger: true },
                      cancelText: t('button.Cancel'),
                      onConfirm: () => revokeSession(record),
                    },
                  },
                ]}
              />
            ),
          }
        : column,
    )
  }
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
