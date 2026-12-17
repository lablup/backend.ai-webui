import RelayResolver from '../../tests/RelayResolver';
import BAIDomainSelect from './BAIDomainSelect';
import type { Meta, StoryObj } from '@storybook/react-vite';

const sampleActiveDomains = [
  { name: 'default' },
  { name: 'research' },
  { name: 'production' },
];

const sampleManyDomains = Array.from({ length: 15 }, (_, i) => ({
  name: `domain-${i + 1}`,
}));

/**
 * BAIDomainSelect is a specialized Select component that fetches and displays
 * Backend.AI domains using GraphQL.
 *
 * Key features:
 * - Automatic data fetching via GraphQL query
 * - Built-in internationalization
 *
 * @see BAIDomainSelect.tsx for implementation details
 */
const meta: Meta<typeof BAIDomainSelect> = {
  title: 'Fragments/BAIDomainSelect',
  component: BAIDomainSelect,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
**BAIDomainSelect** extends [Ant Design Select](https://ant.design/components/select) to fetch and display Backend.AI domains.

## Features
- Fetches domains from GraphQL query \`BAIDomainSelectQuery\`
- Lists the ready domains ordered by name; the value is the domain name
- Built-in placeholder with i18n support
- Uses \`fetchPolicy: 'store-and-network'\` for data freshness

## GraphQL Query
\`\`\`graphql
query BAIDomainSelectQuery($limit: Int!) {
  adminDomains(filter: { state: { equals: READY } }, orderBy: [{ name: ASC }], limit: $limit) {
    items {
      id
      name
    }
  }
}
\`\`\`

## Usage
\`\`\`tsx
<BAIDomainSelect
  placeholder="Select a domain"
  onChange={(value) => console.log(value)}
/>
\`\`\`

For all other props, refer to [Ant Design Select](https://ant.design/components/select).
        `,
      },
    },
  },
  argTypes: {
    placeholder: {
      control: { type: 'text' },
      description: 'Placeholder text when no value is selected',
      table: {
        type: { summary: 'string' },
      },
    },
    disabled: {
      control: { type: 'boolean' },
      description: 'Whether the select is disabled',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    allowClear: {
      control: { type: 'boolean' },
      description: 'Show clear button',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    onChange: {
      action: 'changed',
      description: 'Callback when selection changes',
    },
  },
};

export default meta;
type Story = StoryObj<typeof BAIDomainSelect>;

/**
 * Basic usage listing the ready domains.
 */
export const Default: Story = {
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic usage, showing 3 domains.',
      },
    },
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminDomains: { items: sampleActiveDomains },
        }),
      }}
    >
      <BAIDomainSelect {...args} style={{ width: '300px' }} />
    </RelayResolver>
  ),
};

/**
 * Empty state when no domains are available.
 */
export const Empty: Story = {
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the component when no domains are returned from the API.',
      },
    },
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminDomains: { items: [] },
        }),
      }}
    >
      <BAIDomainSelect {...args} style={{ width: '300px' }} />
    </RelayResolver>
  ),
};

/**
 * Disabled state of the select.
 */
export const Disabled: Story = {
  name: 'DisabledState',
  parameters: {
    docs: {
      description: {
        story:
          'Shows the component in a disabled state where users cannot interact with it.',
      },
    },
  },
  args: {
    disabled: true,
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminDomains: { items: sampleActiveDomains },
        }),
      }}
    >
      <BAIDomainSelect {...args} style={{ width: '300px' }} />
    </RelayResolver>
  ),
};

/**
 * Select with clear button enabled.
 */
export const WithClearButton: Story = {
  name: 'ClearButton',
  parameters: {
    docs: {
      description: {
        story:
          'Select with allowClear enabled, allowing users to clear their selection.',
      },
    },
  },
  args: {
    allowClear: true,
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminDomains: { items: sampleActiveDomains },
        }),
      }}
    >
      <BAIDomainSelect {...args} style={{ width: '300px' }} />
    </RelayResolver>
  ),
};

/**
 * Select with custom placeholder text.
 */
export const WithCustomPlaceholder: Story = {
  name: 'CustomPlaceholder',
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates using a custom placeholder instead of the default.',
      },
    },
  },
  args: {
    placeholder: 'Choose a domain...',
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminDomains: { items: sampleActiveDomains },
        }),
      }}
    >
      <BAIDomainSelect {...args} style={{ width: '300px' }} />
    </RelayResolver>
  ),
};

/**
 * Select with many domain options.
 */
export const ManyDomains: Story = {
  name: 'ManyOptions',
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates the component with a large number of domains, showing scrollable dropdown behavior.',
      },
    },
  },
  args: {
    showSearch: true,
    allowClear: true,
  },
  render: (args) => (
    <RelayResolver
      mockResolvers={{
        Query: () => ({
          adminDomains: { items: sampleManyDomains },
        }),
      }}
    >
      <BAIDomainSelect {...args} style={{ width: '300px' }} />
    </RelayResolver>
  ),
};
