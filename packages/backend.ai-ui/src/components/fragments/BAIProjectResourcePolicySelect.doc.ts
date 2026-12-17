import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIProjectResourcePolicySelect',
  displayName: 'BAI Project Resource Policy Select',
  category: 'Data Input',
  keywords: [
    'resource policy',
    'project policy',
    'quota',
    'select',
    'dropdown',
    'combobox',
    'relay',
  ],
  usage: {
    description:
      'The resource policy picker for project creation and settings forms (a user, a project and a domain take the same resource policy). BAIProjectResourcePolicySelectQuery fetches up to 100 `adminResourcePolicies` rows (superadmin, monitor) in one request with `orderBy: [{ name: ASC }]`, and turns each into an option whose label is the policy name and whose value is the policy `entityId` (UUID). The query is a useLazyLoadQuery call, so the control suspends on first render; put the Suspense boundary around the enclosing form item rather than the select, or the form loses its value/onChange binding. Everything else is BAISelect: value, onChange, placeholder, allowClear, disabled and the rest of BAISelectProps pass straight through, with options removed from the props type because the component always supplies it.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Wrap the surrounding form item in Suspense, not the select itself, so the form item keeps injecting value and onChange.',
      },
      {
        guidance: true,
        description:
          'Let a Form.Item or BAIFormItem own the value, since the emitted `entityId` is what the resource policy field of the mutation takes.',
      },
      {
        guidance: true,
        description:
          'Add a placeholder — the component supplies none, so an empty field would otherwise render blank.',
      },
      {
        guidance: false,
        description:
          'Expect the list to page: only the first 100 policies ordered by name are fetched.',
      },
      {
        guidance: false,
        description:
          'Sort or re-order the options at the call site — they arrive already ordered by policy name.',
      },
    ],
  },
  props: [
    {
      name: 'showSearch',
      type: 'boolean',
      description:
        'Whether the in-popup search box is shown. Enabled by the component and applied before the prop spread, so a call site can turn it off.',
      default: 'true',
    },
  ],
  examples: [
    {
      label: 'Resource policy field in the project settings form',
      code: `<Suspense fallback={<BAISkeleton variant="input" />}>
  <Form.Item
    label={t('comp:BAIProjectSettingModal.ProjectResourcePolicy')}
    name="resourcePolicyId"
  >
    <BAIProjectResourcePolicySelect />
  </Form.Item>
</Suspense>`,
    },
    {
      label: 'Standalone, with a placeholder and clear button',
      code: `<BAIProjectResourcePolicySelect
  allowClear
  style={{ width: 300 }}
  placeholder={t('resourcePolicy.SelectPolicy')}
  value={policyId}
  onChange={setPolicyId}
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
