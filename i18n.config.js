const fs = require('fs');
const chalk = require('chalk');

module.exports = {
  input: [
    './src/**/*.ts',
    './react/src/**/*.tsx',
    // Use ! to filter out files or directories
  ],
  output: './',
  options: {
    debug: true,
    removeUnusedKeys: false,
    func: {
      list: ['_t', '_tr', '_text', 't'], // _t for normal text, _tr for HTML text, t for react
      extensions: ['.ts', '.js', '.jsx', '.tsx']
    },
    trans: false,
    lngs: ['en', 'ko', 'de', 'el', 'es', 'fi', 'fr', 'id', 'it', 'ja', 'mn', 'ms', 'pl', 'pt', 'pt-BR', 'ru', 'tr', 'vi', 'zh-CN', 'zh-TW'], // supported languages
    defaultLng: 'en',
    defaultNs: 'resource',
    defaultValue: function(lng, ns, key) {
      if (lng === 'en') {
        // Return key as the default value for English language
        return key;
      }
      // Leave the key out of the other languages, so the UI falls back to English.
      return undefined;
    },
    resource: {
      loadPath: 'resources/i18n/{{lng}}.json',
      savePath: 'resources/i18n/{{lng}}.json',
      jsonIndent: 2,
      lineEnding: '\n'
    },
    nsSeparator: ':', // '.',//false, // namespace separator
    keySeparator: '.', // false, // key separator
    interpolation: {
      prefix: '{{',
      suffix: '}}'
    },
    plural: false
  },
  transform: function customTransform(file, enc, done) {
    'use strict';
    const parser = this.parser;
    const content = fs.readFileSync(file.path, enc);
    let count = 0;

    parser.parseFuncFromString(content, {list: ['_t', '_tr', '_text', 't']}, (key, options) => {
      parser.set(key, Object.assign({}, options, {
        nsSeparator: false,
        keySeparator: '.'
      }));
      ++count;
    });

    let colored = file.path.includes('/react/src') ? chalk.magenta : chalk.yellow;

    if (count > 0) {
      console.log(`i18next-scanner: count=${chalk.cyan(count)}, file=${colored(JSON.stringify(file.relative))}`);
    }

    done();
  }
};
