import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIImportArtifactModal',
  displayName: 'BAI Import Artifact Modal',
  category: 'Overlay',
  keywords: [
    'artifact',
    'import',
    'pull',
    'download',
    'revision',
    'version',
    'reservoir',
    'modal',
  ],
  usage: {
    description:
      'Confirmation modal for pulling artifact revisions into the local reservoir, used from both the Reservoir list and the artifact detail page. It reads two fragments the caller must spread: `BAIImportArtifactModalArtifactFragment` on the single `Artifact` (whose `id` and `name` are `@required(action: THROW)`, and which also spreads `BAIArtifactDescriptionsFragment` for the summary above the table) and the plural `BAIImportArtifactModalArtifactRevisionFragment` on the selected `ArtifactRevision` rows. Only revisions in state `SCANNED` can be pulled: the table lists just those, and a BAIAlert appears when the selection contained others, naming how many were excluded. Confirming runs `partialBulkImportArtifactRevision`, which only requests the import: the answer carries each revision with its new `desiredState` and the worker pulls it later. A revision the server refused is reported as an error message and left out. `onOk` receives the revisions whose import was requested, each carrying the revision Relay `id` as `revisionId`, its `version` and the artifact’s `entityId` and name — for the caller to poll and turn into progress notifications. Remaining props are spread onto BAIModal last, so a caller-supplied `title` or `okText` wins.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Poll each revision handed to `onOk` until it reaches a settled state and show it as a background-task notification; the mutation only requests the pull, it does not wait for it.',
      },
      {
        guidance: true,
        description:
          'Gate the open state on both an artifact and a non-empty revision selection, and clear the selection in `onOk` so the modal closes once the pull is queued.',
      },
      {
        guidance: false,
        description:
          'Filter the selection down to `SCANNED` before passing it — the modal needs the rest to count and report the exclusions in its alert.',
      },
    ],
  },
  props: [
    {
      name: 'selectedArtifactFrgmt',
      type: 'BAIImportArtifactModalArtifactFragment$key | null',
      description:
        'Fragment reference for the artifact being pulled from. It feeds the BAIArtifactDescriptions summary and supplies the `entityId` and name attached to each task reported through `onOk`; when `null`, the summary is omitted and those fields fall back to empty strings.',
      required: true,
    },
    {
      name: 'selectedArtifactRevisionFrgmt',
      type: 'BAIImportArtifactModalArtifactRevisionFragment$key',
      description:
        'Plural fragment reference for the selected revisions, selecting `id`, `fieldId`, `version`, `sizeBytes` and `state`. Only the `SCANNED` entries are listed in the table and sent to `partialBulkImportArtifactRevision`.',
      required: true,
    },
    {
      name: 'onOk',
      type: '(e: React.MouseEvent<HTMLElement>, tasks: { revisionId: string; version: string; artifact: { id: string; name: string } }[]) => void',
      description:
        'Called after `partialBulkImportArtifactRevision` answers with at least one revision, with the revisions whose import was requested. Not called when every revision failed. Required.',
      required: true,
    },
    {
      name: 'onCancel',
      type: "NonNullable<BAIModalProps['onCancel']>",
      description:
        'Called when the user dismisses the modal. Required, because the caller owns the open state that the selection derives from.',
      required: true,
    },
  ],
  examples: [
    {
      label: 'Pulling revisions and tracking each one as a notification',
      code: `<BAIImportArtifactModal
  selectedArtifactFrgmt={artifact ?? null}
  selectedArtifactRevisionFrgmt={selectedRevisions}
  open={!!artifact && !_.isEmpty(selectedRevisions)}
  onOk={(_e, tasks) => {
    setSelectedRevisions([]);
    tasks.forEach((task) => {
      upsertNotification({
        message: t('reservoirPage.PullingArtifact', {
          name: task.artifact.name,
          version: task.version,
        }),
        type: 'info',
        open: true,
        duration: 0,
        backgroundTask: {
          status: 'pending',
          promise: waitForArtifactRevision(environment, task.revisionId),
          percent: 0,
        },
      });
    });
  }}
  onCancel={() => setSelectedRevisions([])}
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
