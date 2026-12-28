/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// @vitest-environment-options {"url": "https://bai.example.com/"}
/**
 * The `callback` query param is attacker-craftable: only an http(s) URL on the
 * webserver's site may reach `window.location.href`, and a malformed value must
 * not crash the render.
 */
import InteractiveLoginPage from './InteractiveLoginPage';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../hooks', () => ({
  useSuspendedBackendaiClient: () => ({
    _config: { endpoint: 'http://manager.example.com:8090' },
  }),
}));

vi.mock('../../hooks/backendai', () => ({
  useCurrentUserInfo: () => [{ username: 'admin', email: 'admin@lablup.com' }],
}));

// BUI's locale module needs the real `initReactI18next`; only `t` is stubbed,
// so assertions read as translation keys instead of English copy.
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

// The real window.location is restored in afterEach; the proxy stub used
// during each test replaces it temporarily.
let originalLocation: Location | null = null;
let assignedHref: string | undefined;

const renderLogin = (search: string) => {
  window.history.replaceState(null, '', `/interactive-login${search}`);
  // The router initializes from the real window.location, so create it before
  // the stub below replaces it.
  const router = createBrowserRouter([
    {
      path: '/interactive-login',
      element: <InteractiveLoginPage />,
    },
  ]);
  // jsdom cannot navigate and `window.location` is read-only there — replace
  // it with a proxy that delegates reads to the real location (react-router
  // reads href/origin during render) and swallows `href` assignments,
  // recording the value so the click's navigation becomes observable.
  assignedHref = undefined;
  const realLocation = window.location;
  originalLocation = realLocation;
  const observed = new Proxy(
    {},
    {
      get(_target, prop) {
        const value = Reflect.get(realLocation, prop);
        return typeof value === 'function' ? value.bind(realLocation) : value;
      },
      set(_target, prop, value) {
        if (prop === 'href') {
          assignedHref = String(value);
          return true;
        }
        return Reflect.set(realLocation, prop, value);
      },
    },
  );
  Object.defineProperty(window, 'location', {
    value: observed,
    writable: true,
    configurable: true,
  });
  render(
    <NuqsAdapter defaultOptions={{ shallow: false }}>
      <RouterProvider router={router} useTransitions={false} />
    </NuqsAdapter>,
  );
};

beforeEach(() => {
  // jsdom lets a host-only cookie replace a domain cookie of the same name;
  // browsers keep both (RFC 6265bis), which `resolveRegistrableDomain` reads.
  const stored = new Map<string, string>();
  Object.defineProperty(document, 'cookie', {
    configurable: true,
    get: () => [...stored.values()].join('; '),
    set: (value: string) => {
      const domain = /domain=([^;]+)/.exec(value)?.[1] ?? 'host-only';
      if (domain === 'com') return;
      if (/max-age=0/.test(value)) stored.delete(domain);
      else stored.set(domain, value.split(';')[0]);
    },
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('{}', { status: 200 })),
  );
});

afterEach(() => {
  if (originalLocation) {
    Object.defineProperty(window, 'location', {
      value: originalLocation,
      writable: true,
      configurable: true,
    });
    originalLocation = null;
  }
  Reflect.deleteProperty(document, 'cookie');
  vi.unstubAllGlobals();
});

describe('InteractiveLoginPage', () => {
  it('shows the callback origin and navigates to an http(s) callback', async () => {
    renderLogin('?name=webapp&callback=https://webapp.example.com/callback');

    expect(screen.getByText('https://webapp.example.com')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'login.Login' }));

    await waitFor(() => expect(assignedHref).toBeDefined());
    expect(assignedHref).toBe('https://webapp.example.com/callback');
  });

  it('never navigates to a callback on another site', async () => {
    renderLogin('?name=webapp&callback=https://evil.example/callback');

    expect(screen.getByText('-')).toBeInTheDocument();
    expect(
      screen.getByText('interactiveLogin.CallbackNotAllowed'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'login.Login' }));

    expect(assignedHref).toBeUndefined();
  });

  it('never navigates to a callback with userinfo', async () => {
    renderLogin(
      `?name=webapp&callback=${encodeURIComponent('https://webapp.example.com@evil.example/')}`,
    );

    expect(screen.getByText('-')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'login.Login' }));

    expect(assignedHref).toBeUndefined();
  });

  it('never navigates to a javascript: callback', async () => {
    renderLogin('?name=webapp&callback=javascript:alert(1)');

    // The unsafe callback renders as no origin at all.
    expect(screen.getByText('-')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'login.Login' }));

    expect(assignedHref).toBeUndefined();
  });

  it('does not crash the render on a malformed callback', async () => {
    // `http://` (no host) makes `new URL(callback, documentUrl)` throw, which
    // resolveCallbackUrl turns into null — the render falls back to '-' and
    // the click is a no-op.
    renderLogin('?name=webapp&callback=http%3A%2F%2F');

    expect(screen.getByText('-')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'login.Login' }));

    expect(assignedHref).toBeUndefined();
  });

  it('treats a blank callback as absent instead of this page', () => {
    renderLogin('?name=webapp&callback=%20');

    expect(screen.getByText('-')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'login.Login' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});
