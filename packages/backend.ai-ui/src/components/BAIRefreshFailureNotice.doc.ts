import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIRefreshFailureNotice',
  displayName: 'BAI Refresh Failure Notice',
  category: 'Feedback & Status',
  keywords: ['refresh', 'stale', 'error', 'retry', 'banner', 'relay'],
  usage: {
    description:
      'Says that a background refresh failed and that the previous content is shown, with a button that requests every failed query again. It renders nothing while no refresh is failed. The main layout renders one for the page.',
    bestPractices: [
      {
        guidance: true,
        description: 'Leave the notice of the page to the main layout.',
      },
      {
        guidance: true,
        description:
          'Render it with `isContentHidden` in place of a remaining amount or a limit while `useIsRefreshFailed` is true for its query.',
      },
      {
        guidance: false,
        description:
          'Render one per card: a failed server would then fill the page with notices.',
      },
    ],
  },
  props: [
    {
      name: 'isContentHidden',
      type: 'boolean',
      description:
        'Set where the notice stands in place of hidden content, so the text does not mention previous content.',
    },
    {
      name: 'title',
      type: 'string',
      description:
        'Replaces the default text, for example with what could not be checked.',
    },
    {
      name: 'style',
      type: 'React.CSSProperties',
      description: 'Style of the wrapper around the banner.',
    },
  ],
  examples: [
    {
      label: 'Notice of the page',
      code: `<BAIRefreshFailureNotice />
<Outlet />`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
