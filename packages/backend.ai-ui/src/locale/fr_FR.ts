import { type BAILocale, loadBAILanguage } from '.';
import astryxLocale from './astryx/fr.json';
import 'dayjs/locale/fr';

// Start BUI's own catalog now rather than when BAIConfigProvider first asks.
loadBAILanguage('fr');

const localeValue: BAILocale = {
  lang: 'fr',
  astryxLocale,
};

export default localeValue;
