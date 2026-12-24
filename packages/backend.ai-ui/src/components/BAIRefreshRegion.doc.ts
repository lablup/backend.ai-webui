import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIRefreshRegion',
  displayName: 'BAI Refresh Region',
  category: 'Feedback & Status',
  keywords: ['refresh', 'stale', 'error', 'retry', 'region', 'relay'],
  usage: {
    description:
      'A part of the page that reports the failed background refreshes of its own queries, in place of the notice of the page. With `hidesOldContent` it also hides the children while their refresh is failed, for values that must not be shown old.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Set `hidesOldContent` around remaining resources, limits and permissions.',
      },
      {
        guidance: true,
        description:
          'Put it above the component that calls the query hook, not inside it.',
      },
      {
        guidance: false,
        description:
          'Wrap every card of a page: a failed server would then show one notice per card.',
      },
    ],
  },
  props: [
    {
      name: 'hidesOldContent',
      type: 'boolean',
      description:
        'Hides the children while a refresh is failed. They stay mounted, so a later refresh brings them back.',
    },
    {
      name: 'noticeStyle',
      type: 'React.CSSProperties',
      description: 'Style of the wrapper around the notice.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      description: 'The components whose queries belong to the region.',
    },
  ],
  examples: [
    {
      label: 'Remaining resources in a card',
      code: `<BAIRefreshRegion hidesOldContent>
  <MyResourcesInResourceGroup />
</BAIRefreshRegion>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
