import { BAIAgentTableStoriesQuery } from '../../__generated__/BAIAgentTableStoriesQuery.graphql';
import RelayResolver from '../../tests/RelayResolver';
import {
  createMockClientWithElapsedTime,
  locales,
  mockDeviceMetaData,
} from '../../tests/storybook-mock-utils';
import BAIButton from '../BAIButton';
import { BAIConfigProvider } from '../provider/BAIConfigProvider';
import { BAIMetaDataProvider } from '../provider/BAIMetaDataProvider';
import BAIAgentTable, { AgentInList } from './BAIAgentTable';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

const { mockClientPromise, mockAnonymousClientFactory } =
  createMockClientWithElapsedTime();

/**
 * BAIAgentTable is a specialized table component for displaying Backend.AI agent information.
 *
 * Key features:
 * - GraphQL/Relay integration for agent data
 * - Pre-configured columns for agent details (ID, region, architecture, resource allocation, etc.)
 * - Custom column customization via `customizeColumns` pattern
 * - Clickable agent names with callback support
 * - Typed sorting with available sorter keys
 *
 * @see BAIAgentTable.tsx for implementation details
 */
const meta: Meta<typeof BAIAgentTable> = {
  title: 'Fragments/BAIAgentTable',
  component: BAIAgentTable,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
**BAIAgentTable** is a specialized table component for displaying Backend.AI agent information with Relay GraphQL integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`agentsFragment\` | \`BAIAgentTableFragment$key\` | - | GraphQL fragment reference (required) |
| \`onClickAgentName\` | \`(agent: AgentInList) => void\` | - | Callback when agent name is clicked |
| \`onChangeOrder\` | \`(order: string \\| undefined) => void\` | - | Callback for sorting with typed order values |
| \`lostAtByAgentId\` | \`Record<string, string \\| null \\| undefined>\` | - | Latest lost time keyed by agent \`entityId\` |
| \`customizeColumns\` | \`(baseColumns: BAIColumnType[]) => BAIColumnType[]\` | - | Function to customize table columns |

## Available Sorter Keys
- \`name\`
- \`firstContactAt\`

Use with prefix \`-\` for descending order (e.g., \`'-firstContactAt'\`).
The list is the key set of the v2 \`AgentOrderBy\` input.

## Pre-configured Columns
- **ID / Endpoint**: Agent name and address
- **Region**: Agent region
- **Architecture**: CPU architecture
- **Version**: Agent version — \`defaultHidden\`; the status cell already prints it
- **Starts**: First contact time and running duration
- **Lost At**: When the agent was last observed lost — \`defaultHidden\`; the table reads it from the \`lostAtByAgentId\` prop
- **Allocation**: Used and capacity of each resource slot with progress bars
- **Resource Group**: Resource group name
- **Status**: Agent status, CUDA version, plugin info
- **Schedulable**: Whether agent can schedule new sessions

Hidden-by-default columns are opt-in through the table's column settings.

## Customizing Columns
\`customizeColumns\` receives the base array and its return value is used verbatim.
Match entries on \`column.key\`, never by index — the base list grows, and an index
slice silently drops whichever column moved into the gap.

For other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).
        `,
      },
    },
  },
  argTypes: {
    agentsFragment: {
      control: false,
      description: 'GraphQL fragment reference for agent data',
      table: {
        type: { summary: 'BAIAgentTableFragment$key' },
      },
    },
    onClickAgentName: {
      action: 'agent-name-clicked',
      description: 'Callback when agent name is clicked',
      table: {
        type: { summary: '(agent: AgentInList) => void' },
      },
    },
    onChangeOrder: {
      action: 'order-changed',
      description: 'Callback for sorting with typed order values',
      table: {
        type: { summary: '(order: string | undefined) => void' },
      },
    },
    customizeColumns: {
      control: false,
      description: 'Function to customize table columns',
      table: {
        type: {
          summary: '(baseColumns: BAIColumnType[]) => BAIColumnType[]',
        },
      },
    },
  },
  decorators: [
    (Story, context) => {
      const locale = context.globals.locale || 'en';
      const baiLocale = locales[locale] || locales.en;

      return (
        <BAIConfigProvider
          locale={baiLocale}
          clientPromise={mockClientPromise}
          anonymousClientFactory={mockAnonymousClientFactory}
        >
          <BAIMetaDataProvider deviceMetaData={mockDeviceMetaData}>
            <Story />
          </BAIMetaDataProvider>
        </BAIConfigProvider>
      );
    },
  ],
};

