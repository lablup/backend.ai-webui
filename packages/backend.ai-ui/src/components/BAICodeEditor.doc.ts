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
      'The code editor and read-only code viewer of Backend.AI (ADR 0050). It renders the Astryx CodeEditor from `@lablup/ui-common/lab` and adds what the primitive lacks: its own undo and redo history (CodeEditor writes Tab, Enter and auto-closed brackets to the DOM, which the browser undo stack does not record), Enter that keeps the indentation, typing over a closing bracket or quote, IME-safe keys, a first Escape that stays in the editor, tokenizers for the languages Astryx ships only as values (TOML, GraphQL, Dockerfile, …), and the border colour of the surrounding Form.Item status. It is read-only unless `editable` is set.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Make it the control of a `Form.Item` and validate the text with a `validator` rule of that item; the editor border then shows the item status.',
      },
      {
        guidance: true,
        description:
          'Pass the language as a name (`json`, `yaml`, `toml`, `sh`, …); `detectCodeLanguage(fileName)` gives the name for a file.',
      },
      {
        guidance: false,
        description:
          'Use Astryx CodeEditor directly for an editable field: undo after Tab, Enter or an auto-closed bracket would restore the text only in part.',
      },
    ],
  },
  props: [
    {
      name: 'label',
      type: 'string',
      required: true,
      description: 'The accessible name of the editor.',
    },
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
