/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * `/cli-login` hands the live browser session to a CLI listening on loopback
 * (FR-3763), so the two things worth pinning are the consent gate — Confirm
 * stays disabled until the attestation box is ticked — and that the hand-off
 * goes to the port and state named in the URL, not to anything remembered.
 */
import { CliLoginConsent } from './CliLoginPage';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SESSION_ID = 'abcdefghijklmnopqrstuvwxyz012345';
const ENDPOINT = 'http://manager.example.com:8090';

vi.mock('../../hooks', () => ({
  useSuspendedBackendaiClient: () => ({
    _loginSessionId: SESSION_ID,
    _config: { endpoint: ENDPOINT },
  }),
}));

vi.mock('../../hooks/backendai', () => ({
  useCurrentUserInfo: () => [{ email: 'admin@lablup.com' }],
}));

// BUI's locale module needs the real `initReactI18next`; only `t` is stubbed,
// so assertions read as translation keys instead of English copy.
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderConsent = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/cli-login${search}`]}>
      <CliLoginConsent />
    </MemoryRouter>,
  );

let fetchMock: ReturnType<typeof vi.fn>;
/** What the loopback listener answers. Reassign to make the hand-off fail. */
let respondToCallback: () => Promise<Response>;

// `fetch` is shared: i18next's HTTP backend (reached through `MainLayout` ->
// `useBAISetting` -> `DefaultProviders`) loads `/resources/i18n/en.json` at an
// unpredictable moment, so the hand-off is matched by URL, never by "was used".
const CALLBACK_URL = /^http:\/\/127\.0\.0\.1:\d+\/callback$/;
const callbackCalls = () =>
  fetchMock.mock.calls.filter(([input]) => CALLBACK_URL.test(String(input)));

beforeEach(() => {
  respondToCallback = async () =>
    new Response(JSON.stringify({ ok: true, message: 'signed in' }), {
      status: 200,
    });
  fetchMock = vi.fn(async (input: RequestInfo | URL) =>
    CALLBACK_URL.test(String(input))
      ? respondToCallback()
      : new Response('{}', { status: 200 }),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// The verification code lands from an async `crypto.subtle` digest; awaiting it
// keeps that state update out of the interaction the test measures.
const settleVerificationCode = () => screen.findByText(/^[0-9A-F]{6}$/);

describe('CliLoginConsent', () => {
  it('keeps Confirm disabled until the attestation box is ticked', async () => {
    renderConsent('?port=1234&state=abc');

    const confirm = screen.getByRole('button', { name: 'cliLogin.Confirm' });
    expect(confirm).toHaveAttribute('aria-disabled', 'true');
    expect(confirm).not.toHaveAttribute('aria-busy');
    // Confirm also waits for the verification code, so settle it first.
    await settleVerificationCode();

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'cliLogin.Attestation' }),
    );

    await waitFor(() => expect(confirm).not.toHaveAttribute('aria-disabled'));
    expect(callbackCalls()).toEqual([]);
  });

  it('posts the session to the port and state named in the URL', async () => {
    renderConsent('?port=1234&state=abc');
    await settleVerificationCode();

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'cliLogin.Attestation' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'cliLogin.Confirm' }),
    );

    await waitFor(() => expect(callbackCalls()).toHaveLength(1));
    const [url, init] = callbackCalls()[0] as [string, RequestInit];
    expect(url).toBe('http://127.0.0.1:1234/callback');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({
      sessionId: SESSION_ID,
      endpoint: ENDPOINT,
      state: 'abc',
      email: 'admin@lablup.com',
    });
    await screen.findByText('cliLogin.DoneTitle');
  });

  it('offers the paste fallback when no listener answers', async () => {
    respondToCallback = () => Promise.reject(new Error('Failed to fetch'));
    renderConsent('?port=1234&state=abc');
    await settleVerificationCode();

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'cliLogin.Attestation' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'cliLogin.Confirm' }),
    );

    await screen.findByText('cliLogin.HandOffUnreachable');
    // The raw id stays hidden behind the reveal button.
    expect(screen.queryByText(SESSION_ID)).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'cliLogin.RevealSessionId' }),
    );
    expect(await screen.findByText(SESSION_ID)).toBeInTheDocument();
  });

  it('falls straight to the paste fallback without a listener port', () => {
    renderConsent('');

    expect(screen.getByText('cliLogin.NoListenerPort')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'cliLogin.Confirm' }),
    ).not.toBeInTheDocument();
  });

  // Plain HTTP: the browser offers no `crypto.subtle`, so there is no code.
  it('explains a missing verification code and offers only the paste fallback', async () => {
    vi.stubGlobal('crypto', { subtle: undefined });
    renderConsent('?port=1234&state=abc');

    await screen.findByText('cliLogin.VerificationCodeUnavailable');
    expect(
      screen.getByText('cliLogin.PasteFallbackDescription'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'cliLogin.RevealSessionId' }),
    ).toBeInTheDocument();
    for (const name of ['cliLogin.Confirm', 'cliLogin.Retry']) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    }
    expect(callbackCalls()).toEqual([]);
  });
});
