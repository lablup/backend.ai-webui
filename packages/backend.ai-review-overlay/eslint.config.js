import { base } from 'eslint-config-bai';
import importPlugin from 'eslint-plugin-import';
import globals from 'globals';

const astryxMessage =
  'Import Astryx through @lablup/ui-common: @astryxdesign/core/<X> -> @lablup/ui-common/<X>, @astryxdesign/lab -> @lablup/ui-common/lab (ADR 0009).';

export default [
  ...base,

  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2016,
      },
    },
    plugins: {
      import: importPlugin,
    },
    rules: {
      'import/no-duplicates': 'error',
    },
  },

  {
    files: ['**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@astryxdesign/*'],
              message: astryxMessage,
            },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        ...[
          'ImportExpression[source.value=/^@astryxdesign\\u002F/]',
          'ImportExpression > TemplateLiteral.source[quasis.0.value.cooked=/^@astryxdesign\\u002F/]',
          "CallExpression[callee.name='require'][arguments.0.value=/^@astryxdesign\\u002F/]",
          'TSImportType[argument.literal.value=/^@astryxdesign\\u002F/]',
        ].map((selector) => ({ selector, message: astryxMessage })),
      ],
    },
  },

  {
    files: ['**/*.test.*'],
    rules: {
      'no-console': 'off',
    },
  },
];
