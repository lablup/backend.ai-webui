import { type BAILocale, loadBAILanguage } from '.';
import astryxLocale from './astryx/el.json';
import 'dayjs/locale/el';

// Start BUI's own catalog now rather than when BAIConfigProvider first asks.
loadBAILanguage('el');

const localeValue: BAILocale = {
  lang: 'el',
  astryxLocale,
};

export default localeValue;
