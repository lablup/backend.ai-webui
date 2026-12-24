import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIRefreshFailureNotice',
  displayName: 'BAI Refresh Failure Notice',
  category: 'Feedback & Status',
  keywords: ['refresh', 'stale', 'error', 'retry', 'banner', 'relay'],
  usage: {
    description:
      'Says that a background refresh failed and that the previous content is shown, with a button that requests it again. It renders nothing while no refresh is failed. The main layout renders one for the page; BAIModal, BAIDrawer and BAIRefreshRegion render their own.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Leave it to the main layout, BAIModal and BAIDrawer. Use BAIRefreshRegion when a part of a page needs its own notice.',
      },
      {
        guidance: false,
        description:
          'Render a second one without `region` on a page: both would show the same failures.',
      },
    ],
  },
  props: [
    {
      name: 'region',
      type: 'object | null',
      description:
        'The region it speaks for. Omitted, it speaks for every query outside a region.',
    },
    {
      name: 'isContentHidden',
      type: 'boolean',
      description:
        'Set when the region hides its old content, so the text does not mention previous content.',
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
