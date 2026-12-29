/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { preloadBuiLocale } from '../helper/bui-language';
import { resolveStoredLanguage } from '../helper/storedLanguage';
import dayjs from 'dayjs';
import { startTransition, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const useCurrentLanguage = () => {
  // Resolve through the same helper as the i18n init in `DefaultProviders`. On first visit
  // the stored value is absent (legacy code may also have persisted the
  // 'default' sentinel), and the mount effect below re-applies `lang` via
  // `changeLanguage`. Without this resolution the effect would bounce i18n
  // back to 'default' right after init — undoing the browser-language
  // detection on the login screen — and set `dayjs.locale('default')` /
  // `<html lang="default">` along the way.
  const [lang, _setLang] = useState<string>(resolveStoredLanguage);
  const { i18n } = useTranslation();

  useEffect(() => {
    // TODO: remove this hack to initialize i18next
    const timeoutId = setTimeout(() => i18n?.changeLanguage(lang), 0);
    // For changing locale globally, use dayjs.locale instead of dayjs().locale
    dayjs.locale(lang);
    document.documentElement.lang = lang;
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      //@ts-ignore
      const lang: string = e?.detail?.lang || 'en';
      preloadBuiLocale(lang);
      // A transition keeps the current UI on screen while the new BUI locale
      // chunk loads, instead of falling back to the root Suspense boundary.
      startTransition(() => _setLang(lang));
      i18n?.changeLanguage(lang);
      // For changing locale globally, use dayjs.locale instead of dayjs().locale
      dayjs.locale(lang);
      document.documentElement.lang = lang;
    };
    window.addEventListener('langChanged', handler);
    return () => window.removeEventListener('langChanged', handler);
  }, [i18n]);

  return [lang] as const;
};
