import type { BAILocale } from '..';
import { BAIConfigProvider } from '../../components/provider/BAIConfigProvider';
import {
  loadBAILocale,
  loadUiCommonLocale,
  withUiCommonMessages,
} from '../uiCommonMessages';
import { SelectionLabel } from '@lablup/ui-common/components/SelectionLabel';
import { useTranslator } from '@lablup/ui-common/i18n';
import {
  loadUiCommonMessages,
  uiCommonMessages,
} from '@lablup/ui-common/i18n-catalog';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@lablup/ui-common/i18n-catalog', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@lablup/ui-common/i18n-catalog')>();
  return {
    ...actual,
    loadUiCommonMessages: vi.fn(actual.loadUiCommonMessages),
  };
});

describe('withUiCommonMessages', () => {
  const messages = {
    'ko-KR': {
      'uic.Probe.label': { defaultMessage: '프로브' },
      'uic.Probe.hint': { defaultMessage: '힌트' },
    },
  };

  it('flattens the locale catalog under the module overrides', () => {
    expect(
      withUiCommonMessages(
        'ko-KR',
        { 'uic.Probe.hint': '재정의', '@astryx.x': 'y' },
        messages,
      ),
    ).toEqual({
      'uic.Probe.label': '프로브',
      'uic.Probe.hint': '재정의',
      '@astryx.x': 'y',
    });
  });

  it('adds nothing for a locale missing from the messages', () => {
    expect(withUiCommonMessages('xx-XX', { a: 'b' }, messages)).toEqual({
      a: 'b',
    });
  });
});

describe('loadUiCommonLocale', () => {
  it.each([
    ['ko', 'ko-KR'],
    ['ja', 'ja-JP'],
    ['pt-BR', 'pt-BR'],
    ['pt', 'pt-PT'],
    ['zh-CN', 'zh-CN'],
    ['zh-TW', 'zh-TW'],
  ])(
    'loads ui-common’s catalog for %s from %s, keyed by the BUI language',
    async (lang, uiCommonLocale) => {
      const messages = await loadUiCommonLocale(lang);
      expect(Object.keys(messages)).toEqual([lang]);
      expect(messages[lang]).toEqual(uiCommonMessages[uiCommonLocale]);
    },
  );

  it('loads nothing for English or a language ui-common does not translate', async () => {
    expect(await loadUiCommonLocale('en')).toEqual({});
    expect(await loadUiCommonLocale('sw')).toEqual({});
  });

  it('returns one promise per language', () => {
    expect(loadUiCommonLocale('th')).toBe(loadUiCommonLocale('th'));
  });
});

describe('ui-common strings through loadBAILocale', () => {
  const modules = import.meta.glob<{ default: BAILocale }>(
    '../[a-z][a-z]_*.ts',
  );

  it('every locale carries ui-common’s translation for its language', async () => {
    expect(Object.keys(modules)).toHaveLength(21);
    for (const [file, load] of Object.entries(modules)) {
      const { default: module } = await load();
      const locale = await loadBAILocale(module.lang, load);
      // `en` ships no catalog: Astryx and ui-common fall back to English.
      if (locale.lang === 'en') {
        expect(locale.astryxLocale, file).toBeUndefined();
        continue;
      }
      expect(locale.astryxLocale?.['uic.common.confirm'], file).toEqual(
        expect.any(String),
      );
      // The module's own Astryx strings are all still there.
      expect(locale.astryxLocale, file).toMatchObject(
        module.astryxLocale ?? {},
      );
    }
    const th = await loadBAILocale('th', () => import('../th_TH'));
    expect(th.astryxLocale?.['uic.common.confirm']).toBe('ยืนยัน');
  });

  it('asks for ui-common’s chunk before the locale module resolves', async () => {
    // `fr-FR` is a code no other test loads, so nothing is cached for it.
    let resolveModule!: (module: { default: BAILocale }) => void;
    const pending = loadBAILocale(
      'fr-FR',
      () => new Promise((resolve) => (resolveModule = resolve)),
    );
    expect(loadUiCommonMessages).toHaveBeenCalledWith('fr-FR');
    resolveModule({ default: { lang: 'fr-FR' } });
    expect((await pending).astryxLocale?.['uic.common.confirm']).toBe(
      uiCommonMessages['fr-FR']['uic.common.confirm'].defaultMessage,
    );
  });

  it('keeps the module’s locale for a language ui-common does not translate', async () => {
    const module: BAILocale = { lang: 'sw', astryxLocale: { a: 'b' } };
    expect(await loadBAILocale('sw', async () => ({ default: module }))).toBe(
      module,
    );
  });

  it('reaches ui-common components through BAIConfigProvider', async () => {
    const Probe = () => {
      const translate = useTranslator();
      return <span>{translate('uic.SelectionLabel.clear')}</span>;
    };
    const ko = await loadBAILocale('ko', () => import('../ko_KR'));
    render(
      <BAIConfigProvider locale={ko}>
        <Probe />
      </BAIConfigProvider>,
    );
    expect(await screen.findByText('선택 취소')).toBeInTheDocument();
  });

  it('renders ui-common English defaults for the catalog-less en locale', async () => {
    const en = await loadBAILocale('en', () => import('../en_US'));
    render(
      <BAIConfigProvider locale={en}>
        <SelectionLabel count={2} onClear={() => {}} />
      </BAIConfigProvider>,
    );
    expect(
      await screen.findByRole('button', { name: 'Deselect all' }),
    ).toBeInTheDocument();
    expect(screen.getByText('2 selected')).toBeInTheDocument();
  });
});
