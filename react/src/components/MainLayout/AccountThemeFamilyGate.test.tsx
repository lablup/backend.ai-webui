/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import WebUIThemeProvider from '../../astryx-theme/WebUIThemeProvider';
import { resolveRoleTheme } from '../../astryx-theme/resolveRoleTheme';
import { useWebUIThemes } from '../../astryx-theme/useWebUIThemes';
import type { BAIAppearanceConfig } from '../../helper/customThemeConfig';
import {
  THEME_FAMILY_STORAGE_KEY,
  useCustomThemeConfig,
} from '../../hooks/useCustomThemeConfig';
import { ThemeModeProvider } from '../../hooks/useThemeMode';
import AccountThemeFamilyGate from './AccountThemeFamilyGate';
import { act, render, screen } from '@testing-library/react';
import { Suspense, use, useEffect, useInsertionEffect } from 'react';

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({}),
}));

const mockUseMyAppConfig = vi.fn();
vi.mock('../../hooks/useAppConfig', () => ({
  useMyAppConfig: () => mockUseMyAppConfig(),
}));

// The real hook pulls in `DefaultProviders` and the whole app graph.
vi.mock('../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

// Seeds that differ from the shipped ones, so every theme is injected at runtime.
const appearance: BAIAppearanceConfig = {
  schemaVersion: 2,
  theme: {
    families: {
      default: { seeds: { accent: ['#FF7A00', '#DC6B03'] } },
      stained: { seeds: { accent: ['#8b5cf6', '#7c3aed'] } },
      glass: { seeds: { accent: ['#007aff', '#0a84ff'] } },
    },
  },
  branding: { logo: { src: '', srcCollapsed: '' } },
};
vi.mock('../../helper/customThemeConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../helper/customThemeConfig')>()),
  getCustomTheme: () => appearance,
}));

const themeName = (role: 'brand' | 'admin', family: string) =>
  resolveRoleTheme(appearance.theme, role, family).name;

const injectedThemeNames = () =>
  Array.from(document.querySelectorAll('style[data-astryx-theme]')).map(
    (style) => style.getAttribute('data-astryx-theme'),
  );

const signInWith = (
  family: string | undefined,
  status: 'loaded' | 'failed' = 'loaded',
) => mockUseMyAppConfig.mockReturnValue([family, vi.fn(), vi.fn(), status]);

const mirror = (family: string) =>
  localStorage.setItem(THEME_FAMILY_STORAGE_KEY, JSON.stringify(family));

// Stands in for the shell's `WebUIThemeProvider` in `MainLayout`.
const ShellTheme = ({ role }: { role: 'brand' | 'admin' }) => {
  const themes = useWebUIThemes();
  return (
    <WebUIThemeProvider theme={themes[role]}>
      <span data-testid="shell" />
    </WebUIThemeProvider>
  );
};

const AppTheme = ({ children }: { children: React.ReactNode }) => {
  const { brand } = useWebUIThemes();
  return (
    <WebUIThemeProvider theme={brand} mode="light">
      {children}
    </WebUIThemeProvider>
  );
};

const App = ({
  isSignedIn,
  shell,
}: {
  isSignedIn: boolean;
  shell: React.ReactNode;
}) => (
  <ThemeModeProvider>
    <AppTheme>
      {isSignedIn && (
        <Suspense fallback={null}>
          <AccountThemeFamilyGate>{shell}</AccountThemeFamilyGate>
        </Suspense>
      )}
    </AppTheme>
  </ThemeModeProvider>
);