export default meta;
type Story = StoryObj<typeof BAIAgentTable>;

interface QueryResolverProps extends Pick<
  React.ComponentProps<typeof BAIAgentTable>,
  | 'onClickAgentName'
  | 'onChangeOrder'
  | 'customizeColumns'
  | 'loading'
  | 'order'
> {}

const QueryResolver: React.FC<QueryResolverProps> = ({
  onClickAgentName,
  onChangeOrder,
  customizeColumns,
  loading,
  order,
}) => {
  const { adminAgents } = useLazyLoadQuery<BAIAgentTableStoriesQuery>(
    graphql`
      query BAIAgentTableStoriesQuery {
        adminAgents(offset: 0, limit: 100) {
          items {
            id
            ...BAIAgentTableFragment
          }
          totalCount
        }
      }
    `,
    {},
  );

  return (
    <BAIAgentTable
      agentsFragment={adminAgents.items}
      onClickAgentName={onClickAgentName}
      onChangeOrder={onChangeOrder}
      customizeColumns={customizeColumns}
      loading={loading}
      order={order}
      pagination={{
        total: adminAgents.totalCount,
        pageSize: 10,
      }}
    />
  );
};

const generateMockAgent = (id: number, overrides = {}) => ({
  id: btoa(`Agent:00000000-0000-0000-0000-00000000000${id}`),
  entityId: `00000000-0000-0000-0000-00000000000${id}`,
  name: `agent-00${id}`,
  addr: `192.168.1.${100 + id}:6001`,
  region: id % 2 === 0 ? 'us-west-2' : 'us-east-1',
  architecture: 'x86_64',
  firstContactAt: new Date(Date.now() - id * 24 * 60 * 60 * 1000).toISOString(),
  resources: [
    { slotName: 'cpu', capacity: '16', used: '4' },
    { slotName: 'mem', capacity: '34359738368', used: '8589934592' },
    { slotName: 'cuda.device', capacity: '2', used: '1' },
    { slotName: 'cuda.shares', capacity: '2.0', used: '0.5' },
  ],
  status: 'ALIVE',
  resourceGroupId: '00000000-0000-0000-0000-0000000000aa',
  resourceGroup: { name: 'default' },
  computePlugins: [
    {
      pluginName: 'cuda',
      value: JSON.stringify({ version: '12.0.1', cuda_version: '12.0' }),
    },
  ],
  version: '24.03.0',
  schedulable: true,
  ...overrides,
});

const mockAgents = (agents: ReadonlyArray<object>) => ({
  adminAgents: {
    items: agents,
    totalCount: agents.length,
  },
});

/**
 * Basic agent table with mock data showing various agent states and configurations.
 */
export const Default: Story = {
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story:
          'Basic agent table displaying multiple agents with their resource allocations, utilization, and status.',
      },
    },
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        Query: () =>
          mockAgents([
            generateMockAgent(1),
            generateMockAgent(2, { status: 'TERMINATED' }),
            generateMockAgent(3),
            generateMockAgent(4, { schedulable: false }),
            generateMockAgent(5),
          ]),
      }}
    >
      <QueryResolver {...args} />
    </RelayResolver>
  ),
};

/**
 * Agent table with clickable agent names. Click on any agent ID to see the callback in action.
 */
export const WithClickableAgentNames: Story = {
  name: 'ClickableAgentNames',
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates clickable agent names. Click on any agent ID to trigger the callback.',
      },
    },
  },
  render: () => {
    const [selectedAgent, setSelectedAgent] = useState<AgentInList | null>(
      null,
    );

    return (
      <div>
        <div style={{ marginBottom: 16 }}>
          <strong>Selected Agent:</strong>{' '}
          {selectedAgent ? selectedAgent.name : 'None'}
        </div>
        <RelayResolver
          mockResolvers={{
            Query: () =>
              mockAgents([
                generateMockAgent(1),
                generateMockAgent(2),
                generateMockAgent(3),
              ]),
          }}
        >
          <QueryResolver
            onClickAgentName={(agent) => {
              setSelectedAgent(agent);
            }}
          />
        </RelayResolver>
      </div>
    );
  },
};

