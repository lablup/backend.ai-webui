import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIProjectTable',
  displayName: 'BAI Project Table',
  category: 'Table & List',
  keywords: [
    'project',
    'group',
    'table',
    'list',
    'admin',
    'resource policy',
    'domain',
  ],
  usage: {
    description:
      "The project list on the admin Projects page. It reads the plural `BAIProjectTableFragment` on `Project`, so the caller spreads that fragment on every project in its own query and passes the array as `projectFragment`. Sixteen columns are built internally — name, domain, description, created at, updated at, state badge, type token, the total resource slots of the resource policy rendered as resource chips (read-only), resource policy name, storage policy name, resource groups, container registry and registry namespace, copyable project ID, and integration name. Updated at and state are `defaultHidden`, so they only appear once the caller passes `tableSettings` and the user turns them on. Sorting is enabled on name, created at and updated at. The component holds no row actions of its own: the page composes edit / deactivate / activate / purge by overriding the `name` column's `render` through `customizeColumns`. Rows are keyed by node `id`, and everything except `dataSource`, `columns`, `rowKey` and `onChangeOrder` passes through to BAITable.",
    bestPractices: [
      {
        guidance: true,
        description:
          'Add per-row actions by overriding the `name` column inside `customizeColumns`, keeping the mutation logic in the app layer.',
      },
      {
        guidance: true,
        description:
          "Send the value from `onChangeOrder` straight to the server query and mirror it back through BAITable's `order`, since the table keeps no sort state of its own.",
      },
      {
        guidance: true,
        description:
          'Own pagination and row selection in the parent — the component renders whatever array it is given and resets nothing when the page changes.',
      },
      {
        guidance: false,
        description:
          'Expect a sort handle on every column; only name, created at and updated at declare one.',
      },
      {
        guidance: false,
        description:
          'Pass a connection or a page object — pass the `items` array of the `<X>Page`, since the fragment is plural.',
      },
    ],
  },
  props: [
    {
      name: 'projectFragment',
      type: 'BAIProjectTableFragment$key',
      description:
        'Plural fragment reference for the rows. Spread `BAIProjectTableFragment` on each `Project` and pass the array.',
      required: true,
    },
    {
      name: 'customizeColumns',
      type: '(baseColumns: BAIColumnsType<ProjectInList>) => BAIColumnsType<ProjectInList>',
      description:
        'Insert, filter, reorder or re-render the base columns. Its return value replaces the base array entirely; unset means the base columns are used.',
    },
    {
      name: 'onChangeOrder',
      type: "(order: 'name' | 'createdAt' | 'updatedAt' | '-name' | '-createdAt' | '-updatedAt' | null) => void",
      description:
        'Called with the new order string when the user sorts, or `null` when the sort is cleared. Only the columns that declare a sorter can produce a value.',
    },
  ],
  examples: [
    {
      label: 'Project list with row actions on the name column',
      code: `<BAIProjectTable
  projectFragment={adminProjects.items}
  loading={isPendingRefetch}
  order={queryParams.order}
  onChangeOrder={(order) => setQueryParams({ order })}
  customizeColumns={(columns) =>
    columns.map((col) =>
      col.key === 'name'
        ? {
            ...col,
            render: (_name: string, record: ProjectInList) => (
              <BAINameActionCell
                title={record.name}
                showActions="always"
                actions={buildProjectActions(record)}
              />
            ),
          }
        : col,
    )
  }
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
