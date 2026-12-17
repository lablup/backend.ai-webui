import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIScopedResourceGroupSelect',
  displayName: 'BAI Scoped Resource Group Select',
  category: 'Data Input',
  keywords: [
    'resource group',
    'scaling group',
    'select',
    'combobox',
    'paginated select',
    'relay',
    'scopedResourceGroups',
  ],
  usage: {
    description:
      'A resource group picker over `scopedResourceGroups`, built on BAIComplexSelect. It pages the scoped offset page twenty rows at a time, `orderBy: [{ name: ASC }]`, with a debounced `name: { iContains }` search, and a second `scopedResourceGroups` query resolves the names of the selected values through `entityId: { in }`, so it must sit inside a Suspense boundary. The value is the resource group `entityId` (UUID) and the label is its name. The caller passes `scope`: the current domain, project or user. The rest of BAIComplexSelectProps passes through.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Scope it to the projects the page shows (`{ projectIds: [...] }`), and to the current domain only when no project is chosen.',
      },
      {
        guidance: false,
        description:
          'Use it where a session is created; the launcher keeps the resource groups of the current project.',
      },
    ],
  },
  props: [
    {
      name: 'scope',
      type: 'ResourceGroupScope',
      required: true,
      description:
        'The resource groups to list: `{ domainIds }`, `{ projectIds }` or `{ userIds }` (UUID arrays), for example `useCurrentScope().domain`, `.project` or `.user`.',
    },
    {
      name: 'value',
      type: 'string | Array<string> | null',
      description:
        'Selected resource group `entityId`, or `entityId`s when multiple is set.',
    },
    {
      name: 'onChange',
      type: '(value: string | Array<string> | undefined) => void',
      description: 'Fired with the new `entityId`(s).',
    },
    {
      name: 'filter',
      type: 'BAIScopedResourceGroupSelectFilter',
      description:
        'Extra `ScopedResourceGroupFilter` object, combined with the search predicate.',
    },
    {
      name: 'multiple',
      type: 'boolean',
      description: 'Switches to multi-selection.',
      default: 'false',
    },
    {
      name: 'fetchKey',
      type: 'string',
      description:
        'A new value makes the next open fetch again instead of reusing a failed result.',
    },
  ],
  examples: [
    {
      label: 'Resource groups of the selected projects',
      code: `<BAIScopedResourceGroupSelect
  scope={{ projectIds }}
  multiple
  label={t('general.ResourceGroup')}
  isLabelHidden
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
