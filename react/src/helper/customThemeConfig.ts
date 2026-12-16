/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { fetchAppConfigOnce } from '../hooks/useWebUIConfig';
import {
  fetchPublicDomainConfigOnce,
  resolvePublicConfigTarget,
  type PublicConfigTarget,
  type PublicDomainConfigSlice,
} from './publicAppConfig';
import { cloneDeep, isArray, isNil, isPlainObject, isString } from 'lodash-es';

/**
 * The v2 appearance document (FR-3605): `theme` carries what feeds the Astryx
 * pipeline, `branding` the structural metadata no token can express. The same
 * shape is shipped as `resources/theme.json` and stored wholesale as a
 * domain's `appearance` slice of `publicConfigByDomain` (FR-1964). Seed values
 * follow Astryx `TokenValue` semantics: a string applies to both schemes, a
 * `[light, dark]` tuple splits them. v1 (antd-shaped) documents are NOT
 * readable — see the migration guide in the FR-3605 release notes.
 */
export type BAIThemeSeedValue = string | [light: string, dark: string];

export type BAIThemeSeeds = {
  /** Brand accent (was antd `colorPrimary`). Also seeds the brand role. */
  accent?: BAIThemeSeedValue;
  /** Link color (was `colorLink`); rendered as `--color-link`. */
  link?: BAIThemeSeedValue;
  /** Info color (was `colorInfo`); also seeds the admin role accent. */
  info?: BAIThemeSeedValue;
  error?: BAIThemeSeedValue;
  /** Success color; also seeds the secondary role accent. */
  success?: BAIThemeSeedValue;
  warning?: BAIThemeSeedValue;
};

export type BAIThemeFamily = {
  seeds?: BAIThemeSeeds;
  /** Header band background (was `components.Layout.headerBg`). */
  headerBg?: BAIThemeSeedValue;
  /** Header band background on system admin pages. */
  headerBgAdmin?: BAIThemeSeedValue;
};

export type BAIThemeConfig = {
  fontFamily?: string;
  /** Forces the sider chrome's polarity regardless of the page scheme. */
  siderMode?: 'light' | 'dark';
  /** Selectable families keyed by family id; `default` must exist. */
  families?: Record<string, BAIThemeFamily>;
};

export type LogoConfig = {
  src: string;
  srcCollapsed: string;
  srcDark?: string;
  srcCollapsedDark?: string;
  alt?: string;
  href?: string;
  size?: {
    width?: number;
    height?: number;
  };
  sizeCollapsed?: {
    width?: number;
    height?: number;
  };
  loginLogoSrc?: string;
  loginLogoSrcDark?: string;
  loginLogoSize?: {
    width?: number;
    height?: number;
  };
  aboutLogoSrc?: string;
  aboutLogoSrcDark?: string;
  aboutLogoSize?: {
    width?: number;
    height?: number;
  };
  /** @deprecated Use `aboutLogoSize` instead. */
  aboutModalSize?: {
    width?: number;
    height?: number;
  };
};

export type BAIBrandingConfig = {
  logo?: LogoConfig;
  companyName?: string;
  brandName?: string;
  /** Family selector labels keyed by family id; falls back to the id. */
  familyLabels?: Record<string, string>;
};

export const APPEARANCE_SCHEMA_VERSION = 2;

export type BAIAppearanceConfig = {
  $schema?: string;
  schemaVersion: typeof APPEARANCE_SCHEMA_VERSION;
  theme?: BAIThemeConfig;
  branding?: BAIBrandingConfig;
};

/** Per-domain subKey of `publicConfigByDomain` holding the v2 document. */
export const DOMAIN_APPEARANCE_CONFIG_KEY = 'appearance';

/**
 * Resolve a seed value for one scheme (string = both schemes). A tuple with
 * a missing/non-string dark entry reuses the light one, matching the theme
 * recipe's `seedPairFromValue`, so both consumers render the same color.
 */
export const pickSeed = (
  value: BAIThemeSeedValue | undefined,
  mode: 'light' | 'dark',
): string | undefined => {
  if (isString(value)) {
    return value;
  }
  if (isArray(value)) {
    const light = isString(value[0]) ? value[0] : undefined;
    if (mode === 'light') {
      return light;
    }
    return isString(value[1]) ? value[1] : light;
  }
  return undefined;
};

