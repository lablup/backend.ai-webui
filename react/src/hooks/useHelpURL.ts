/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentLanguage } from '../components/DefaultProviders';
import {
  hasUrlCredentials,
  isValidUrl,
} from '../diagnostics/rules/configRules';
import { resolveHelpDocPath } from '../helper/helpAnchors';
import {
  coerceUserSettingsCategory,
  USER_SETTINGS_PARAM,
} from '../helper/userSettingsModal';
import { useWebUILocation } from './index';
import {
  useCurrentHelpKey,
  useCurrentMenuKey,
  useRouteScope,
} from './useRouteScope';
import { useEffectiveLoginConfig } from './useWebUIConfig';

// Languages the hosted user manual is published in; others fall back to English.
const DOCS_LANGUAGES = ['en', 'ko', 'ja', 'th'];
export const HOSTED_MANUAL_ROOT = 'https://webui.docs.backend.ai';

/** `manualUrl` (System Settings) when it is an http(s) URL without a user name or password. */
const usableManualUrl = (
  manualUrl: string | null | undefined,
): string | null => {
  const value = manualUrl?.trim() ?? '';
  return isValidUrl(value) && !hasUrlCredentials(value) ? value : null;
};

/**
 * Where the manual is served: a usable `manualUrl` is the root of a copy laid
 * out like the hosted site (its query and fragment dropped), else the hosted
 * site. `null` when `isManualUrlFixed` makes that URL a single page instead.
 */
export const resolveManualRoot = (
  manualUrl: string | null | undefined,
  isManualUrlFixed: boolean,
): string | null => {
  const value = usableManualUrl(manualUrl);
  if (value === null) return HOSTED_MANUAL_ROOT;
  if (isManualUrlFixed) return null;
  const url = new URL(value);
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
};

/** `<root>/<version>/<lang>/` for this build and language; `root` is the hosted site by default. */
export const buildHostedManualBaseURL = (
  packageVersion: string,
  lang: string,
  root: string = HOSTED_MANUAL_ROOT,
): string => {
  const docsLang = DOCS_LANGUAGES.includes(lang) ? lang : 'en';
  // The manual is a versioned static site (FR-2729): a prerelease build has no
  // numbered docs site yet, so it tracks the `next` channel that every commit
  // rebuilds; a stable release uses its own `major.minor`.
  const docsVersion = packageVersion.includes('-')
    ? 'next'
    : packageVersion.split('.').slice(0, 2).filter(Boolean).join('.') || 'next';
  return `${root}/${docsVersion}/${docsLang}/`;
};

/**
 * The manual's base URL for this build and language (the WebUI Assistant reads
 * and links into it); `null` when `manualUrl` is a fixed page with no manual to read.
 */
export const useManualBaseURL = (): {
  baseURL: string | null;
  docsLang: string;
} => {
  const [lang] = useCurrentLanguage();
  const { manualUrl, isManualUrlFixed } = useEffectiveLoginConfig();
  const root = resolveManualRoot(manualUrl, isManualUrlFixed);
  return {
    baseURL:
      root === null
        ? null
        : buildHostedManualBaseURL(globalThis.packageVersion ?? '', lang, root),
    docsLang: DOCS_LANGUAGES.includes(lang) ? lang : 'en',
  };
};

/**
 * The page the help button opens, `null` when help is hidden: an empty
 * `manualUrl` hides help, a usable one with `isManualUrlFixed` opens as is, and
 * anything else opens `manualPageURL`, the route's page under the manual root.
 */
export const resolveHelpURL = (
  manualUrl: string | null,
  isManualUrlFixed: boolean,
  manualPageURL: string,
): string | null => {
  if (manualUrl?.trim() === '') return null;
  const value = usableManualUrl(manualUrl);
  return value !== null && isManualUrlFixed ? value : manualPageURL;
};

/** The user manual page for the current route (and `?tab=` when it has one). */
export const useHelpURL = (): string | null => {
  const [lang] = useCurrentLanguage();
  const location = useWebUILocation();
  const { manualUrl, isManualUrlFixed } = useEffectiveLoginConfig();

  const manualBaseURL = buildHostedManualBaseURL(
    globalThis.packageVersion ?? '',
    lang,
    resolveManualRoot(manualUrl, isManualUrlFixed) ?? HOSTED_MANUAL_ROOT,
  );

  // Scope-aware menu key (route handle): under `/admin/<feature>` and
  // `/project/:name/<feature>` the first pathname segment is the scope prefix,
  // so the lookup uses the matched route's menu key, not the pathname.
  const routeMenuKey = useCurrentMenuKey() || '';
  const routeHelpKey = useCurrentHelpKey() ?? routeMenuKey;
  const routeScope = useRouteScope();
  const searchParams = new URLSearchParams(location.search);
  // An open settings modal covers whatever page is underneath, so it owns the
  // help target — otherwise the "?" would answer for the page behind it.
  const settingsCategory = coerceUserSettingsCategory(
    searchParams.get(USER_SETTINGS_PARAM),
  );
  const matchingKey = settingsCategory ? 'usersettings' : routeHelpKey;
  const activeTab = settingsCategory ?? searchParams.get('tab');

  return resolveHelpURL(
    manualUrl,
    isManualUrlFixed,
    manualBaseURL +
      resolveHelpDocPath(
        matchingKey,
        activeTab,
        settingsCategory ? undefined : routeScope,
      ),
  );
};

/** Opens the current page's manual in a new tab; `null` when help is hidden. */
export const useOpenHelp = (): (() => void) | null => {
  const url = useHelpURL();
  if (url === null) return null;
  return () => {
    window.open(url, '_blank', 'noopener noreferrer');
  };
};
