import { type BAILocale, loadBAILanguage } from '.';
import astryxLocale from './astryx/de.json';
import 'dayjs/locale/de';

// Start BUI's own catalog now rather than when BAIConfigProvider first asks.
loadBAILanguage('de');

const localeValue: BAILocale = {
  lang: 'de',
  astryxLocale,
};

export default localeValue;
