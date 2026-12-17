import { BAIArtifactTableStoriesQuery } from '../../__generated__/BAIArtifactTableStoriesQuery.graphql';
import RelayResolver from '../../tests/RelayResolver';
import {
  locales,
  mockAnonymousClientFactory,
  mockClientPromise,
} from '../../tests/storybook-mock-utils';
import { BAIConfigProvider } from '../provider/BAIConfigProvider';
import BAIArtifactTable, {
  availableArtifactSorterValues,
} from './BAIArtifactTable';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';

/**
 * BAIArtifactTable is a specialized table component for displaying Backend.AI artifact information.
 *
 * Key features:
 * - GraphQL/Relay integration for artifact data
 * - Pre-configured columns for artifact details (name, version, size, status, etc.)
 * - Activate/Deactivate controls for artifact management
 * - Pull latest version functionality
 * - Type token and status badge
 *
 * @see BAIArtifactTable.tsx for implementation details
 */
const meta: Meta<typeof BAIArtifactTable> = {
  title: 'Fragments/BAIArtifactTable',
  component: BAIArtifactTable,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
**BAIArtifactTable** is a specialized table component for displaying Backend.AI artifact information with Relay GraphQL integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`artifactFragment\` | \`BAIArtifactTableArtifactFragment$key\` | - | GraphQL fragment reference (required) |
| \`onClickPull\` | \`(artifactId: string, revisionId: string) => void\` | - | Callback when pull button is clicked |
| \`onClickDelete\` | \`(artifactId: string) => void\` | - | Callback when deactivate button is clicked |
| \`onClickRestore\` | \`(artifactId: string) => void\` | - | Callback when activate button is clicked |
| \`order\` | \`(typeof availableArtifactSorterValues)[number] \\| null\` | - | Current sort, e.g. \`name\` / \`-updatedAt\` (server-side) |
| \`onChangeOrder\` | \`(order: (typeof availableArtifactSorterValues)[number] \\| null) => void\` | - | Callback when a sortable header is clicked |
| \`disableSorter\` | \`boolean\` | \`false\` | Strips every column sorter |

## Pre-configured Columns
- **Name**: Artifact name with type token and description
- **Controls**: Activate/Deactivate buttons based on artifact availability
- **Latest Version**: Latest revision version with status badge and pull button
- **Size**: Latest revision size in human-readable format
- **Scanned**: Time since last scan (relative time)
- **Updated**: Time since last update (relative time)
- **Type**: Artifact type tag (hidden by default; carries the \`TYPE\` ordering)
- **Registry**: Registry name and URL (hidden by default)
- **Source**: Source repository link (hidden by default)

Name, Type, Size, Scanned and Updated carry **server-side** sorters: the table is order-controlled, so
\`order\` and \`onChangeOrder\` must be wired together. These stories hold the order in local state, so the
header arrows respond, but the mocked resolver does not re-sort the rows — only the real query does.

For other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).
        `,
      },
    },
  },
  argTypes: {
    artifactFragment: {
      control: false,
      description: 'GraphQL fragment reference for artifact data',
      table: {
        type: { summary: 'BAIArtifactTableArtifactFragment$key' },
      },
    },
    onClickPull: {
      action: 'pull-clicked',
      description: 'Callback when pull button is clicked',
      table: {
        type: {
          summary: '(artifactId: string, revisionId: string) => void',
        },
      },
    },
    onClickDelete: {
      action: 'delete-clicked',
      description: 'Callback when deactivate button is clicked',
      table: {
        type: { summary: '(artifactId: string) => void' },
      },
    },
    onClickRestore: {
      action: 'restore-clicked',
      description: 'Callback when activate button is clicked',
      table: {
        type: { summary: '(artifactId: string) => void' },
      },
    },
  },
  decorators: [
    (Story, context) => {
      const locale = context.globals.locale || 'en';
      const baiLocale = locales[locale] || locales.en;

      return (
        <MemoryRouter>
          <BAIConfigProvider
            locale={baiLocale}
            clientPromise={mockClientPromise}
            anonymousClientFactory={mockAnonymousClientFactory}
          >
            <Story />
          </BAIConfigProvider>
        </MemoryRouter>
      );
    },
  ],
};

export default meta;
type Story = StoryObj<typeof BAIArtifactTable>;

interface QueryResolverProps extends Pick<
  React.ComponentProps<typeof BAIArtifactTable>,
  'onClickPull' | 'onClickDelete' | 'onClickRestore' | 'loading'
> {}