/**
 * Agent table with custom column configuration using the `customizeColumns` pattern.
 */
export const WithCustomColumns: Story = {
  name: 'CustomColumns',
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates column customization by adding an actions column at the beginning of the table.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Query: () =>
          mockAgents([
            generateMockAgent(1),
            generateMockAgent(2),
            generateMockAgent(3),
          ]),
      }}
    >
      <QueryResolver
        customizeColumns={(baseColumns) => [
          {
            key: 'actions',
            title: 'Actions',
            fixed: 'left',
            width: 100,
            render: (_value, record) => (
              <BAIButton
                size="small"
                onClick={() => alert(`Managing agent: ${record.name}`)}
              >
                Manage
              </BAIButton>
            ),
          },
          ...baseColumns,
        ]}
      />
    </RelayResolver>
  ),
};

/**
 * Agent table in loading state.
 */
export const Loading: Story = {
  name: 'LoadingState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the agent table in a loading state with reduced opacity.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Query: () => mockAgents([generateMockAgent(1), generateMockAgent(2)]),
      }}
    >
      <QueryResolver loading={true} />
    </RelayResolver>
  ),
};

/**
 * Agent table with no agents (empty state).
 */
export const Empty: Story = {
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the agent table when no agents are available.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Query: () => mockAgents([]),
      }}
    >
      <QueryResolver />
    </RelayResolver>
  ),
};

/**
 * Agent table showing different agent statuses (ALIVE, TERMINATED, etc.).
 */
export const DifferentStatuses: Story = {
  name: 'DifferentStatuses',
  parameters: {
    docs: {
      description: {
        story:
          'Displays agents with different statuses to show how the table renders each state.',
      },
    },
  },
  render: () => (
    <RelayResolver
      mockResolvers={{
        Query: () =>
          mockAgents([
            generateMockAgent(1, {
              status: 'ALIVE',
              schedulable: true,
            }),
            generateMockAgent(2, {
              status: 'TERMINATED',
              schedulable: false,
            }),
            generateMockAgent(3, {
              status: 'ALIVE',
              schedulable: false,
            }),
            generateMockAgent(4, {
              status: 'LOST',
              schedulable: false,
            }),
          ]),
      }}
    >
      <QueryResolver />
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
          'Demonstrates a realistic use case combining clickable agent names, sorting, and custom columns.',
      },
    },
  },
  render: () => {
    const [selectedAgent, setSelectedAgent] = useState<AgentInList | null>(
      null,
    );
    const [order, setOrder] = useState<string | undefined>('-firstContactAt');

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
          <div>
            <strong>Selected Agent:</strong>{' '}
            {selectedAgent ? selectedAgent.name : 'None'}
          </div>
          <div>
            <strong>Sort Order:</strong> {order || 'None'}
          </div>
        </div>
        <RelayResolver
          mockResolvers={{
            Query: () =>
              mockAgents([
                generateMockAgent(1),
                generateMockAgent(2, { status: 'TERMINATED' }),
                generateMockAgent(3),
                generateMockAgent(4, { schedulable: false }),
                generateMockAgent(5),
                generateMockAgent(6),
              ]),
          }}
        >
          <QueryResolver
            order={order}
            onClickAgentName={(agent) => setSelectedAgent(agent)}
            onChangeOrder={(newOrder) => setOrder(newOrder)}
            customizeColumns={(baseColumns) => [
              {
                key: 'actions',
                title: 'Actions',
                fixed: 'left',
                width: 100,
                render: (_value, record) => (
                  <BAIButton
                    size="small"
                    type="link"
                    onClick={() => setSelectedAgent(record)}
                  >
                    Select
                  </BAIButton>
                ),
              },
              ...baseColumns,
            ]}
          />
        </RelayResolver>
      </div>
    );
  },
};
