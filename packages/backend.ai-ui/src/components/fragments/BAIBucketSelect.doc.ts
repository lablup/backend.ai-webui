import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIBucketSelect',
  displayName: 'BAI Bucket Select',
  category: 'Data Input',
  keywords: [
    'bucket',
    'namespace',
    'object storage',
    'select',
    'dropdown',
    'picker',
    'relay',
  ],
  usage: {
    description:
      'Picks a bucket (a storage namespace) of one object storage from the `adminStorageNamespaces` offset page (superadmin, monitor). It is self-fetching — no fragment reference or queryRef is passed in — but it issues its own Relay query, so it must render under a RelayEnvironmentProvider and inside a Suspense boundary; `objectStorageId` is required and is the artifact storage `entityId` sent as `artifactStorageId: { equals }`. The list is 10 rows per page, ordered by `orderBy: [{ namespace: ASC }]`, extended as the popup is scrolled to the bottom, and typing in the search box refetches with a debounced `namespace: { iContains }` filter. There is no separate label-lookup query, so a selected value whose page has not been loaded shows its own `entityId` as the trigger label. The value is the storage namespace `entityId` (UUID); the label is its namespace. Every prop not listed below is passed through to BAIComplexSelect, whose `label` prop is required.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Render it only once an object storage has been chosen, and remount or clear the value when `objectStorageId` changes — a bucket from another storage will not be listed.',
      },
      {
        guidance: true,
        description:
          'Reload the list after creating a bucket by threading a new `fetchKey` string, since this component exposes no imperative refetch handle.',
      },
      {
        guidance: true,
        description:
          'Keep the popup list short enough to reach the selected bucket by scrolling, because the trigger label of an unloaded selection falls back to the `entityId`.',
      },
      {
        guidance: false,
        description:
          'Expect a selected bucket to show its namespace once the list has paged or been filtered past it: there is no label-lookup query, so the trigger falls back to the `entityId`.',
      },
      {
        guidance: false,
        description:
          'Convert the emitted value before storing it — it is already the namespace `entityId` UUID.',
      },
    ],
  },
  props: [
    {
      name: 'objectStorageId',
      type: 'string',
      description:
        'Artifact storage `entityId` (UUID) whose namespaces are listed. Required; it is sent as `artifactStorageId: { equals }` in the filter.',
      required: true,
    },
    {
      name: 'fetchKey',
      type: 'string',
      description:
        'Relay fetch key for the list query. Change it to force a reload — this is the only refresh path, as no ref handle is exposed.',
    },
    {
      name: 'value',
      type: 'string | Array<string> | null',
      description:
        'Selected storage namespace `entityId`(s). An array when `multiple` is set, a single string otherwise. Labels resolve only for rows present in the already-loaded pages; anything else echoes the `entityId`.',
    },
    {
      name: 'onChange',
      type: '(value: string | Array<string> | undefined) => void',
      description:
        'Fired with the new selection — an array of `entityId`s in multiple mode, one `entityId` otherwise. No matching option object is passed.',
    },
    {
      name: 'multiple',
      type: 'boolean',
      description:
        'Switches the control to multi-select, which also switches `value` and `onChange` to their array form.',
      default: 'false',
    },
    {
      name: 'isLoading',
      type: 'boolean',
      description:
        'Forces the trigger spinner on. It is ORed with the component’s own pending states (a deferred selection, an unsettled search string), so passing `false` does not hide those.',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      description:
        'Reports popup open/close. The component also consumes it to flip the query between `network-only` while open and `store-only` while closed.',
    },
  ],
  examples: [
    {
      label: 'Bucket picker for a selected object storage',
      code: `<Suspense fallback={fallback}>
  <BAIBucketSelect
    label={t('data.Bucket')}
    objectStorageId={objectStorageId}
    fetchKey={fetchKey}
    value={bucketId}
    onChange={(value) => setBucketId(value as string | undefined)}
  />
</Suspense>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
