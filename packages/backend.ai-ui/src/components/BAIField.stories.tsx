import BAIField from './BAIField';
import BAISelect from './BAISelect';
import { Field } from '@lablup/ui-common/Field';
import { HStack } from '@lablup/ui-common/Stack';
import type { Meta, StoryObj } from '@storybook/react-vite';

const OPTIONS = [
  { label: 'Read only', value: 'ro' },
  { label: 'Read & write', value: 'rw' },
];

const meta: Meta<typeof BAIField> = {
  title: 'Input/BAIField',
  component: BAIField,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Astryx `Field` whose `labelTooltip` is shown from the shared question icon (`BAIQuestionIconWithTooltip`) after the label.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof BAIField>;

export const Default: Story = {
  name: 'Basic',
  args: {
    label: 'Mount Permission',
    labelTooltip: 'How the folder is mounted in a session.',
    inputID: 'bai-field-basic',
    width: 200,
    children: (
      <BAISelect
        id="bai-field-basic"
        showSearch={false}
        options={OPTIONS}
        defaultValue="ro"
        style={{ width: '100%' }}
      />
    ),
  },
};

// The hinted label lines up with a plain Field label in the same row.
export const NextToPlainField: Story = {
  render: () => (
    <HStack gap={2} align="end">
      <Field label="Project" inputID="bai-field-plain">
        <BAISelect
          id="bai-field-plain"
          showSearch={false}
          options={OPTIONS}
          defaultValue="rw"
          style={{ width: 160 }}
        />
      </Field>
      <BAIField
        label="Permission"
        labelTooltip="What the recipient can do with the folder."
        inputID="bai-field-hinted"
      >
        <BAISelect
          id="bai-field-hinted"
          showSearch={false}
          options={OPTIONS}
          defaultValue="ro"
          style={{ width: 160 }}
        />
      </BAIField>
      <BAIField
        label="Mount Permission"
        labelTooltip="How the folder is mounted in a session."
        inputID="bai-field-disabled"
        isDisabled
      >
        <BAISelect
          id="bai-field-disabled"
          showSearch={false}
          options={OPTIONS}
          defaultValue="ro"
          disabled
          style={{ width: 160 }}
        />
      </BAIField>
    </HStack>
  ),
};
