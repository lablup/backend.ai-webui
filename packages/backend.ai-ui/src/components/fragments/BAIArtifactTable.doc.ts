import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIArtifactTable',
  displayName: 'BAI Artifact Table',
  category: 'Table & List',
  keywords: [
    'artifact',
    'reservoir',
    'table',
    'list',
    'grid',
    'registry',
    'model store',
  ],
  usage: {
    description:
      'The artifact list of the Reservoir page. It reads the plural fragment `BAIArtifactTableArtifactFragment` on `Artifact`, so the caller passes an ARRAY of artifact nodes (spread the fragment on the items of the `adminArtifacts` page before handing it over). The fragment already pulls the latest revision, the type token and the status badge, so no extra selection is needed at the call site. Columns are fixed and built internally: name with description and BAIArtifactTypeToken, a state control (Deactivate when `READY`, Activate when `DELETED`, nothing otherwise), latest version with BAIArtifactStatusBadge and a pull button shown only while that revision is `SCANNED`, size, scanned and updated relative times, plus type, registry and source columns that ship hidden by default. Name, type, scanned and updated carry server-side sorters whose emitted order strings are fields of `ArtifactOrderBy` (`name`, `scannedAt`, …), so the page converts the order string with `convertToV2OrderBy` and feeds it back through `order`. The source column shows `sourceRegistryType`, or the type of the artifact’s own registry when it has none, and links it to the registry `url` only in the second case. Everything except `dataSource`, `columns`, `rowKey`, `onChangeOrder` and `disableSorter` passes through to BAITable — loading, `order`, pagination, rowSelection, onRow and the rest. `onChangeOrder` is consumed and re-emitted narrowed to `availableArtifactSorterValues`, and `disableSorter` is consumed to strip the sorters from the column set; neither reaches BAITable as given.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Resolve the three callbacks against the same connection you fed the fragment from — each one receives an id, and the page looks the node back up to open the matching modal.',
      },
      {
        guidance: true,
        description:
          'Drive `loading` from the deferred-variables comparison so the table dims while a filter or page change is in flight rather than unmounting.',
      },
      {
        guidance: true,
        description:
          'Copy the artifact array before sorting or reversing it — the fragment data is frozen in the Relay store and the table renders it in the order given.',
      },
      {
        guidance: true,
        description:
          'Wire `order` and `onChangeOrder` together — the table is order-controlled, so a sorter click without `onChangeOrder` changes nothing. Persist the order string (one of `availableArtifactSorterValues`) in the URL and convert it with `convertToOrderBy`.',
      },
      {
        guidance: false,
        description:
          'Pass `columns` or `rowKey`; they are omitted from the props type because the component owns the column set and keys rows by artifact id.',
      },
      {
        guidance: false,
        description:
          'Assume the pull button is present on every row — it renders only when the latest revision state is `SCANNED`, and it is disabled while the artifact state is not `READY`.',
      },
    ],
  },
  props: [
    {
      name: 'artifactFragment',
      type: 'BAIArtifactTableArtifactFragment$key',
      description:
        'Plural Relay fragment reference — an array of `Artifact` nodes. Nulls are filtered out before rendering, so an empty array renders the table with its empty state.',
      required: true,
    },
    {
      name: 'onClickPull',
      type: '(artifactId: string, revisionId: string) => void',
      description:
        'Called with the artifact id and its latest revision id when the pull button in the latest-version column is clicked. Open the import modal here; the component itself performs no mutation.',
      required: true,
    },
    {
      name: 'onClickDelete',
      type: '(artifactId: string) => void',
      description:
        'Called with the artifact id when the Deactivate control is clicked, which is rendered only for rows whose state is `READY`.',
      required: true,
    },
    {
      name: 'onClickRestore',
      type: '(artifactId: string) => void',
      description:
        'Called with the artifact id when the Activate control is clicked, which is rendered only for rows whose state is `DELETED`.',
      required: true,
    },
    {
      name: 'onChangeOrder',
      type: '(order: (typeof availableArtifactSorterValues)[number] | null) => void',
      description:
        'Called with the new order string (`name`, `-updatedAt`, …) when a sortable header is clicked, and with `null` when sorting is cleared. Convert it with `convertToOrderBy` and feed the result back as the query `orderBy`.',
      required: false,
    },
    {
      name: 'disableSorter',
      type: 'boolean',
      description:
        'Strips every column sorter, for a call site that renders an unsorted artifact list (an embedded preview, a fixed-order selection list).',
      required: false,
    },
  ],
  examples: [
    {
      label: 'Reservoir artifact list',
      code: `<BAIArtifactTable
  artifactFragment={filterOutEmpty(artifacts?.edges.map((e) => e?.node) ?? [])}
  loading={deferredQueryVariables !== queryVariables}
  order={queryParams.order}
  onChangeOrder={(order) => {
    setQuery({ order: order ?? null });
    setTablePaginationOption({ current: 1 });
  }}
  onClickPull={(artifactId, revisionId) => openImportModal(artifactId, revisionId)}
  onClickDelete={(artifactId) => openDeactivateModal(artifactId)}
  onClickRestore={(artifactId) => openActivateModal(artifactId)}
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
