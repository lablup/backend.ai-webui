import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIModelDeploymentNodes',
  displayName: 'BAI Model Deployment Nodes',
  category: 'Table & List',
  keywords: [
    'deployment',
    'model service',
    'inference',
    'endpoint',
    'replica',
    'table',
    'list',
  ],
  usage: {
    description:
      'The model-deployment list table shared by the user and admin deployment pages. It reads the plural Relay fragment `BAIModelDeploymentNodesFragment` on `Deployment`, so the caller spreads that fragment on each deployment node in its own query and passes the array as `deploymentsFrgmt`; the fragment also pulls `BAIDeploymentOwnerInfo_deployment`, so that child component is fed from the same record. Seventeen columns are built internally — name, revision number, state, replica summary, model and created-at are visible by default, and the remaining eleven, plus a Labels column (hidden unless `showLabelsByDefault`) (replicas, deployment id, project, domain, resource group, current revision id, open-to-public, endpoint URL, strategy type, owner, updated-at) ship as `defaultHidden` so a surface opts into them through table settings. Rows are keyed by `id`, resizing is on and size is "small"; every BAITable prop except `dataSource`, `columns` and `onChangeOrder` passes through.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Narrow the column set with `customizeColumns` when a page should not expose admin-only keys such as owner, project or domain.',
      },
      {
        guidance: true,
        description:
          'Pass the `onChangeOrder` value to `convertToV2OrderBy`; the sortable keys (`name`, `state`, `createdAt`, `updatedAt`) are the keys of the v2 `DeploymentOrderBy` input.',
      },
      {
        guidance: true,
        description:
          'Persist column visibility through `tableSettings`, because most columns start hidden and the component keeps no settings state.',
      },
      {
        guidance: false,
        description:
          'Expect a sort on the project, domain, resource group or replica columns — only `name`, `state`, `createdAt` and `updatedAt` are sortable.',
      },
      {
        guidance: false,
        description:
          'Rely on the project name always rendering; when `project` is unreadable the cell falls back to the project id alone.',
      },
    ],
  },
  props: [
    {
      name: 'deploymentsFrgmt',
      type: 'BAIModelDeploymentNodesFragment$key',
      description:
        'Plural fragment reference on `Deployment` — the rows, in the order given. Null and undefined entries are filtered out before rendering.',
      required: true,
    },
    {
      name: 'modelDeploymentsFrgmt',
      type: 'BAIModelDeploymentNodes_modelDeployments$key',
      description:
        'Plural fragment reference on `ModelDeployment`, matched to the rows by `entityId`. Adds the runtime variant column and reads the model column from the current model revision; without it that column shows `-`.',
    },
    {
      name: 'showImageColumns',
      type: 'boolean',
      description:
        'Adds the image and port columns of the current revision. Spread the row fragment with `@arguments(withImage: true)`.',
      default: 'false',
    },
    {
      name: 'customizeColumns',
      type: '(baseColumns: BAIColumnsType<ModelDeploymentNodeInList>) => BAIColumnsType<ModelDeploymentNodeInList>',
      description:
        'Transforms the base columns into the final column set — filter out admin-only keys, reorder, or splice in an action column. Left unset, the base columns are used as-is.',
    },
    {
      name: 'withDetails',
      type: 'boolean (fragment argument)',
      description:
        'Argument of `BAIModelDeploymentNodesFragment`, default true. Pass `false` (`...BAIModelDeploymentNodesFragment @arguments(withDetails: false)`) to skip the project, domain, URL, strategy, current revision, labels and owner that only the optional columns read.',
    },
    {
      name: 'onEditLabels',
      type: '(deployment: ModelDeploymentNodeInList) => void',
      description: 'Adds "Edit labels" to the Labels column’s hover actions.',
    },
    {
      name: 'onLabelClick',
      type: '(label: BAIEntityLabel) => void',
      description: 'Called with the clicked label token of the Labels column.',
    },
    {
      name: 'showLabelsByDefault',
      type: 'boolean',
      description:
        'Shows the Labels column at the start; otherwise it starts hidden and is revealed from the column settings. The column exists only when `useIsLabelableEntityType("deployment")` is true.',
      default: 'false',
    },
    {
      name: 'disableSorter',
      type: 'boolean',
      description:
        'Strips the `sorter` flag from every base column, making the headers non-sortable — use it where sorting is not wired to the query.',
    },
    {
      name: 'onChangeOrder',
      type: '(order: (typeof availableDeploymentSorterValues)[number] | null) => void',
      description:
        'Called with the active sort key ("name", "state", "createdAt", "updatedAt", or their "-" prefixed descending form), or null when sorting is cleared. The created-at column starts sorted descending.',
    },
  ],
  examples: [
    {
      label: 'Deployment list page with a reduced column set',
      code: `<BAIModelDeploymentNodes
  deploymentsFrgmt={deploymentNodes}
  loading={isPending}
  order={queryParams.order}
  onChangeOrder={(order) => {
    setQueryParams({ order: (order as DeploymentOrderValue) ?? null });
  }}
  tableSettings={{
    columnOverrides,
    onColumnOverridesChange: setColumnOverrides,
  }}
  customizeColumns={(base) =>
    base.filter((column) => allowedKeys.includes(column.key as string))
  }
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
