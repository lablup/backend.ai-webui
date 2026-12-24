import BAIFlex from './BAIFlex';
import BAISelect from './BAISelect';
import BAIText from './BAIText';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta: Meta<typeof BAISelect> = {
  title: 'Select/BAISelect',
  component: BAISelect,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
**BAISelect** extends [Ant Design Select](https://ant.design/components/select).

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`ghost\` | \`boolean\` | \`false\` | Transparent background style |
| \`autoSelectOption\` | \`boolean \\| (options) => value\` | - | Auto-select first option when empty |
| \`tooltip\` | \`string\` | \`''\` | Tooltip text for the select |
| \`footer\` | \`ReactNode \\| string\` | - | Custom footer in dropdown |
| \`endReached\` | \`() => void\` | - | Callback when scroll reaches end |
| \`searchAction\` | \`(value: string) => Promise<void>\` | - | Async search with transition |
| \`atBottomThreshold\` | \`number\` | \`30\` | Threshold for bottom detection (px) |
| \`atBottomStateChange\` | \`(atBottom: boolean) => void\` | - | Callback for bottom state changes |
| \`showTooltipOnEllipsis\` | \`boolean\` | \`true\` | Single mode, text triggers (not rich \`optionLabelProp="children"\`): whole selected label in a tooltip while the trigger truncates it |

There is no \`header\` prop. To put a title above options, group them (\`{ label, options }\` or \`BAISelectOptionGroup\`); each group renders as a section with its label as the title.

For all other props, refer to [Ant Design Select](https://ant.design/components/select).
        `,
      },
    },
  },
  argTypes: {
    // BAI-specific props - document fully
    showTooltipOnEllipsis: {
      control: { type: 'boolean' },
      description:
        'Single mode, text triggers only (not rich optionLabelProp="children"): shows the whole selected label in a tooltip while the trigger truncates it',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'true' },
      },
    },
    ghost: {
      control: { type: 'boolean' },
      description: 'Transparent background style',
      table: {
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    autoSelectOption: {
      control: { type: 'boolean' },
      description: 'Auto-select first option when value is empty',
      table: {
        type: { summary: 'boolean | (options) => value' },
        defaultValue: { summary: '-' },
      },
    },
    tooltip: {
      control: { type: 'text' },
      description: 'Tooltip text displayed on hover',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: "''" },
      },
    },
    footer: {
      control: false,
      description: 'Custom footer content in dropdown',
      table: {
        type: { summary: 'ReactNode | string' },
        defaultValue: { summary: '-' },
      },
    },
    endReached: {
      control: false,
      description: 'Callback when scroll reaches end (for infinite scroll)',
      table: {
        type: { summary: '() => void' },
        defaultValue: { summary: '-' },
      },
    },
    searchAction: {
      control: false,
      description: 'Async search action with React transition',
      table: {
        type: { summary: '(value: string) => Promise<void>' },
        defaultValue: { summary: '-' },
      },
    },
    atBottomThreshold: {
      control: { type: 'number' },
      description: 'Threshold for bottom detection in pixels',
      table: {
        type: { summary: 'number' },
        defaultValue: { summary: '30' },
      },
    },
    atBottomStateChange: {
      control: false,
      description: 'Callback for bottom state changes',
      table: {
        type: { summary: '(atBottom: boolean) => void' },
        defaultValue: { summary: '-' },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof BAISelect>;

const sampleOptions = [
  { label: 'Option 1', value: 'option1' },
  { label: 'Option 2', value: 'option2' },
  { label: 'Option 3', value: 'option3' },
  { label: 'Option 4', value: 'option4' },
];

const sampleTruncatableOptions = [
  {
    label: 'cr.backend.ai/stable/python-tensorflow:2.15-py311-cuda12.3',
    value: 'long',
  },
  { label: 'Short', value: 'short' },
];

// Default story with interactive controls
export const Default: Story = {
  name: 'Basic',
  args: {
    options: sampleOptions,
    placeholder: 'Select an option',
    style: { width: 200 },
    ghost: false,
    autoSelectOption: false,
  },
};

// Ghost style comparison
export const GhostStyle: Story = {
  render: () => (
    <BAIFlex
      direction="column"
      gap="md"
      style={{ padding: 24, background: '#1890ff' }}
    >
      <BAIFlex direction="column" gap="xs">
        <BAIText style={{ color: 'white' }}>Ghost Style (Transparent)</BAIText>
        <BAISelect
          options={sampleOptions}
          placeholder="Select option"
          ghost={true}
          style={{ width: 200 }}
        />
      </BAIFlex>
      <BAIFlex direction="column" gap="xs">
        <BAIText style={{ color: 'white' }}>Normal Style</BAIText>
        <BAISelect
          options={sampleOptions}
          placeholder="Select option"
          ghost={false}
          style={{ width: 200 }}
        />
      </BAIFlex>
    </BAIFlex>
  ),
};

// Auto-select option
export const AutoSelectOption: Story = {
  render: () => {
    const [value1, setValue1] = useState<string>();
    const [value2, setValue2] = useState<string>();

    return (
      <BAIFlex direction="column" gap="md">
        <BAIFlex direction="column" gap="xs">
          <BAIText>Auto-select enabled (first option selected)</BAIText>
          <BAISelect
            options={sampleOptions}
            placeholder="Auto-selects first option"
            autoSelectOption={true}
            value={value1}
            onChange={setValue1}
            style={{ width: 250 }}
          />
          <BAIText type="secondary">Selected: {value1 || 'None'}</BAIText>
        </BAIFlex>
        <BAIFlex direction="column" gap="xs">
          <BAIText>Auto-select disabled</BAIText>
          <BAISelect
            options={sampleOptions}
            placeholder="Select manually"
            autoSelectOption={false}
            value={value2}
            onChange={setValue2}
            style={{ width: 250 }}
          />
          <BAIText type="secondary">Selected: {value2 || 'None'}</BAIText>
        </BAIFlex>
      </BAIFlex>
    );
  },
};

// Tooltip feature
export const WithTooltip: Story = {
  render: () => (
    <BAIFlex direction="column" gap="md">
      <BAIFlex direction="column" gap="xs">
        <BAIText>Hover over the select to see tooltip</BAIText>
        <BAISelect
          options={sampleOptions}
          placeholder="Select an option"
          tooltip="This is a helpful tooltip message"
          style={{ width: 250 }}
        />
      </BAIFlex>
    </BAIFlex>
  ),
};

export const MultipleSelectionTooltip: Story = {
  name: 'MultipleSelectionTooltip',
  parameters: {
    docs: {
      description: {
        story:
          'In multiple mode the trigger names three labels, then "+N". With `showSelectedOptionsTooltip`, hovering or focusing it lists every selected label; without it there is no tooltip.',
      },
    },
  },
  render: () => (
    <BAIFlex direction="column" gap="md">
      <BAISelect
        mode="multiple"
        aria-label="With tooltip"
        showSelectedOptionsTooltip
        options={sampleOptions}
        defaultValue={['option1', 'option2', 'option3', 'option4']}
        style={{ width: 250 }}
      />
      <BAISelect
        mode="multiple"
        aria-label="Without tooltip"
        options={sampleOptions}
        defaultValue={['option1', 'option2', 'option3', 'option4']}
        style={{ width: 250 }}
      />
    </BAIFlex>
  ),
};

export const TruncatedValueTooltip: Story = {
  name: 'TruncatedValueTooltip',
  // The tooltip needs a hover, so a still frame shows only the triggers.
  tags: ['no-vrt'],
  parameters: {
    docs: {
      description: {
        story:
          'In single mode a selected label the trigger cuts off with an ellipsis is shown whole in a tooltip on hover or focus. It is on by default; `showTooltipOnEllipsis={false}` turns it off. A label that fits gets no tooltip.',
      },
    },
  },
  render: () => {
    const [withTooltip, setWithTooltip] = useState('long');
    const [tooltipOff, setTooltipOff] = useState('long');
    const [fits, setFits] = useState('short');
    return (
      <BAIFlex direction="column" gap="md">
        <BAISelect
          aria-label="Truncated, with tooltip"
          options={sampleTruncatableOptions}
          value={withTooltip}
          onChange={setWithTooltip}
          style={{ width: 200 }}
        />
        <BAISelect
          aria-label="Truncated, tooltip off"
          showTooltipOnEllipsis={false}
          options={sampleTruncatableOptions}
          value={tooltipOff}
          onChange={setTooltipOff}
          style={{ width: 200 }}
        />
        <BAISelect
          aria-label="Fits, no tooltip"
          options={sampleTruncatableOptions}
          value={fits}
          onChange={setFits}
          style={{ width: 200 }}
        />
      </BAIFlex>
    );
  },
};

// Footer in dropdown
export const WithFooter: Story = {
  render: () => (
    <BAIFlex direction="column" gap="md">
      <BAIFlex direction="column" gap="xs">
        <BAIText>Select with custom footer (string)</BAIText>
        <BAISelect
          options={sampleOptions}
          placeholder="Open dropdown to see footer"
          footer="Total: 4 options"
          style={{ width: 250 }}
        />
      </BAIFlex>
      <BAIFlex direction="column" gap="xs">
        <BAIText>Select with custom footer (ReactNode)</BAIText>
        <BAISelect
          options={sampleOptions}
          placeholder="Open dropdown"
          footer={
            <BAIText type="secondary" style={{ fontSize: '12px' }}>
              Custom footer content
            </BAIText>
          }
          style={{ width: 250 }}
        />
      </BAIFlex>
    </BAIFlex>
  ),
};

// Infinite scroll with endReached
export const InfiniteScroll: Story = {
  render: () => {
    const [options, setOptions] = useState(
      Array.from({ length: 20 }, (_, i) => ({
        label: `Option ${i + 1}`,
        value: `option${i + 1}`,
      })),
    );
    const [loading, setLoading] = useState(false);

    const handleEndReached = () => {
      if (loading) return;

      setLoading(true);
      // Simulate loading more options
      setTimeout(() => {
        const currentLength = options.length;
        const newOptions = Array.from({ length: 10 }, (_, i) => ({
          label: `Option ${currentLength + i + 1}`,
          value: `option${currentLength + i + 1}`,
        }));
        setOptions([...options, ...newOptions]);
        setLoading(false);
      }, 1000);
    };

    return (
      <BAIFlex direction="column" gap="xs">
        <BAIText>Scroll to bottom to load more options</BAIText>
        <BAISelect
          options={options}
          placeholder="Scroll down to load more"
          endReached={handleEndReached}
          loading={loading}
          footer={
            loading ? 'Loading more...' : `${options.length} options loaded`
          }
          style={{ width: 250 }}
        />
      </BAIFlex>
    );
  },
};

// Async search with searchAction
export const AsyncSearch: Story = {
  render: () => {
    const [options, setOptions] = useState(sampleOptions);

    const handleSearch = async (value: string) => {
      // Simulate async search
      await new Promise((resolve) => setTimeout(resolve, 500));

      if (!value) {
        setOptions(sampleOptions);
      } else {
        const filtered = sampleOptions.filter((opt) =>
          opt.label.toLowerCase().includes(value.toLowerCase()),
        );
        setOptions(filtered);
      }
    };

    return (
      <BAIFlex direction="column" gap="xs">
        <BAIText>Type to search with async action</BAIText>
        <BAISelect
          options={options}
          placeholder="Type to search..."
          searchAction={handleSearch}
          showSearch
          filterOption={false}
          style={{ width: 250 }}
        />
      </BAIFlex>
    );
  },
};

export const DisabledOptionReason: Story = {
  name: 'Disabled Option With Reason',
  args: {
    options: [
      { label: 'AK1A2B3C4D', value: 'ak1' },
      {
        label: 'AK9Z8Y7X6W',
        value: 'ak2',
        disabled: { reason: 'This keypair is inactive.' },
      },
      { label: 'AK5E6F7G8H', value: 'ak3' },
    ],
    placeholder: 'Select an access key',
    style: { width: 280 },
  },
};
