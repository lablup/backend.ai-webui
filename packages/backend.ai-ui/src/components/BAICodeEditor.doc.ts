import type { ComponentDoc } from '@astryxdesign/cli/authoring';

export const docs = {
  type: 'component',
  name: 'BAICodeEditor',
  displayName: 'BAI Code Editor',
  category: 'Data Input',
  keywords: [
    'code',
    'editor',
    'viewer',
    'json',
    'yaml',
    'toml',
    'shell script',
    'syntax highlighting',
    'form field',
  ],
  usage: {
    description:
      "The code editor and read-only code viewer of Backend.AI (ADR 0050): the adapter over ui-common's CodeEditor from `@lablup/ui-common/lab`, which owns the editing (its own undo history, Enter that keeps the indentation, IME-safe keys, a first Escape that stays in the editor, highlighting by language name). It maps Backend.AI's prop names and defaults onto it: read-only unless `editable` is set, line numbers on, 200 px high, and `value` may be left uncontrolled. Every other CodeEditor prop passes through, including the required `label`, the accessible name of the editor.",
    bestPractices: [
      {
        guidance: true,
        description:
          "Make it the control of a `Form.Item` and validate the text with a `validator` rule of that item. It does not show the item status: show the issues outside the editor (ADR 0050, section 3). The item's `aria-describedby` and `aria-invalid` go onto the textbox, so give the element that shows the issues the id the item names.",
      },
      {
        guidance: true,
        description:
          'Pass the language as a name (`json`, `yaml`, `toml`, `sh`, …); `detectCodeLanguage(fileName)` gives the name for a file.',
      },
      {
        guidance: false,
        description:
          'Use CodeEditor from `@lablup/ui-common/lab` directly in the app: it has none of these defaults, and its `value` must be controlled.',
      },
    ],
  },
  props: [
    {
      name: 'value',
      type: 'string',
      description:
        'The text. Leave it undefined for an uncontrolled editor that starts empty.',
    },
    {
      name: 'onChange',
      type: '(value: string) => void',
      description:
        'Fired with the new text. The extra newline shown after a text that ends with one is never part of it.',
    },
    {
      name: 'language',
      type: 'string',
      description: 'The highlighting language name. Defaults to `sh`.',
    },
    {
      name: 'editable',
      type: 'boolean',
      description: 'Allows editing. Defaults to `false` (a viewer).',
    },
    {
      name: 'isLocked',
      type: 'boolean',
      description:
        'An editable editor whose text cannot change for now, as while a submit is checked: it is read-only, marked busy, and a translucent film covers it.',
    },
    {
      name: 'showLineNumbers',
      type: 'boolean',
      description: 'Shows the line number gutter. Defaults to `true`.',
    },
    {
      name: 'lineWrapping',
      type: 'boolean',
      description: 'Wraps long lines; line numbers are hidden while it is on.',
    },
    {
      name: 'height',
      type: 'number | string',
      description: 'The fixed height of the editor. Defaults to `200`.',
    },
  ],
  examples: [
    {
      label: 'A JSON field validated as a Form rule',
      code: `<Form.Item name="json" rules={[{ validator: validateJson }]}>
  <BAICodeEditor label="Settings JSON" language="json" editable height="100%" />
</Form.Item>`,
    },
    {
      label: 'A read-only viewer',
      code: `<BAICodeEditor
  label="Details"
  value={JSON.stringify(data, null, 2)}
  language="json"
/>`,
    },
  ],
} satisfies ComponentDoc;

export default docs;
