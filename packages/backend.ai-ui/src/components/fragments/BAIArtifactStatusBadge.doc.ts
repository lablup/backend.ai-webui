import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIArtifactStatusBadge',
  displayName: 'BAI Artifact Status Badge',
  category: 'Feedback & Status',
  keywords: [
    'artifact',
    'revision',
    'status',
    'badge',
    'label',
    'state',
    'reservoir',
  ],
  usage: {
    description:
      'Renders the status of a single artifact revision as a neutral Astryx Badge — the status moves on its own as an import pipeline runs, so it is a Badge rather than a Token. It reads `BAIArtifactStatusBadgeFragment` on `ArtifactRevision`, which selects `state`, `desiredState` and `progress`, so the caller spreads that fragment on whichever revision node the cell shows. The `state` enum value is printed as-is — `SCANNED`, `PULLING`, `VERIFYING`, `NEEDS_APPROVAL`, `AVAILABLE`, `FAILED`, `REJECTED`, `CLEANING` — followed by the downloaded percent while `PULLING` and by `→ <desiredState>` while a request (`desiredState`) is not carried out yet — and the badge uses the `neutral` variant for every one of them, so status is conveyed by the word rather than by hue. It is the status cell of both BAIArtifactTable (on the latest revision) and BAIArtifactRevisionTable.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Spread `BAIArtifactStatusBadgeFragment` on the same revision node the row renders, so the badge re-renders from the store when a poll changes the state.',
      },
      {
        guidance: true,
        description:
          'Pass the artifact’s latest revision when showing status in an artifact-level list, which is what BAIArtifactTable does.',
      },
      {
        guidance: false,
        description:
          'Reach for it to convey severity — every status renders in the same neutral badge colour, so a failure needs its own affordance if it must stand out.',
      },
      {
        guidance: false,
        description:
          'Wrap it to localize or relabel the status; the enum value is rendered verbatim and a translated label belongs in a different component.',
      },
    ],
  },
  props: [
    {
      name: 'artifactRevisionFrgmt',
      type: 'BAIArtifactStatusBadgeFragment$key',
      description:
        'Fragment reference for the artifact revision whose `state`, `desiredState` and `progress` are displayed. It is also the state fragment a `nodes(ids)` poll reads.',
      required: true,
    },
  ],
  examples: [
    {
      label: 'Status column of a revision table',
      code: `{
  title: t('reservoir.Status'),
  key: 'status',
  render: (_, record) => (
    <BAIArtifactStatusBadge artifactRevisionFrgmt={record} />
  ),
}`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
