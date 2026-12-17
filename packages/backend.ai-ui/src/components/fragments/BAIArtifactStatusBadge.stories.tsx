import { BAIArtifactStatusBadgeStoriesQuery } from '../../__generated__/BAIArtifactStatusBadgeStoriesQuery.graphql';
import RelayResolver from '../../tests/RelayResolver';
import BAIFlex from '../BAIFlex';
import BAIArtifactStatusBadge from './BAIArtifactStatusBadge';
import { Meta, StoryObj } from '@storybook/react-vite';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * BAIArtifactStatusBadge displays the status of an artifact revision using a neutral Badge.
 *
 * Key features:
 * - Displays artifact revision state (AVAILABLE, FAILED, NEEDS_APPROVAL, etc.)
 * - Shows the download percent while PULLING and the target while a request is pending
 * - Uses an Astryx Badge (neutral variant)
 * - Consumes Relay fragment for data
 *
 * @see BAIArtifactStatusBadge.tsx for implementation details
 */
const meta: Meta<typeof BAIArtifactStatusBadge> = {
  title: 'Fragments/BAIArtifactStatusBadge',
  component: BAIArtifactStatusBadge,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
**BAIArtifactStatusBadge** displays the status of an artifact revision.

## Features
- Displays artifact revision status as a Badge
- Supports all artifact status types (SCANNED, PULLING, VERIFYING, NEEDS_APPROVAL, AVAILABLE, FAILED, REJECTED, CLEANING)
- Uses Relay fragment for data fetching

## Usage
\`\`\`tsx
<BAIArtifactStatusBadge artifactRevisionFrgmt={artifactRevision} />
\`\`\`

## Props
| Name | Type | Description |
|------|------|-------------|
| \`artifactRevisionFrgmt\` | \`BAIArtifactStatusBadgeFragment$key\` | Relay fragment reference for artifact revision |
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof BAIArtifactStatusBadge>;

const QueryResolver = () => {
  const { artifactRevision } =
    useLazyLoadQuery<BAIArtifactStatusBadgeStoriesQuery>(
      graphql`
        query BAIArtifactStatusBadgeStoriesQuery {
          artifactRevision(id: "00000000-0000-4000-8000-000000000001") {
            ...BAIArtifactStatusBadgeFragment
          }
        }
      `,
      {},
    );
  return (
    artifactRevision && (
      <BAIArtifactStatusBadge artifactRevisionFrgmt={artifactRevision} />
    )
  );
};

/**
 * Default story showing AVAILABLE status.
 */
export const Default: Story = {
  name: 'Available',
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with AVAILABLE status.',
      },
    },
  },
  render: () => {
    return (
      <RelayResolver
        mockResolvers={{
          ArtifactRevision: () => ({
            state: 'AVAILABLE',
            desiredState: null,
            progress: null,
          }),
        }}
      >
        <QueryResolver />
      </RelayResolver>
    );
  },
};

/**
 * Story showing PULLING status.
 */
export const Pulling: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with PULLING status.',
      },
    },
  },
  render: () => {
    return (
      <RelayResolver
        mockResolvers={{
          ArtifactRevision: () => ({
            state: 'PULLING',
            desiredState: null,
            progress: null,
          }),
        }}
      >
        <QueryResolver />
      </RelayResolver>
    );
  },
};

/**
 * Story showing CLEANING status.
 */
export const Cleaning: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with CLEANING status.',
      },
    },
  },
  render: () => {
    return (
      <RelayResolver
        mockResolvers={{
          ArtifactRevision: () => ({ state: 'CLEANING' }),
        }}
      >
        <QueryResolver />
      </RelayResolver>
    );
  },
};

/**
 * Story showing VERIFYING status.
 */
export const Verifying: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with VERIFYING status.',
      },
    },
  },
  render: () => {
    return (
      <RelayResolver
        mockResolvers={{
          ArtifactRevision: () => ({
            state: 'VERIFYING',
            desiredState: null,
            progress: null,
          }),
        }}
      >
        <QueryResolver />
      </RelayResolver>
    );
  },
};

/**
 * Story showing SCANNED status.
 */
export const Scanned: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with SCANNED status.',
      },
    },
  },
  render: () => {
    return (
      <RelayResolver
        mockResolvers={{
          ArtifactRevision: () => ({
            state: 'SCANNED',
            desiredState: null,
            progress: null,
          }),
        }}
      >
        <QueryResolver />
      </RelayResolver>
    );
  },
};

/**
 * Story showing NEEDS_APPROVAL status.
 */
export const NeedsApproval: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with NEEDS_APPROVAL status.',
      },
    },
  },
  render: () => {
    return (
      <RelayResolver
        mockResolvers={{
          ArtifactRevision: () => ({
            state: 'NEEDS_APPROVAL',
            desiredState: null,
            progress: null,
          }),
        }}
      >
        <QueryResolver />
      </RelayResolver>
    );
  },
};

/**
 * Story showing REJECTED status.
 */
export const Rejected: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with REJECTED status.',
      },
    },
  },
  render: () => {
    return (
      <RelayResolver
        mockResolvers={{
          ArtifactRevision: () => ({
            state: 'REJECTED',
            desiredState: null,
            progress: null,
          }),
        }}
      >
        <QueryResolver />
      </RelayResolver>
    );
  },
};

/**
 * Story showing FAILED status.
 */
export const Failed: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with FAILED status.',
      },
    },
  },
  render: () => {
    return (
      <RelayResolver
        mockResolvers={{
          ArtifactRevision: () => ({
            state: 'FAILED',
            desiredState: null,
            progress: null,
          }),
        }}
      >
        <QueryResolver />
      </RelayResolver>
    );
  },
};

/**
 * Story showing all status variants together.
 */
export const AllStatuses: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Displays all available artifact status variants.',
      },
    },
  },
  render: () => {
    const statuses = [
      'AVAILABLE',
      'PULLING',
      'CLEANING',
      'VERIFYING',
      'SCANNED',
      'NEEDS_APPROVAL',
      'REJECTED',
      'FAILED',
    ] as const;

    return (
      <BAIFlex direction="column" gap="md">
        {statuses.map((state) => (
          <RelayResolver
            key={state}
            mockResolvers={{
              ArtifactRevision: () => ({
                state,
                desiredState: null,
                progress: null,
              }),
            }}
          >
            <QueryResolver />
          </RelayResolver>
        ))}
      </BAIFlex>
    );
  },
};

/**
 * Story showing the download percent of a PULLING revision.
 */
export const PullingWithProgress: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Displays the downloaded share next to PULLING, from `progress`.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        ArtifactRevision: () => ({
          state: 'PULLING',
          desiredState: 'AVAILABLE',
          progress: { totalBytes: 1000, downloadedBytes: 420 },
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};

/**
 * Story showing a requested state that is not reached yet.
 */
export const RequestPending: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Displays the target (`desiredState`) after the state while a request is not carried out yet.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        ArtifactRevision: () => ({
          state: 'CLEANING',
          desiredState: 'SCANNED',
          progress: null,
        }),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};
