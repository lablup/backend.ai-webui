import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAIField',
  displayName: 'BAI Field',
  category: 'Form Controls',
  keywords: ['field', 'label', 'label tooltip', 'help icon', 'question mark'],
  usage: {
    description:
      'Astryx Field with one difference: `labelTooltip` is shown from the shared question icon (BAIQuestionIconWithTooltip) after the label, not from the Astryx info button, so a field label reads like every other hinted label in the product. Without `labelTooltip`, or with `isLabelHidden`, it renders Field unchanged. With it, the visible label row is drawn by the wrapper and Field keeps its own label for assistive technology, so the control has one accessible name; clicking the visible label focuses and clicks the control as a native label does.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Use it for a standalone control that needs a hinted label outside a Form.Item.',
      },
      {
        guidance: false,
        description:
          'Use it inside Form.Item; Form.Item owns the label there and takes its own `tooltip`.',
      },
    ],
  },
  props: [
    {
      name: 'label',
      type: 'string',
      description: 'Visible label and accessible name of the control.',
      required: true,
    },
    {
      name: 'inputID',
      type: 'string',
      description: 'The id of the control the label points at.',
      required: true,
    },
    {
      name: 'labelTooltip',
      type: 'ReactNode',
      description: 'Help shown from a question icon after the label.',
    },
    {
      name: 'width',
      type: 'number | string',
      description: 'Width of the whole field, label row included.',
    },
  ],
  examples: [
    {
      label: 'Hinted label on a select',
      code: `<BAIField
  label={t('data.folders.MountPermission')}
  labelTooltip={t('data.folders.MountPermissionDesc')}
  inputID={id}
>
  <BAISelect id={id} options={options} />
</BAIField>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
