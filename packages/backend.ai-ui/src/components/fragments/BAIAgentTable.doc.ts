import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIAgentTable',
  displayName: 'BAI Agent Table',
  category: 'Table & List',
  keywords: ['agent', 'table', 'resource', 'allocation', 'cluster'],
  usage: {
    description:
      'The agent list on the admin Agents page. It reads the plural `BAIAgentTableFragment` on `Agent`, so the caller spreads that fragment on every agent in its own query and passes the resulting array as `agentsFragment`. Nine columns are built internally — name / endpoint, region, architecture, version, start time with a live "running for" badge, lost time, per-slot allocation bars (`used` over `capacity` of each resource slot), resource group, status badges and version tokens, and schedulable — and every cell that parses a JSON field (`computePlugins`) or a slot quantity sits behind an error boundary that degrades to a single warning icon instead of failing the page. Version and lost time are `defaultHidden`; the user opts into them through the table column settings. The agent has no lost time field, so the lost time column reads the `lostAtByAgentId` prop that the caller fills from the transition history. Two columns carry a sorter — name and start time (`firstContactAt`) — the keys of the v2 `AgentOrderBy` input; the other columns render but cannot be sorted. It needs a connected BAI client and the resource-slot metadata provider above it, since unit labels and elapsed time come from there. Everything except `dataSource`, `columns` and `onChangeOrder` passes through to BAITable.',
    bestPractices: [
      {
        guidance: true,
        description:
          "Drive the query order from `onChangeOrder`, which hands back one of the sortable keys optionally prefixed with `-`, and feed the current value back through BAITable's `order` prop.",
      },
      {
        guidance: true,
        description:
          'Use `customizeColumns` to reorder, drop or re-render columns — it receives the base array and its return value is used verbatim.',
      },
      {
        guidance: true,
        description:
          'Render the table inside the resource-slot and client providers, because the allocation cell and the start time column read display units, human-readable slot names and elapsed time from them.',
      },
      {
        guidance: false,
        description:
          'Mutate the array handed to `customizeColumns`; build and return a new array from its entries.',
      },
      {
        guidance: false,
        description:
          'Pick columns out of `customizeColumns` by position (`baseColumns[0]`, `baseColumns.slice(3)`) — match on `column.key` instead. The base list grows, so an index slice silently drops whichever column moved into the gap.',
      },
    ],
  },
  props: [
    {
      name: 'agentsFragment',
      type: 'BAIAgentTableFragment$key',
      description:
        'Plural fragment reference for the rows. Spread `BAIAgentTableFragment` on each `Agent` and pass the array; rows are keyed by the node `id`.',
      required: true,
    },
    {
      name: 'onClickAgentName',
      type: '(agent: AgentInList) => void',
      description:
        'Called with the clicked row when set. Providing it is what turns the agent name cell into a link — without it the name renders as plain text and nothing is clickable.',
    },
    {
      name: 'onChangeOrder',
      type: '(order: (typeof availableAgentSorterValues)[number] | undefined) => void',
      description:
        'Called when the user changes sorting, with the order string to send to the server; clearing the sort passes a null-ish value. The value is one of `availableAgentSorterKeys` (`name`, `firstContactAt`), optionally prefixed with `-` for descending. Only the two sortable columns can trigger it.',
    },
    {
      name: 'customizeColumns',
      type: '(baseColumns: BAIColumnType<AgentInList>[]) => BAIColumnType<AgentInList>[]',
      description:
        'Transforms the built-in column list before it reaches the table. Left unset, the base columns are used as-is.',
    },
    {
      name: 'lostAtByAgentId',
      type: 'Readonly<Record<string, string | null | undefined>>',
      description:
        'The time of the latest `lost` observation of each agent, keyed by the agent `entityId`. The Lost At column prints `-` for an agent without an entry.',
    },
  ],
  examples: [
    {
      label:
        'Agent list with a replaced region column (match by key, never by index)',
      code: `<BAIAgentTable
  resizable
  agentsFragment={adminAgents.items}
  onClickAgentName={(agent) => setCurrentAgentInfo(agent)}
  customizeColumns={(baseColumns) =>
    _.map(baseColumns, (column) =>
      column.key === 'region' ? regionColumn : column,
    )
  }
  order={order}
  onChangeOrder={(order) => setOrder(order)}
  loading={isPendingRefetch}
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
