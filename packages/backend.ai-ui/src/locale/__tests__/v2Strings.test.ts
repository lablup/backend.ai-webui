// Action names the v2 manager writes to the audit log, listed from the backend.ai source.
import v2AuditActionNames from '../__testdata__/v2AuditActionNames.json';
import { describe, expect, it } from 'vitest';

type Locale = Record<string, Record<string, string>>;
const locales = import.meta.glob<Locale>('../*.json', {
  eager: true,
  import: 'default',
});
const astryxLocales = import.meta.glob<Record<string, string>>(
  '../astryx/*.json',
  { eager: true, import: 'default' },
);

describe('audit log action names', () => {
  it.each(Object.entries(locales))(
    'translates every v2 action in %s',
    (_path, locale) => {
      const missing = v2AuditActionNames.filter(
        (name) => !locale['comp:BAIAuditLogNodes']?.[`ActionName_${name}`],
      );
      expect(missing).toEqual([]);
    },
  );
});

describe('search palette footer', () => {
  it.each(Object.entries(astryxLocales))(
    'translates its hints in %s',
    (_path, locale) => {
      expect(locale).toMatchObject({
        '@astryx.commandPalette.footer.close': expect.any(String),
        '@astryx.commandPalette.footer.navigate': expect.any(String),
        '@astryx.commandPalette.footer.select': expect.any(String),
      });
    },
  );
});
