import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIProjectBulkEditModal',
  displayName: 'BAI Project Bulk Edit Modal',
  category: 'Overlay',
  keywords: [
    'project',
    'group',
    'bulk edit',
    'batch',
    'resource policy',
    'modal',
  ],
  usage: {
    description:
      'Modal that applies one project resource policy to several projects at once. It reads the plural fragment `BAIProjectBulkEditModalFragment` on `GroupNode` (`name`, `row_id`), so the caller spreads that fragment on the project nodes in its list query and passes the selected array as `selectedProjectFragments`. The body lists the affected project names in an info alert and offers a single field, backed by BAIProjectResourcePolicySelect inside a Suspense boundary. Confirming validates the form and fires one `modify_group` mutation per selected `row_id`, calling `onOk` only when every mutation has SUCCEEDED. When one is refused (`ok: false`) or fails, the modal waits for the rest, shows the reasons as error messages, skips `onOk` and stays open with the input; cancelling then also calls `onCancelAfterPartialSave` with the projects that were saved. Remaining props go to BAIModal, but `title`, `okText` and `confirmLoading` are applied after the spread and cannot be overridden.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Spread `...BAIProjectBulkEditModalFragment` on the `GroupNode` in the list query and keep the selected rows in state, passing that array straight to `selectedProjectFragments`.',
      },
      {
        guidance: true,
        description:
          'Refetch the project list and clear the selection in `onOk` — the mutation returns only `ok`, so nothing the table shows is updated on its own.',
      },
      {
        guidance: true,
        description:
          'Keep the selection non-empty while the modal is open; with an empty array the alert lists nothing and confirming issues no mutation at all.',
      },
      {
        guidance: false,
        description:
          'Assume `onOk` runs no matter what: after a single failed mutation it never fires, so refetch in `onCancelAfterPartialSave` too, or the projects that did update keep their old values in the list.',
      },
      {
        guidance: false,
        description:
          'Reach for it to change anything other than the resource policy; the mutation sends only `resource_policy`, and any other field would be silently dropped.',
      },
    ],
  },
  props: [
    {
      name: 'selectedProjectFragments',
      type: 'BAIProjectBulkEditModalFragment$key',
      description:
        'Plural fragment reference for the projects to update. Their `name` drives the info alert and their `row_id` becomes the `gid` of each mutation; entries without a `row_id` are skipped.',
      required: true,
    },
    {
      name: 'onOk',
      type: '(e: React.MouseEvent<HTMLButtonElement>) => void',
      description:
        'Called only when every `modify_group` mutation answered `ok: true`. Close the modal, clear the selection and refetch here; after a partial failure the modal stays open and `onCancelAfterPartialSave` covers the saved ones.',
    },
    {
      name: 'onCancelAfterPartialSave',
      type: '(savedProjectIds: string[]) => void',
      description:
        'Called right after `onCancel` when a save went through for some projects only, with the `row_id`s that were saved. Refetch and drop those projects from the selection here.',
    },
    {
      name: 'title',
      type: 'React.ReactNode',
      description:
        'Accepted and ignored — the modal sets its own translated "update multiple projects" title after spreading the rest of the props.',
    },
    {
      name: 'okText',
      type: 'React.ReactNode',
      description:
        'Accepted and ignored — the confirm button is always labelled with the shared "Save" string.',
    },
    {
      name: 'confirmLoading',
      type: 'boolean',
      description:
        'Accepted and ignored — the confirm button’s pending state is driven by the modal’s own saving flag, which stays on until all mutations settle.',
    },
  ],
  examples: [
    {
      label: 'Bulk edit from a project table selection',
      code: `<BAIProjectBulkEditModal
  open={openBulkEditModal}
  selectedProjectFragments={selectedProjectList}
  onOk={() => {
    updateFetchKey();
    setOpenBulkEditModal(false);
    setSelectedProjectList([]);
  }}
  onCancelAfterPartialSave={(savedProjectIds) => {
    updateFetchKey();
    setSelectedProjectList((prev) =>
      prev.filter(({ row_id }) => !savedProjectIds.includes(row_id ?? '')),
    );
  }}
  onCancel={() => setOpenBulkEditModal(false)}
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
