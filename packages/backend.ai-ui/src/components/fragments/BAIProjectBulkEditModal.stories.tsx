import { BAIProjectBulkEditModalStoriesQuery } from '../../__generated__/BAIProjectBulkEditModalStoriesQuery.graphql';
import RelayResolver from '../../tests/RelayResolver';
import BAIButton from '../BAIButton';
import BAIFlex from '../BAIFlex';
import BAIProjectBulkEditModal from './BAIProjectBulkEditModal';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * BAIProjectBulkEditModal is a modal for bulk editing multiple project settings.
 *
 * Key features:
 * - GraphQL fragment-based project data
 * - Relay mutation for updating project resource policies (`partialBulkUpdateProject`)
 * - Shows list of selected projects
 * - Form with resource policy selection
 * - One partial bulk mutation for all selected projects
 * - Suspense boundary for loading state
 *
 * @see BAIProjectBulkEditModal.tsx for implementation details
 */
const meta: Meta<typeof BAIProjectBulkEditModal> = {
  title: 'Fragments/BAIProjectBulkEditModal',
  component: BAIProjectBulkEditModal,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
**BAIProjectBulkEditModal** is a modal for bulk editing multiple project settings with GraphQL mutation integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedProjectFragments\` | \`BAIProjectBulkEditModalFragment$key\` | - | GraphQL fragment reference for selected projects (required) |
| \`onOk\` | \`(e: React.MouseEvent) => void\` | - | Called after all mutations complete successfully |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Project List**: Shows all selected projects in an info alert
- **Resource Policy Selection**: Form field for changing project resource policy
- **Parallel Mutations**: Updates all selected projects with one \`partialBulkUpdateProject\` call
- **Loading State**: Shows loading spinner in select field while data loads (Suspense)
- **Confirm Loading**: Save button shows loading state during mutation execution
- **Auto Cleanup**: Wrap in \`BAIUnmountAfterClose\` to unmount the component when closed

For other props, refer to [BAIModal](/?path=/docs/modal-baimodal--docs).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `,
      },
    },
  },
  argTypes: {
    selectedProjectFragments: {
      control: false,
      description: 'GraphQL fragment reference for selected projects',
      table: {
        type: { summary: 'BAIProjectBulkEditModalFragment$key' },
      },
    },
    open: {
      control: false,
      description: 'Whether the modal is visible (managed by parent component)',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    onOk: {
      control: false,
      description: 'Called after all mutations complete successfully',
      table: {
        type: { summary: '(e: React.MouseEvent) => void' },
      },
    },
    onCancel: {
      control: false,
      description: 'Called when modal is cancelled',
      table: {
        type: { summary: '(e: React.MouseEvent) => void' },
      },
    },
  },
  decorators: [(Story) => <Story />],
};

export default meta;
type Story = StoryObj<typeof BAIProjectBulkEditModal>;

const QueryResolver = () => {
  const [open, setOpen] = useState(false);

  const { adminProjects } =
    useLazyLoadQuery<BAIProjectBulkEditModalStoriesQuery>(
      graphql`
        query BAIProjectBulkEditModalStoriesQuery {
          adminProjects(limit: 3) {
            items {
              id
              ...BAIProjectBulkEditModalFragment
            }
          }
        }
      `,
      {},
    );

  const projectNodes = adminProjects?.items;

  return (
    projectNodes &&
    projectNodes.length > 0 && (
      <BAIFlex direction="column" gap="md">
        <BAIButton onClick={() => setOpen(true)}>Open Modal</BAIButton>
        <BAIProjectBulkEditModal
          selectedProjectFragments={projectNodes}
          open={open}
          onOk={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </BAIFlex>
    )
  );
};

/**
 * Bulk edit multiple projects
 */
export const Default: Story = {
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Edit multiple projects at once.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminProjects: {
            items: [1, 2, 3].map((index) => ({
              id: btoa(`Project:project-${index}`),
              entityId: `00000000-0000-4000-8000-00000000000${index}`,
              name: `project-${index}`,
            })),
          },
          adminResourcePolicies: {
            items: [
              { id: 'policy-1', entityId: 'policy-uuid-1', name: 'default' },
              { id: 'policy-2', entityId: 'policy-uuid-2', name: 'premium' },
              { id: 'policy-3', entityId: 'policy-uuid-3', name: 'unlimited' },
            ],
          },
        }),
        PartialBulkProjectPayload: () => ({
          successes: [],
          failed: [],
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};
