import { type BAILocale, loadBAILanguage } from '.';
import astryxLocale from './astryx/tr.json';
import 'dayjs/locale/tr';

// Start BUI's own catalog now rather than when BAIConfigProvider first asks.
loadBAILanguage('tr');

const localeValue: BAILocale = {
  lang: 'tr',
  astryxLocale,
};

export default localeValue;
