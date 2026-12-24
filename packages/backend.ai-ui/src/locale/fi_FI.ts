import { type BAILocale, loadBAILanguage } from '.';
import astryxLocale from './astryx/fi.json';
import 'dayjs/locale/fi';

// Start BUI's own catalog now rather than when BAIConfigProvider first asks.
loadBAILanguage('fi');

const localeValue: BAILocale = {
  lang: 'fi',
  astryxLocale,
};

export default localeValue;