const QueryResolver: React.FC<QueryResolverProps> = ({
  onClickPull,
  onClickDelete,
  onClickRestore,
  loading,
}) => {
  const [order, setOrder] = useState<
    (typeof availableArtifactSorterValues)[number] | null
  >(null);
  const { adminArtifacts } = useLazyLoadQuery<BAIArtifactTableStoriesQuery>(
    graphql`
      query BAIArtifactTableStoriesQuery {
        adminArtifacts(limit: 100, offset: 0) {
          items {
            ...BAIArtifactTableArtifactFragment
          }
          totalCount
        }
      }
    `,
    {},
  );

  const artifactNodes = adminArtifacts?.items ?? [];

  return (
    <BAIArtifactTable
      artifactFragment={artifactNodes}
      order={order}
      onChangeOrder={setOrder}
      onClickPull={onClickPull}
      onClickDelete={onClickDelete}
      onClickRestore={onClickRestore}
      loading={loading}
      pagination={{
        total: adminArtifacts?.totalCount ?? 0,
        pageSize: 10,
      }}
    />
  );
};

const generateMockArtifact = (id: number, overrides = {}) => ({
  id: btoa(`Artifact:artifact-${id}`),
  name: `artifact-${id}`,
  description: `Description for artifact ${id}`,
  updatedAt: new Date(Date.now() - id * 24 * 60 * 60 * 1000).toISOString(),
  scannedAt: new Date(Date.now() - id * 12 * 60 * 60 * 1000).toISOString(),
  state: 'READY',
  type: id % 3 === 0 ? 'MODEL' : id % 3 === 1 ? 'PACKAGE' : 'IMAGE',
  sourceRegistryType: null,
  registry: {
    name: 'huggingface',
    type: 'huggingface',
    url: 'https://huggingface.co',
  },
  latestVersion: {
    items: [
      {
        id: btoa(`ArtifactRevision:revision-${id}`),
        version: `v1.${id}.0`,
        sizeBytes: (id + 1) * 1024 * 1024 * 100,
        state: 'SCANNED',
        desiredState: null,
        progress: null,
      },
    ],
  },
  ...overrides,
});

/**
 * Basic artifact table with mock data showing various artifact types and statuses.
 */
export const Default: Story = {
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story:
          'Basic artifact table displaying multiple artifacts with their latest versions and statuses.',
      },
    },
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminArtifacts: {
            items: [
              generateMockArtifact(1, { type: 'MODEL' }),
              generateMockArtifact(2, { type: 'PACKAGE' }),
              generateMockArtifact(3, { type: 'IMAGE' }),
              generateMockArtifact(4, {
                type: 'MODEL',
                state: 'DELETED',
              }),
              generateMockArtifact(5, {
                type: 'PACKAGE',
                latestVersion: {
                  items: [
                    {
                      id: btoa('ArtifactRevision:revision-5'),
                      version: 'v1.5.0',
                      sizeBytes: 524288000,
                      state: 'PULLING',
                      desiredState: null,
                      progress: null,
                    },
                  ],
                },
              }),
            ],
            totalCount: 5,
          },
        }),
      }}
    >
      <QueryResolver {...args} />
    </RelayResolver>
  ),
};

/**
 * Artifact table with activate/deactivate functionality demonstration.
 */
export const WithControls: Story = {
  name: 'ActivateDeactivate',
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates activate and deactivate controls. Click deactivate (ban icon) to mark as deleted, or activate (undo icon) to restore.',
      },
    },
  },
  render: () => {
    const [selectedAction, setSelectedAction] = useState<string | null>(null);

    return (
      <div>
        <div style={{ marginBottom: 16 }}>
          <strong>Last Action:</strong> {selectedAction || 'None'}
        </div>
        <RelayResolver
          mockResolvers={{
            Query: () => ({
              adminArtifacts: {
                items: [
                  generateMockArtifact(1, {
                    state: 'READY',
                    type: 'MODEL',
                  }),
                  generateMockArtifact(2, {
                    state: 'DELETED',
                    type: 'PACKAGE',
                  }),
                  generateMockArtifact(3, {
                    state: 'READY',
                    type: 'IMAGE',
                  }),
                ],
                totalCount: 3,
              },
            }),
          }}
        >
          <QueryResolver
            onClickDelete={(id) => setSelectedAction(`Deactivate ${id}`)}
            onClickRestore={(id) => setSelectedAction(`Activate ${id}`)}
            onClickPull={(artifactId, revisionId) =>
              setSelectedAction(`Pull ${artifactId}/${revisionId}`)
            }
          />
        </RelayResolver>
      </div>
    );
  },
};

/**
 * Artifact table showing different revision statuses.
 */