const logAppearanceError = (message: string) =>
  // eslint-disable-next-line no-console -- module-scope diagnostics; no logger exists outside React here
  console.error(`[appearance] ${message}`);

const NEUTRAL_FALLBACK =
  "rendering Astryx's neutral theme (no Backend.AI colors)";

/**
 * Accept only structurally valid v2 documents, and say why when one is not.
 * A rejected document renders brand-less, so the rejection is loud. `default`
 * must exist in `theme.families` (the family the app boots into and falls
 * back to); its absence is accepted but reported for the same reason.
 */
export const pickValidAppearanceConfig = (
  input: unknown,
  source: string,
): BAIAppearanceConfig | undefined => {
  if (!isPlainObject(input)) {
    logAppearanceError(`${source} is not a JSON object; ${NEUTRAL_FALLBACK}.`);
    return undefined;
  }
  const doc = input as Record<string, unknown>;
  if (doc.schemaVersion !== APPEARANCE_SCHEMA_VERSION) {
    logAppearanceError(
      `${source} does not match the theme schema (resources/theme.schema.json): ` +
        `"schemaVersion": ${APPEARANCE_SCHEMA_VERSION} is required ` +
        `(got ${JSON.stringify(doc.schemaVersion)}); ${NEUTRAL_FALLBACK}.`,
    );
    return undefined;
  }
  const families = (doc.theme as Record<string, unknown> | undefined)?.families;
  if (
    !isPlainObject((families as Record<string, unknown> | undefined)?.default)
  ) {
    logAppearanceError(
      `${source} has no theme.families.default entry; ` +
        `the default family is ${NEUTRAL_FALLBACK}.`,
    );
  }
  return doc as BAIAppearanceConfig;
};

type AppearanceStore = {
  /** The shipped/operator `resources/theme.json` (v2), untouched. */
  staticDoc?: BAIAppearanceConfig;
  /** The current domain's saved `appearance` slice, if any. */
  domainDoc?: BAIAppearanceConfig;
  /**
   * The domain slice wholesale, else theme.json — with the dev-server header
   * color applied. What the providers render.
   */
  appliedDoc?: BAIAppearanceConfig;
};

const store: AppearanceStore = {};

/** The applied document: the domain slice wholesale, else theme.json. */
export const getCustomTheme = (): BAIAppearanceConfig | undefined =>
  store.appliedDoc;

/**
 * `useSyncExternalStore` subscription for the applied document. React re-reads
 * the snapshot right after subscribing, so a document that settles between a
 * component's first render and its subscription is not missed.
 */
export const subscribeCustomTheme = (onChange: () => void) => {
  document.addEventListener('custom-theme-loaded', onChange);
  return () => document.removeEventListener('custom-theme-loaded', onChange);
};

/** The pristine shipped document (Branding editor seed/reset source). */
export const getStaticAppearanceConfig = (): BAIAppearanceConfig | undefined =>
  store.staticDoc;

/** The saved domain document (Branding editor prefill source). */
export const getDomainAppearanceConfig = (): BAIAppearanceConfig | undefined =>
  store.domainDoc;

const GENERIC_FAMILIES = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-serif',
  'ui-sans-serif',
  'ui-monospace',
  'ui-rounded',
  'emoji',
  'math',
  'fangsong',
]);

