import { BAIArtifactRevisionDownloadButtonStoriesQuery } from '../../__generated__/BAIArtifactRevisionDownloadButtonStoriesQuery.graphql';
import RelayResolver from '../../tests/RelayResolver';
import BAIFlex from '../BAIFlex';
import BAIArtifactRevisionDownloadButton from './BAIArtifactRevisionDownloadButton';
import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * BAIArtifactRevisionDownloadButton is a specialized download button for artifact revisions.
 *
 * Key features:
 * - Automatic downloadability check based on revision status
 * - Enabled only when at least one revision has SCANNED status
 * - Info-styled appearance when enabled
 * - Disabled appearance when not downloadable
 *
 * @see BAIArtifactRevisionDownloadButton.tsx for implementation details
 */
const meta: Meta<typeof BAIArtifactRevisionDownloadButton> = {
  title: 'Fragments/BAIArtifactRevisionDownloadButton',
  component: BAIArtifactRevisionDownloadButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
**BAIArtifactRevisionDownloadButton** is a specialized download button for artifact revisions with automatic downloadability checks based on GraphQL fragment data.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`revisionsFrgmt\` | \`BAIArtifactRevisionDownloadButtonFragment$key\` | - | GraphQL fragment reference for revision data (required) |
| \`loading\` | \`boolean\` | \`false\` | Loading state (inherited from BAIButtonProps) |

## Downloadability Logic
The button automatically determines if revisions are downloadable:
- **Downloadable**: At least one revision with state === 'SCANNED'
- **Not Downloadable**: No revisions have state 'SCANNED'

## Visual States
- **Enabled**: Info colors (blue icon and background)
- **Disabled**: Disabled colors (gray)

For other props, refer to [BAIButton](?path=/docs/button-baibutton--docs).
        `,
      },
    },
  },
  argTypes: {
    revisionsFrgmt: {
      control: false,
      description: 'GraphQL fragment reference for artifact revision data',
      table: {
        type: { summary: 'BAIArtifactRevisionDownloadButtonFragment$key' },
      },
    },
    loading: {
      control: { type: 'boolean' },
      description: 'Loading state',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    onClick: {
      action: 'clicked',
      description: 'Click handler',
      table: {
        type: { summary: '() => void' },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof BAIArtifactRevisionDownloadButton>;

// =============================================================================
// Query Resolver Component
// =============================================================================

interface QueryResolverProps {
  loading?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

const QueryResolver = ({ loading = false, onClick }: QueryResolverProps) => {
  const { adminArtifactRevisions } =
    useLazyLoadQuery<BAIArtifactRevisionDownloadButtonStoriesQuery>(
      graphql`
        query BAIArtifactRevisionDownloadButtonStoriesQuery {
          adminArtifactRevisions(offset: 0, limit: 10) {
            items {
              ...BAIArtifactRevisionDownloadButtonFragment
            }
          }
        }
      `,
      {},
    );

  const revisions = adminArtifactRevisions?.items;

  return (
    revisions &&
    revisions.length > 0 && (
      <BAIArtifactRevisionDownloadButton
        revisionsFrgmt={revisions}
        loading={loading}
        onClick={onClick}
      />
    )
  );
};

// =============================================================================
// Stories
// =============================================================================

/**
 * Downloadable revisions - button is enabled with info styling
 */
export const Default: Story = {
  name: 'Basic',
  args: {},
  parameters: {
    docs: {
      description: {
        story:
          'Revisions with SCANNED state are downloadable. The button appears in info colors (blue).',
      },
    },
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        ArtifactRevisionPage: () => ({
          items: [
            {
              state: 'SCANNED',
              desiredState: null,
            },
            {
              state: 'AVAILABLE',
              desiredState: null,
            },
          ],
        }),
      }}
    >
      <QueryResolver {...args} />
    </RelayResolver>
  ),
};

/**
 * No SCANNED revisions - button is disabled
 */
export const NotDownloadable: Story = {
  name: 'NotDownloadable',
  args: {},
  parameters: {
    docs: {
      description: {
        story:
          'No revisions have SCANNED state, making them non-downloadable. The button is automatically disabled with gray styling.',
      },
    },
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        ArtifactRevisionPage: () => ({
          items: [
            {
              state: 'AVAILABLE',
              desiredState: null,
            },
            {
              state: 'PULLING',
              desiredState: null,
            },
          ],
        }),
      }}
    >
      <QueryResolver {...args} />
    </RelayResolver>
  ),
};

/**
 * Mixed status revisions - button is enabled if at least one is SCANNED
 */
export const MixedStatus: Story = {
  name: 'MixedStatus',
  args: {},
  parameters: {
    docs: {
      description: {
        story:
          'Mix of SCANNED and non-SCANNED revisions. The button is enabled because at least one revision is downloadable.',
      },
    },
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        ArtifactRevisionPage: () => ({
          items: [
            {
              state: 'AVAILABLE',
              desiredState: null,
            },
            {
              state: 'SCANNED',
              desiredState: null,
            },
            {
              state: 'PULLING',
              desiredState: null,
            },
          ],
        }),
      }}
    >
      <QueryResolver {...args} />
    </RelayResolver>
  ),
};

/**
 * Loading state
 */
export const Loading: Story = {
  name: 'LoadingState',
  args: {
    loading: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Button in loading state during download operation.',
      },
    },
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        ArtifactRevisionPage: () => ({
          items: [
            {
              state: 'SCANNED',
              desiredState: null,
            },
          ],
        }),
      }}
    >
      <QueryResolver {...args} />
    </RelayResolver>
  ),
};

/**
 * Comparison of all states
 */
export const AllStates: Story = {
  name: 'AllStates',
  parameters: {
    docs: {
      description: {
        story:
          'Comparison of all button states: downloadable, not downloadable, and loading.',
      },
    },
  },
  render: () => (
    <BAIFlex direction="column" gap="md">
      <BAIFlex align="center" gap="sm">
        <span style={{ width: 140 }}>Downloadable:</span>
        <RelayResolver
          mockResolvers={{
            ArtifactRevisionPage: () => ({
              items: [
                {
                  state: 'SCANNED',
                  desiredState: null,
                },
              ],
            }),
          }}
        >
          <QueryResolver />
        </RelayResolver>
      </BAIFlex>

      <BAIFlex align="center" gap="sm">
        <span style={{ width: 140 }}>Not Downloadable:</span>
        <RelayResolver
          mockResolvers={{
            ArtifactRevisionPage: () => ({
              items: [
                {
                  state: 'AVAILABLE',
                  desiredState: null,
                },
              ],
            }),
          }}
        >
          <QueryResolver />
        </RelayResolver>
      </BAIFlex>

      <BAIFlex align="center" gap="sm">
        <span style={{ width: 140 }}>Loading:</span>
        <RelayResolver
          mockResolvers={{
            ArtifactRevisionPage: () => ({
              items: [
                {
                  state: 'SCANNED',
                  desiredState: null,
                },
              ],
            }),
          }}
        >
          <QueryResolver loading />
        </RelayResolver>
      </BAIFlex>
    </BAIFlex>
  ),
};