describe('AccountThemeFamilyGate', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    mockUseMyAppConfig.mockReset();
  });

  it("keeps the brand theme CSS when the shell's theme later switches to admin, after a sign-in that changed the family", () => {
    mirror('glass');
    signInWith('stained');
    const view = render(<App isSignedIn={false} shell={null} />);
    expect(injectedThemeNames()).toEqual([themeName('brand', 'glass')]);

    view.rerender(<App isSignedIn shell={<ShellTheme role="brand" />} />);
    expect(screen.getByTestId('shell')).toBeInTheDocument();
    expect(injectedThemeNames()).toEqual([themeName('brand', 'stained')]);
    expect(localStorage.getItem(THEME_FAMILY_STORAGE_KEY)).toBe(
      JSON.stringify('stained'),
    );

    view.rerender(<App isSignedIn shell={<ShellTheme role="admin" />} />);
    expect(injectedThemeNames().sort()).toEqual(
      [themeName('brand', 'stained'), themeName('admin', 'stained')].sort(),
    );
  });

  it("mounts the shell in a later commit than the one that gives an ancestor the account's family", () => {
    const commits: Array<string> = [];
    const Ancestor = ({ children }: { children: React.ReactNode }) => {
      const { activeThemeFamily } = useCustomThemeConfig();
      useInsertionEffect(() => {
        commits.push(`ancestor:${activeThemeFamily}`);
      }, [activeThemeFamily]);
      return children;
    };
    const Shell = () => {
      const { activeThemeFamily } = useCustomThemeConfig();
      useInsertionEffect(() => {
        commits.push(`shell:${activeThemeFamily}`);
      }, [activeThemeFamily]);
      return null;
    };
    mirror('glass');
    signInWith('stained');
    render(
      <Ancestor>
        <AccountThemeFamilyGate>
          <Shell />
        </AccountThemeFamilyGate>
      </Ancestor>,
    );
    expect(commits).toEqual([
      'ancestor:glass',
      'ancestor:stained',
      'shell:stained',
    ]);
  });

  it('keeps the Suspense fallback away while the shell suspends after a sign-in that changed the family', async () => {
    mirror('glass');
    signInWith('stained');
    let resolveShell = () => {};
    const shellData = new Promise<void>((resolve) => {
      resolveShell = resolve;
    });
    const SuspendingShell = () => {
      use(shellData);
      return <span data-testid="shell" />;
    };
    const onFallbackMount = vi.fn();
    const Fallback = () => {
      // Calls a variable of the test body; the compiler would move that effect out of its reach.
      'use no memo';
      useEffect(() => {
        onFallbackMount();
      }, []);
      return null;
    };
    // Awaited: React asks for it when a component suspends inside `act`.
    await act(async () => {
      render(
        <Suspense fallback={<Fallback />}>
          <AccountThemeFamilyGate>
            <SuspendingShell />
          </AccountThemeFamilyGate>
        </Suspense>,
      );
    });
    expect(screen.queryByTestId('shell')).not.toBeInTheDocument();
    await act(async () => {
      resolveShell();
      await shellData;
    });
    expect(await screen.findByTestId('shell')).toBeInTheDocument();
    expect(onFallbackMount).not.toHaveBeenCalled();
  });

  it("follows the account's family when it changes before the shell mounts", () => {
    mirror('glass');
    // `stained` until the mirror held it once, `default` from then on.
    let hasMirroredStained = false;
    mockUseMyAppConfig.mockImplementation(() => {
      hasMirroredStained ||=
        localStorage.getItem(THEME_FAMILY_STORAGE_KEY) ===
        JSON.stringify('stained');
      return [
        hasMirroredStained ? 'default' : 'stained',
        vi.fn(),
        vi.fn(),
        'loaded',
      ];
    });
    render(<App isSignedIn shell={<ShellTheme role="brand" />} />);
    expect(screen.getByTestId('shell')).toBeInTheDocument();
    expect(localStorage.getItem(THEME_FAMILY_STORAGE_KEY)).toBe(
      JSON.stringify('default'),
    );
    expect(injectedThemeNames()).toEqual([themeName('brand', 'default')]);
  });

  it("renders the shell without a write when the mirror already holds the account's family", () => {
    mirror('stained');
    signInWith('stained');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    try {
      render(<App isSignedIn shell={<ShellTheme role="brand" />} />);
      expect(screen.getByTestId('shell')).toBeInTheDocument();
      expect(setItem).not.toHaveBeenCalledWith(
        THEME_FAMILY_STORAGE_KEY,
        expect.anything(),
      );
    } finally {
      setItem.mockRestore();
    }
  });

  it('removes the mirrored family when the account has none', () => {
    mirror('glass');
    signInWith(undefined);
    render(<App isSignedIn shell={<ShellTheme role="brand" />} />);
    expect(screen.getByTestId('shell')).toBeInTheDocument();
    expect(localStorage.getItem(THEME_FAMILY_STORAGE_KEY)).toBeNull();
    expect(injectedThemeNames()).toEqual([themeName('brand', 'default')]);
  });

  it('keeps the mirrored family when the sign-in read of the user config failed', () => {
    mirror('glass');
    signInWith(undefined, 'failed');
    render(<App isSignedIn shell={<ShellTheme role="brand" />} />);
    expect(screen.getByTestId('shell')).toBeInTheDocument();
    expect(localStorage.getItem(THEME_FAMILY_STORAGE_KEY)).toBe(
      JSON.stringify('glass'),
    );
    expect(injectedThemeNames()).toEqual([themeName('brand', 'glass')]);
  });
});
