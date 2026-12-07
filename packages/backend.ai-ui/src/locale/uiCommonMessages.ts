import type { BAILocale } from '.';
import type { MessagesByLocale } from '@lablup/ui-common/i18n';
import {
  loadUiCommonMessages,
  resolveUiCommonLocale,
} from '@lablup/ui-common/i18n-catalog';

/**
 * ui-common's `uic.*` strings for one locale flattened to the override
 * channel's plain strings, under `overrides` (ADR 0009). A locale missing from
 * `messages` contributes nothing, so its components fall back to the English
 * `defaultMessage`.
 */
export const withUiCommonMessages = (
  localeName: string,
  overrides: Record<string, string> = {},
  messages: MessagesByLocale,
): Record<string, string> => ({
  ...Object.fromEntries(
    Object.entries(messages[localeName] ?? {}).map(([key, entry]) => [
      key,
      entry.defaultMessage,
    ]),
  ),
  ...overrides,
});

// ui-common resolves a bare `pt` to `pt-BR`; BUI's `pt` is European Portuguese.
const uiCommonLocaleOf = (lang: string): string =>
  lang === 'pt' ? 'pt-PT' : lang;

const pendingMessages = new Map<string, Promise<MessagesByLocale>>();

/**
 * ui-common's catalog for a BUI language, keyed by that language: one chunk,
 * one promise per language. English, a language ui-common does not translate
 * and a failed chunk load nothing, leaving ui-common's shipped English.
 */
export const loadUiCommonLocale = (lang: string): Promise<MessagesByLocale> => {
  let pending = pendingMessages.get(lang);
  if (!pending) {
    const localeName = uiCommonLocaleOf(lang);
    pending =
      resolveUiCommonLocale(localeName) === 'en'
        ? Promise.resolve({})
        : loadUiCommonMessages(localeName).then(
            (messages) => ({ [lang]: messages[localeName] }),
            () => ({}),
          );
    pendingMessages.set(lang, pending);
  }
  return pending;
};

/**
 * Loads a `backend.ai-ui/locale/*` module and ui-common's strings for `lang`
 * in parallel, and returns the module's `BAILocale` with ui-common's strings
 * under the module's own `astryxLocale`.
 */
export const loadBAILocale = (
  lang: string,
  loadModule: () => Promise<{ default: BAILocale }>,
): Promise<BAILocale> =>
  Promise.all([loadModule(), loadUiCommonLocale(lang)]).then(
    ([{ default: locale }, messages]) =>
      messages[lang]
        ? {
            ...locale,
            astryxLocale: withUiCommonMessages(
              lang,
              locale.astryxLocale,
              messages,
            ),
          }
        : locale,
  );
