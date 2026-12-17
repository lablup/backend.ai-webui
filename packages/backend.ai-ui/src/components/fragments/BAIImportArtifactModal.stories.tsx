import { BAIImportArtifactModalStoriesQuery } from '../../__generated__/BAIImportArtifactModalStoriesQuery.graphql';
import RelayResolver from '../../tests/RelayResolver';
import BAIButton from '../BAIButton';
import BAIFlex from '../BAIFlex';
import BAIImportArtifactModal from './BAIImportArtifactModal';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';

/**
 * BAIImportArtifactModal is a modal for importing (pulling) artifact revisions with a table view.
 *
 * Key features:
 * - GraphQL fragment-based artifact and revision data
 * - Relay mutation for importing revisions
 * - Table showing selected revisions (version, size)
 * - Only SCANNED state revisions can be imported
 * - Alert when some revisions are excluded
 * - Artifact description display
 * - Success/error message handling
 * - Pull button with loading state
 *
 * @see BAIImportArtifactModal.tsx for implementation details
 */
const meta: Meta<typeof BAIImportArtifactModal> = {
  title: 'Fragments/BAIImportArtifactModal',
  component: BAIImportArtifactModal,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
**BAIImportArtifactModal** is a modal for importing (pulling) artifact revisions with table view and filtering.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedArtifactFrgmt\` | \`BAIImportArtifactModalArtifactFragment$key \\| null\` | - | GraphQL fragment reference for artifact data |
| \`selectedArtifactRevisionFrgmt\` | \`BAIImportArtifactModalArtifactRevisionFragment$key\` | - | GraphQL fragment reference for artifact revisions (required) |
| \`onOk\` | \`(e: React.MouseEvent, tasks: Array) => void\` | - | Called after successful mutation with task information |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Revision Table**: Shows version and size columns for selected revisions
- **Status Filtering**: Only SCANNED state revisions can be imported
- **Exclusion Alert**: Displays alert when some revisions are excluded from import
- **Artifact Info**: Shows artifact description (name, type, architecture)
- **Mutation Integration**: Uses \`partialBulkImportArtifactRevision\` mutation
- **Success/Error Handling**: Displays success/error messages via Ant Design message component
- **Loading State**: Pull button shows loading state during mutation execution
- **Smart Disabling**: Button disabled when no importable revisions or during execution
- **Task Tracking**: Returns task information in onOk callback for progress tracking

## Usage Pattern
The modal is typically used with artifact revision selection:
1. User selects one or more artifact revisions
2. Clicks "Pull" button
3. Modal shows table of selected revisions with artifact info
4. Revisions without SCANNED state are filtered out with alert
5. On Pull, mutation executes and modal closes on success with task info

For other props, refer to [Ant Design Modal](https://ant.design/components/modal).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `,
      },
    },
  },
  argTypes: {
    selectedArtifactFrgmt: {
      control: false,
      description: 'GraphQL fragment reference for artifact data (can be null)',
      table: {
        type: {
          summary: 'BAIImportArtifactModalArtifactFragment$key | null',
        },
      },
    },
    selectedArtifactRevisionFrgmt: {
      control: false,
      description: 'GraphQL fragment reference for artifact revisions',
      table: {
        type: {
          summary: 'BAIImportArtifactModalArtifactRevisionFragment$key',
        },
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
      description:
        'Called after successful mutation completion with task information',
      table: {
        type: {
          summary:
            '(e: React.MouseEvent, tasks: { revisionId: string; version: string; artifact: { id: string; name: string } }[]) => void',
        },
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
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof BAIImportArtifactModal>;

const QueryResolver = () => {
  const [open, setOpen] = useState(false);

  const { adminArtifacts, adminArtifactRevisions } =
    useLazyLoadQuery<BAIImportArtifactModalStoriesQuery>(
      graphql`
        query BAIImportArtifactModalStoriesQuery {
          adminArtifacts(offset: 0, limit: 1) {
            items {
              ...BAIImportArtifactModalArtifactFragment
            }
          }
          adminArtifactRevisions(offset: 0, limit: 10) {
            items {
              ...BAIImportArtifactModalArtifactRevisionFragment
            }
          }
        }
      `,
      {},
    );

  const artifactNode = adminArtifacts?.items?.[0];
  const revisionNodes = adminArtifactRevisions?.items;

  return (
    revisionNodes &&
    revisionNodes.length > 0 && (
      <BAIFlex direction="column" gap="md">
        <BAIButton onClick={() => setOpen(true)}>Open Modal</BAIButton>
        <BAIImportArtifactModal
          selectedArtifactFrgmt={artifactNode ?? null}
          selectedArtifactRevisionFrgmt={revisionNodes}
          open={open}
          onOk={() => {
            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        />
      </BAIFlex>
    )
  );
};

/**
 * Multiple SCANNED revisions ready to be pulled
 */
export const Default: Story = {
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story:
          'Import multiple artifact revisions with SCANNED state. The modal displays a table with version and size columns.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Artifact: () => ({
          id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
          name: 'pytorch-model',
          type: 'model',
          architecture: 'x86_64',
          description: 'PyTorch deep learning model',
          sourceRegistryType: null,
          registry: {
            type: 'huggingface',
            url: 'https://huggingface.co',
          },
        }),
        ArtifactRevisionPage: () => ({
          items: [
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
              version: 'v1.0.0',
              sizeBytes: 2147483648, // 2GB
              state: 'SCANNED',
              desiredState: null,
            },
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
              version: 'v1.1.0',
              sizeBytes: 3221225472, // 3GB
              state: 'SCANNED',
              desiredState: null,
            },
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==',
              version: 'v2.0.0',
              sizeBytes: 4294967296, // 4GB
              state: 'SCANNED',
              desiredState: null,
            },
          ],
        }),
        PartialBulkArtifactRevisionPayload: () => ({
          successes: [
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
              fieldId: '00000000-0000-4000-8000-000000000002',
              version: 'v1.0.0',
              state: 'PULLING',
              desiredState: 'AVAILABLE',
              progress: null,
            },
          ],
          failed: [],
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};

/**
 * With excluded revisions (non-SCANNED state)
 */
export const WithExcludedRevisions: Story = {
  name: 'WithExcludedRevisions',
  parameters: {
    docs: {
      description: {
        story:
          'Some revisions are excluded from import because they are not in SCANNED state. An alert shows how many are excluded.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Artifact: () => ({
          id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
          name: 'tensorflow-dataset',
          type: 'dataset',
          architecture: 'noarch',
          description: 'TensorFlow training dataset',
          sourceRegistryType: null,
          registry: {
            type: 'huggingface',
            url: 'https://huggingface.co',
          },
        }),
        ArtifactRevisionPage: () => ({
          items: [
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
              version: 'v1.0.0',
              sizeBytes: 1073741824,
              state: 'SCANNED',
              desiredState: null,
            },
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
              version: 'v1.1.0',
              sizeBytes: 2147483648,
              state: 'PULLING', // Will be excluded
              desiredState: null,
            },
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==',
              version: 'v2.0.0',
              sizeBytes: 3221225472,
              state: 'AVAILABLE', // Will be excluded
              desiredState: null,
            },
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==',
              version: 'v2.1.0',
              sizeBytes: 4294967296,
              state: 'SCANNED',
              desiredState: null,
            },
          ],
        }),
        PartialBulkArtifactRevisionPayload: () => ({
          successes: [
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
              fieldId: '00000000-0000-4000-8000-000000000002',
              version: 'v1.0.0',
              state: 'PULLING',
              desiredState: 'AVAILABLE',
              progress: null,
            },
          ],
          failed: [],
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};

