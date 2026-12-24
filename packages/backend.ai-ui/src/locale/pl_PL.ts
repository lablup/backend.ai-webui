import { type BAILocale, loadBAILanguage } from '.';
import astryxLocale from './astryx/pl.json';
import 'dayjs/locale/pl';

// Start BUI's own catalog now rather than when BAIConfigProvider first asks.
loadBAILanguage('pl');

const localeValue: BAILocale = {
  lang: 'pl',
  astryxLocale,
};

export default localeValue;
