import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAISchedulingHistoryNodes',
  displayName: 'BAI Scheduling History Nodes',
  category: 'Table & List',
  keywords: [
    'scheduling',
    'history',
    'session',
    'table',
    'timeline',
    'phase',
    'transition',
  ],
  usage: {
    description:
      'The presentational table of a transition history (session, deployment or replica). It reads the plural Relay fragment `BAISchedulingHistoryNodesFragment` on `TransitionHistory`, so the caller spreads that fragment on each history node in its own query and passes the resulting array as `schedulingHistoryFrgmt`; null and undefined entries are dropped and rows are keyed by `id`. Eleven columns are built internally — updated, created, category, phase, result (a BAISchedulingResultBadge), from-state, to-state, attempts, error code, message (line breaks preserved, cell capped at 500px) and actor — and the component holds no filter, pagination or sort state of its own; the server returns the rows newest first. It renders BAITable, so every BAITable prop except `dataSource`, `columns` and `onChangeOrder` passes straight through.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Drive `loading`, `pagination` and `tableSettings` from the query orchestrator that fetched the histories, since this component keeps none of that state.',
      },
      {
        guidance: true,
        description:
          'Add or reorder a column through `customizeColumns`, building a new array from the base columns the callback receives.',
      },
      {
        guidance: false,
        description:
          'Mutate the array handed to `customizeColumns`; return a newly built array instead.',
      },
    ],
  },
  props: [
    {
      name: 'schedulingHistoryFrgmt',
      type: 'BAISchedulingHistoryNodesFragment$key',
      description:
        'Plural fragment reference on `TransitionHistory` — the rows, in the order given. Null and undefined entries are filtered out before rendering.',
      required: true,
    },
    {
      name: 'customizeColumns',
      type: '(baseColumns: BAIColumnsType<SchedulingHistoryNodeInList>) => BAIColumnsType<SchedulingHistoryNodeInList>',
      description:
        'Transforms the eleven base columns into the final column set — reorder, drop, or splice in a column. Left unset, the base columns are used as-is.',
    },
  ],
  examples: [
    {
      label: 'Rows from a scheduling-history query',
      code: `<BAISchedulingHistoryNodes
  resizable
  loading={deferredFetchKey !== fetchKey}
  schedulingHistoryFrgmt={data.scopedTransitionHistories.items}
  pagination={{
    current: tablePaginationOption.current,
    pageSize: tablePaginationOption.pageSize,
    total: data.scopedTransitionHistories.totalCount,
    onChange: (current, pageSize) =>
      setTablePaginationOption({ current, pageSize }),
  }}
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