/**
 * Single revision import
 */
export const SingleRevision: Story = {
  name: 'SingleRevision',
  parameters: {
    docs: {
      description: {
        story: 'Import a single artifact revision.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Artifact: () => ({
          id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
          name: 'llm-weights',
          type: 'model',
          architecture: 'x86_64',
          description: 'Large language model weights',
          sourceRegistryType: null,
          registry: {
            type: 'huggingface',
            url: 'https://huggingface.co',
          },
        }),
        ArtifactRevisionPage: () => ({
          items: [
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
              version: 'latest',
              sizeBytes: 10737418240, // 10GB
              state: 'SCANNED',
              desiredState: null,
            },
          ],
        }),
        PartialBulkArtifactRevisionPayload: () => ({
          successes: [
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
              fieldId: '00000000-0000-4000-8000-000000000002',
              version: 'v1.0.0',
              state: 'PULLING',
              desiredState: 'AVAILABLE',
              progress: null,
            },
          ],
          failed: [],
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};

/**
 * All revisions excluded (no pullable revisions)
 */
export const AllExcluded: Story = {
  name: 'AllExcluded',
  parameters: {
    docs: {
      description: {
        story:
          'All revisions are not in SCANNED state, so the Pull button is disabled.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Artifact: () => ({
          id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
          name: 'processing-artifact',
          type: 'model',
          architecture: 'aarch64',
          description: 'Artifact currently being processed',
          sourceRegistryType: null,
          registry: {
            type: 'huggingface',
            url: 'https://huggingface.co',
          },
        }),
        ArtifactRevisionPage: () => ({
          items: [
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
              version: 'v1.0.0',
              sizeBytes: 1073741824,
              state: 'PULLING',
              desiredState: null,
            },
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
              version: 'v2.0.0',
              sizeBytes: 2147483648,
              state: 'AVAILABLE',
              desiredState: null,
            },
          ],
        }),
        PartialBulkArtifactRevisionPayload: () => ({
          successes: [
            {
              id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
              fieldId: '00000000-0000-4000-8000-000000000002',
              version: 'v1.0.0',
              state: 'PULLING',
              desiredState: 'AVAILABLE',
              progress: null,
            },
          ],
          failed: [],
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};
