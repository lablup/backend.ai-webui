import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIResourcePolicyV2Table',
  displayName: 'BAI Resource Policy V2 Table',
  category: 'Table & List',
  keywords: [
    'resource policy',
    'quota',
    'limit',
    'table',
    'grid',
    'data table',
    'policy',
  ],
  usage: {
    description:
      'The presentational table over a plural `ResourcePolicy` Relay fragment, used by the resource policy admin page. One policy applies to a user, a project and a domain, so the table shows every limit of the policy: the resource slots, the session counts, the container uid range, the tier, sudo, and the per-user and per-project counts. A `null` limit is shown as an infinity sign. Only the name and the creation time are server-sortable, and the choice is emitted as an order string rather than sorted locally. Filtering, pagination, query orchestration and row actions belong to the consuming surface: it renders BAITable, and every remaining BAITableProps prop passes straight through.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Add the edit and delete row actions by overriding the `name` column in `customizeColumns` with a BAINameActionCell, keeping the deletion behind BAIDeleteConfirmModal with `requireConfirmInput`.',
      },
      {
        guidance: true,
        description:
          'Translate `onChangeOrder` into the query `orderBy` with `convertToV2OrderBy` and reset the offset to 0, so a re-sort starts from the first page.',
      },
      {
        guidance: true,
        description:
          'Pass `tableSettings` from persisted state when the page offers column customization, so an admin keeps their column layout between visits.',
      },
      {
        guidance: false,
        description:
          'Render an unlimited value as 0 or -1 in a custom column renderer. A `null` limit already shows as the infinity sign, and 0 is a real limit of zero.',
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
      name: 'resourcePoliciesFrgmt',
      type: 'BAIResourcePolicyV2TableFragment$key',
      description:
        'Plural fragment reference for the `ResourcePolicy` rows to render. Null and undefined entries are dropped before the table sees them.',
      required: true,
    },
    {
      name: 'customizeColumns',
      type: '(baseColumns: BAIColumnsType<ResourcePolicyV2InList>) => BAIColumnsType<ResourcePolicyV2InList>',
      description:
        'Transforms the built-in column list before render, the hook for adding row actions, removing columns, or setting widths. Receives the columns in display order and must return the full list.',
    },
    {
      name: 'disableSorter',
      type: 'boolean',
      description:
        'Strips the `sorter` flag from every column, turning the table into a fixed-order view. Use it where the surrounding query cannot re-order.',
    },
    {
      name: 'onChangeOrder',
      type: "(order: 'name' | '-name' | 'createdAt' | '-createdAt' | null) => void",
      description:
        'Fired when the user sorts, with a key optionally prefixed by "-" for descending, or null when sorting is cleared. Convert it to the query `orderBy`; the table does not sort its own rows.',
    },
  ],
  examples: [
    {
      label: 'Policy list with row actions',
      code: `<BAIResourcePolicyV2Table
  resourcePoliciesFrgmt={data.adminResourcePolicies.items}
  loading={isRefetching}
  order={order}
  onChangeOrder={(nextOrder) =>
    onReload({
      ...queryRef.variables,
      orderBy: convertToV2OrderBy<ResourcePolicyOrderBy>(nextOrder),
      offset: 0,
    })
  }
  customizeColumns={(columns) =>
    _.map(columns, (column) =>
      column.key === 'name'
        ? {
            ...column,
            render: (name: string, record) => (
              <BAINameActionCell
                title={name}
                showActions="always"
                actions={rowActions(record)}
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