function parseFontFamilies(fontFamily: string): string[] {
  return fontFamily
    .split(',')
    .map((f) => f.trim().replace(/^['"]|['"]$/g, ''))
    .filter((f) => f.length > 0)
    .filter((f) => !GENERIC_FAMILIES.has(f.toLowerCase()))
    .filter((f) => !f.startsWith('-'));
}

function normalizeFontName(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-');
}

function injectFontCSS(fontFamilies: string[]) {
  const seen = new Set<string>();
  for (const family of fontFamilies) {
    const normalized = normalizeFontName(family);
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    const href = `resources/fonts/${normalized}/${normalized}.css`;
    if (document.querySelector(`link[href="${href}"]`)) continue;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
}

const appearanceFromSlice = (
  slice: PublicDomainConfigSlice | undefined,
  target: PublicConfigTarget,
): BAIAppearanceConfig | undefined => {
  const doc = slice?.[DOMAIN_APPEARANCE_CONFIG_KEY];
  // No saved slice is the normal case; only a present-but-invalid one warns.
  return isNil(doc)
    ? undefined
    : pickValidAppearanceConfig(
        doc,
        `publicConfigByDomain[${target.domainName}].appearance`,
      );
};

/**
 * The domain's saved `appearance` slice out of the one anonymous
 * `publicConfigByDomain` read per page load (`publicAppConfig.ts`). A
 * session that cannot fetch it keeps theme.json until the next reload —
 * accepted per FR-1964; there is no retry and no connect listener.
 */
const fetchDomainDoc = async (): Promise<BAIAppearanceConfig | undefined> => {
  try {
    const { config } = await fetchAppConfigOnce();
    const target = resolvePublicConfigTarget(config);
    if (!target) {
      return undefined;
    }
    return appearanceFromSlice(
      await fetchPublicDomainConfigOnce(target),
      target,
    );
  } catch (error) {
    logAppearanceError(
      `the domain appearance document could not be fetched (${String(error)}).`,
    );
    return undefined;
  }
};

const fetchStaticDoc = async (): Promise<BAIAppearanceConfig | undefined> => {
  let response: Response;
  try {
    response = await fetch('resources/theme.json');
  } catch (error) {
    logAppearanceError(`theme.json could not be fetched (${String(error)}).`);
    return undefined;
  }
  if (!response.ok) {
    logAppearanceError(`theme.json responded HTTP ${response.status}.`);
    return undefined;
  }
  try {
    return pickValidAppearanceConfig(await response.json(), 'theme.json');
  } catch (error) {
    logAppearanceError(`theme.json is not valid JSON (${String(error)}).`);
    return undefined;
  }
};

/** The dev-server header color, applied to a copy so the shipped doc stays pristine. */
const applyDevServerHeaderColorOverride = (
  doc: BAIAppearanceConfig | undefined,
): BAIAppearanceConfig | undefined => {
  const headerColor = import.meta.env.DEV
    ? import.meta.env.VITE_THEME_HEADER_COLOR
    : undefined;
  if (!doc || !headerColor) {
    return doc;
  }
  const applied = cloneDeep(doc);
  for (const family of Object.values(applied.theme?.families ?? {})) {
    if (isPlainObject(family)) {
      family.headerBg = headerColor;
    }
  }
  return applied;
};

const applyDomainDoc = (domainDoc: BAIAppearanceConfig | undefined) => {
  store.domainDoc = domainDoc;
  store.appliedDoc = applyDevServerHeaderColorOverride(
    domainDoc ?? store.staticDoc,
  );
  const fontFamily = store.appliedDoc?.theme?.fontFamily;
  if (isString(fontFamily) && fontFamily) {
    injectFontCSS(parseFontFamilies(fontFamily));
  }
};

let bootstrap: Promise<void> | undefined;

/**
 * One-shot appearance bootstrap: theme.json and the domain's saved document
 * are fetched in parallel, the domain slice wins wholesale, and a single
 * `custom-theme-loaded` event fires once both have settled — including when
 * neither document is usable, so listeners never wait forever.
 */
export const loadCustomThemeConfig = () => {
  bootstrap = Promise.all([fetchStaticDoc(), fetchDomainDoc()])
    .then(([staticDoc, domainDoc]) => {
      store.staticDoc = staticDoc;
      applyDomainDoc(domainDoc);
    })
    .catch((error) => {
      logAppearanceError(`appearance bootstrap failed (${String(error)}).`);
    })
    .finally(() => {
      document.dispatchEvent(new CustomEvent('custom-theme-loaded'));
    });
};

/**
 * Re-applies the appearance for a server joined after start-up (the Electron
 * endpoint step, #10872): its saved `appearance`, else theme.json — never the
 * previous server's. Waits for the bootstrap so it cannot be overwritten by it.
 */
export const applyJoinedServerAppearance = async (
  slice: PublicDomainConfigSlice | undefined,
  target: PublicConfigTarget | undefined,
) => {
  await bootstrap;
  applyDomainDoc(target ? appearanceFromSlice(slice, target) : undefined);
  document.dispatchEvent(new CustomEvent('custom-theme-loaded'));
};