export const DifferentStatuses: Story = {
  name: 'DifferentStatuses',
  parameters: {
    docs: {
      description: {
        story:
          'Displays artifacts with different revision statuses (SCANNED, PULLING, VERIFYING, FAILED).',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminArtifacts: {
            items: [
              generateMockArtifact(1, {
                latestVersion: {
                  items: [
                    {
                      id: btoa('ArtifactRevision:revision-1'),
                      version: 'v1.1.0',
                      sizeBytes: 104857600,
                      state: 'SCANNED',
                      desiredState: null,
                      progress: null,
                    },
                  ],
                },
              }),
              generateMockArtifact(2, {
                latestVersion: {
                  items: [
                    {
                      id: btoa('ArtifactRevision:revision-2'),
                      version: 'v1.2.0',
                      sizeBytes: 209715200,
                      state: 'PULLING',
                      desiredState: null,
                      progress: null,
                    },
                  ],
                },
              }),
              generateMockArtifact(3, {
                latestVersion: {
                  items: [
                    {
                      id: btoa('ArtifactRevision:revision-3'),
                      version: 'v1.3.0',
                      sizeBytes: 314572800,
                      state: 'VERIFYING',
                      desiredState: null,
                      progress: null,
                    },
                  ],
                },
              }),
              generateMockArtifact(4, {
                latestVersion: {
                  items: [
                    {
                      id: btoa('ArtifactRevision:revision-4'),
                      version: 'v1.4.0',
                      sizeBytes: 419430400,
                      state: 'FAILED',
                      desiredState: null,
                      progress: null,
                    },
                  ],
                },
              }),
            ],
            totalCount: 4,
          },
        }),
      }}
    >
      <QueryResolver
        onClickPull={() => {}}
        onClickDelete={() => {}}
        onClickRestore={() => {}}
      />
    </RelayResolver>
  ),
};

/**
 * Artifact table in loading state.
 */
export const Loading: Story = {
  name: 'LoadingState',
  parameters: {
    docs: {
      description: {
        story:
          'Shows the artifact table in a loading state with reduced opacity.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminArtifacts: {
            items: [generateMockArtifact(1), generateMockArtifact(2)],
            totalCount: 2,
          },
        }),
      }}
    >
      <QueryResolver
        loading={true}
        onClickPull={() => {}}
        onClickDelete={() => {}}
        onClickRestore={() => {}}
      />
    </RelayResolver>
  ),
};

/**
 * Artifact table with no artifacts (empty state).
 */
export const Empty: Story = {
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the artifact table when no artifacts are available.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminArtifacts: {
            items: [],
            totalCount: 0,
          },
        }),
      }}
    >
      <QueryResolver
        onClickPull={() => {}}
        onClickDelete={() => {}}
        onClickRestore={() => {}}
      />
    </RelayResolver>
  ),
};

/**
 * Real-world example combining multiple features.
 */
export const RealWorldExample: Story = {
  name: 'RealWorldUsage',
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates a realistic use case combining pull, activate, and deactivate actions.',
      },
    },
  },
  render: () => {
    const [actions, setActions] = useState<string[]>([]);

    const addAction = (action: string) => {
      setActions((prev) => [action, ...prev].slice(0, 5));
    };

    return (
      <div>
        <div
          style={{
            marginBottom: 16,
            padding: 12,
            background: '#f5f5f5',
            borderRadius: 4,
          }}
        >
          <strong>Recent Actions:</strong>
          {actions.length > 0 ? (
            <ul style={{ margin: '8px 0 0 0', paddingLeft: 20 }}>
              {actions.map((action, idx) => (
                <li key={idx}>{action}</li>
              ))}
            </ul>
          ) : (
            <div style={{ marginTop: 8 }}>No actions yet</div>
          )}
        </div>
        <RelayResolver
          mockResolvers={{
            Query: () => ({
              adminArtifacts: {
                items: [
                  generateMockArtifact(1, {
                    type: 'MODEL',
                    state: 'READY',
                  }),
                  generateMockArtifact(2, {
                    type: 'PACKAGE',
                    state: 'DELETED',
                  }),
                  generateMockArtifact(3, {
                    type: 'IMAGE',
                    state: 'READY',
                    latestVersion: {
                      items: [
                        {
                          id: btoa('ArtifactRevision:revision-3'),
                          version: 'v2.0.1',
                          sizeBytes: 314572800,
                          state: 'SCANNED',
                          desiredState: null,
                          progress: null,
                        },
                      ],
                    },
                  }),
                  generateMockArtifact(4, {
                    type: 'MODEL',
                    state: 'READY',
                    latestVersion: {
                      items: [
                        {
                          id: btoa('ArtifactRevision:revision-4'),
                          version: 'v3.1.0',
                          sizeBytes: 524288000,
                          state: 'PULLING',
                          desiredState: null,
                          progress: null,
                        },
                      ],
                    },
                  }),
                ],
                totalCount: 4,
              },
            }),
          }}
        >
          <QueryResolver
            onClickPull={(artifactId, revisionId) =>
              addAction(`Pull: ${artifactId} (revision: ${revisionId})`)
            }
            onClickDelete={(id) => addAction(`Deactivate: ${id}`)}
            onClickRestore={(id) => addAction(`Activate: ${id}`)}
          />
        </RelayResolver>
      </div>
    );
  },
};
