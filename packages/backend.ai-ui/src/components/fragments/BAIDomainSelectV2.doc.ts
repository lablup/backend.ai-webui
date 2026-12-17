import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIDomainSelectV2',
  displayName: 'BAI Domain Select V2',
  category: 'Data Input',
  keywords: ['domain', 'select', 'dropdown', 'picker', 'uuid', 'relay'],
  usage: {
    description:
      'The uuid-valued sibling of BAIDomainSelect: it shows the domain name but emits the domain `entityId` (UUID). It is self-fetching — no fragment reference or queryRef is passed in — but it runs a Relay `adminDomains` query (`state: { equals: READY }`, `orderBy: [{ name: ASC }]`, `limit: 100`) with `store-and-network`, so it must render under a RelayEnvironmentProvider and inside a Suspense boundary. That field is for superadmin and monitor only. Only `READY` domains are listed, in one request — there is no pagination or server-side search — and each option value is the node `entityId`. It is a thin wrapper over BAISelect: everything except the props below is passed straight through, and `options` is not accepted because the component owns them.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Choose between this component and BAIDomainSelect by what the API field takes (`entityId` or domain name), since the two emit different values.',
      },
      {
        guidance: true,
        description:
          'Store the emitted value as is; it is already the domain `entityId`, so decoding it again is wrong.',
      },
      {
        guidance: true,
        description:
          'Render it under Suspense — the query suspends on first render, and callers typically share one fallback with the alternative select.',
      },
      {
        guidance: false,
        description:
          'Use it on a form field whose API contract is the domain name; that field wants BAIDomainSelect.',
      },
    ],
  },
  props: [
    {
      name: 'value',
      type: 'string',
      description:
        'Selected domain `entityId` (UUID). Uncontrolled use through `defaultValue` is supported by useControllableValue.',
    },
    {
      name: 'onChange',
      type: '(value: any, option?: any) => void',
      description:
        'Fired with the selected domain `entityId` and the matching option, forwarded from BAISelect.',
    },
    {
      name: 'placeholder',
      type: 'ReactNode',
      description:
        'Empty-state text on the trigger. Defaults to the same translated "Select domain" string BAIDomainSelect uses; passing a value replaces it.',
    },
  ],
  examples: [
    {
      label: 'Domain scope picker',
      code: `<Suspense fallback={fallback}>
  <BAIDomainSelectV2 {...domainSelectProps} />
</Suspense>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
