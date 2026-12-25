import enAstryx from '@lablup/ui-common/locales/en.json';
import { describe, expect, it } from 'vitest';

const locales = import.meta.glob('../*.json');
const astryxLocales = import.meta.glob<Record<string, string>>(
  '../astryx/*.json',
  { eager: true, import: 'default' },
);

const tourKeys = Object.keys(enAstryx).filter((key) =>
  key.startsWith('@astryx.tour.'),
);
// English comes from Astryx itself.
const languages = Object.keys(locales)
  .map((path) => path.slice('../'.length, -'.json'.length))
  .filter((lang) => lang !== 'en');

describe('tour callout strings', () => {
  it('reads the Tour keys from the English catalog', () => {
    expect(tourKeys).toContain('@astryx.tour.done');
  });

  it.each(languages)('are all translated in %s', (lang) => {
    const catalog = astryxLocales[`../astryx/${lang}.json`];
    const missing = tourKeys.filter((key) => !catalog?.[key]);
    expect(missing).toEqual([]);
    expect(catalog['@astryx.tour.stepCount']).toContain('{current, number}');
    expect(catalog['@astryx.tour.stepCount']).toContain('{total, number}');
  });
});
