import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIAdminResourceGroupSelect',
  displayName: 'BAI Admin Resource Group Select',
  category: 'Data Input',
  keywords: [
    'resource group',
    'scaling group',
    'select',
    'dropdown',
    'picker',
    'admin',
    'paginated',
  ],
  usage: {
    description:
      'Admin-scoped picker for a resource group (scaling group), built on BAIComplexSelect. It owns its data: an `adminResourceGroups` offset page query (10 rows at a time, `orderBy: [{ name: ASC }]`, extended by `loadNext` when the popup scrolls to the bottom, refetched with a debounced `name: { iContains }` filter as the user types) plus a second query that resolves the names of the selected values through `entityId: { in }`, which keeps the trigger readable once paging has moved past the chosen row. The emitted value is the resource group `entityId` (UUID), as `string`, or `string[]` in `multiple` mode; the label is the group name. Both queries use `useLazyLoadQuery`, so render it inside a Suspense boundary. `label` is required by BAIComplexSelect, and every prop not listed below is forwarded to it — except `options`, `value`, `onChange`, `searchValue`, `onSearch` and `total`, which this wrapper owns and omits from its props type.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Render it inside a Suspense boundary; the page query and the selected-name query both suspend on first load.',
      },
      {
        guidance: true,
        description:
          'Give it a `label` even where a Form.Item already prints one, and add `isLabelHidden` — the Astryx field takes its accessible name from that prop.',
      },
      {
        guidance: true,
        description:
          'Narrow the list with `filter` (an `AdminResourceGroupFilter` object); it is combined with the search term rather than replacing it.',
      },
      {
        guidance: false,
        description:
          'Reach for it on non-admin surfaces where only the groups a project may use should be listed — BAIScopedResourceGroupSelect is the scope-limited picker.',
      },
      {
        guidance: false,
        description:
          'Pass the group name where an `entityId` is expected: the emitted value is the UUID, not the name.',
      },
    ],
  },
  props: [
    {
      name: 'value',
      type: 'string | Array<string> | null',
      description:
        'Controlled selection as the resource group `entityId`, or an array of UUIDs in `multiple` mode. A second query resolves the names, so a value outside the loaded pages still displays correctly.',
    },
    {
      name: 'onChange',
      type: '(value: string | Array<string> | undefined) => void',
      description:
        'Fired with the chosen resource group `entityId`, or the array of UUIDs in `multiple` mode. It passes no second option argument.',
    },
    {
      name: 'filter',
      type: 'AdminResourceGroupFilter',
      description:
        'Extra filter object combined with the search term in the page query.',
    },
    {
      name: 'multiple',
      type: 'boolean',
      description:
        'Switches to multi-selection: `value` and the `onChange` payload become arrays, and the trigger lists the selected names.',
      default: 'false',
    },
    {
      name: 'isLoading',
      type: 'boolean',
      description:
        'External pending state, OR-ed with the internal ones — a deferred value catching up, a search term still debouncing, or the popup opening.',
    },
    {
      name: 'open',
      type: 'boolean',
      description:
        'Controlled popup open state. It also drives the page query fetch policy: `network-only` while open, `store-only` while closed.',
    },
    {
      name: 'defaultOpen',
      type: 'boolean',
      description:
        'Initial popup open state for the uncontrolled case, paired with `onOpenChange`.',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      description: 'Reports popup open and close.',
    },
    {
      name: 'placeholder',
      type: 'string',
      description:
        'Trigger text while nothing is selected. Defaults to the BUI-localized resource group placeholder; a value passed here replaces it.',
    },
  ],
  examples: [
    {
      label: 'Scope picker',
      code: `<Suspense fallback={<BAISkeleton variant="input" />}>
  <BAIAdminResourceGroupSelect
    label={t('rbac.ScopeId')}
    isLabelHidden
    value={scopeId}
    onChange={(value) => setScopeId(value as string | undefined)}
  />
</Suspense>`,
    },
    {
      label: 'Inside a form item',
      code: `<BAIFormItem name="resourceGroupId" label={t('agent.ResourceGroup')} required>
  <Suspense fallback={<BAISkeleton variant="input" />}>
    <BAIAdminResourceGroupSelect
      label={t('agent.ResourceGroup')}
      isLabelHidden
    />
  </Suspense>
</BAIFormItem>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
