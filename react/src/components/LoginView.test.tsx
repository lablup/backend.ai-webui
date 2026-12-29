/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import LoginView from './LoginView';
import { render, waitFor } from '@testing-library/react';
import i18n from 'i18next';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const connectViaGQL = vi.hoisted(() => vi.fn());

vi.mock('../helper/loginSessionAuth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../helper/loginSessionAuth')>()),
  connectViaGQL,
  createBackendAIClient: () => ({ client: { _config: {} } }),
  probeLoginSessionForLogin: async () => ({}),
}));

// Starts the silent sign-in of a live session.
vi.mock('../hooks/useLoginOrchestration', () => ({
  useLoginOrchestration: ({
    onLogin,
  }: {
    onLogin: (showError: boolean) => void;
  }) => {
    useEffect(() => {
      onLogin(false);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
  },
}));

vi.mock('../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebUIConfig')>()),
  useInitializeConfig: () => ({
    isLoaded: false,
    loginConfig: null,
    loadConfig: vi.fn(),
  }),
  useConfigRefreshPageEffect: () => {},
}));

vi.mock('./LoginFormPanel', () => ({ default: () => null }));
vi.mock('./LoginEndpointStep', () => ({ default: () => null }));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderLoginView = (onManagerSupported?: () => void) =>
  render(
    <NuqsTestingAdapter>
      <LoginView onManagerSupported={onManagerSupported} />
    </NuqsTestingAdapter>,
  );

describe('LoginView preload after the manager version check (ADR 0073)', () => {
  beforeEach(() => {
    localStorage.setItem(
      'backendaiwebui.api_endpoint',
      'https://api.example.com',
    );
    (globalThis as any).backendaioptions = {
      get: (_key: string, fallback?: unknown) => fallback,
      set: vi.fn(),
    };
    vi.spyOn(i18n, 'changeLanguage').mockImplementation(vi.fn());
    // `connectViaGQL` calls its sixth argument once the manager is supported.
    connectViaGQL.mockImplementation(async (...args: unknown[]) => {
      (args[5] as (() => void) | undefined)?.();
      return [];
    });
  });

  afterEach(() => {
    localStorage.clear();
    delete (globalThis as any).backendaioptions;
    connectViaGQL.mockReset();
    vi.restoreAllMocks();
  });

  it('calls the passed callback once', async () => {
    const onManagerSupported = vi.fn();
    renderLoginView(onManagerSupported);

    await waitFor(() => expect(connectViaGQL).toHaveBeenCalledTimes(1));
    expect(onManagerSupported).toHaveBeenCalledTimes(1);
  });

  it('preloads nothing without the callback', async () => {
    renderLoginView();

    await waitFor(() => expect(connectViaGQL).toHaveBeenCalledTimes(1));
    expect(connectViaGQL.mock.calls[0][5]).toBeUndefined();
  });
});
