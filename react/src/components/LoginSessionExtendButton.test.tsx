import {
  isLoginSessionExpiredState,
  isRequestSessionExpiredState,
} from '../helper/loginSessionExpired';
import LoginSessionExtendButton from './LoginSessionExtendButton';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { Provider as JotaiProvider, createStore } from 'jotai';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { afterEach, describe, expect, it, vi } from 'vitest';

dayjs.extend(duration);

const request = vi.fn();

vi.mock('../hooks/useBaiSignedRequestWithPromise', () => ({
  useBaiSignedRequestWithPromise: () => request,
}));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderButton = (store: ReturnType<typeof createStore>) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <JotaiProvider store={store}>
        <ErrorBoundary fallback="error screen">
          <Suspense fallback="loading">
            <LoginSessionExtendButton />
          </Suspense>
        </ErrorBoundary>
      </JotaiProvider>
    </QueryClientProvider>,
  );

const findExtendButton = () =>
  screen.findByRole('button', { name: 'general.ExtendLoginSession' });

afterEach(() => {
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

describe('LoginSessionExtendButton and an expired session', () => {
  it('stays on screen and leaves the state on after a request reported it', async () => {
    request.mockResolvedValue({
      expires: dayjs().add(1, 'hour').toISOString(),
    });
    const store = createStore();
    renderButton(store);
    await findExtendButton();

    act(() => store.set(isRequestSessionExpiredState, true));
    // The countdown still reads a live session and reports so.
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)));

    expect(store.get(isLoginSessionExpiredState)).toBe(true);
    expect(screen.queryByText('error screen')).not.toBeInTheDocument();
    expect(await findExtendButton()).toHaveAttribute('aria-disabled', 'true');
  });

  it('does not throw when its own request is the refused one', async () => {
    const store = createStore();
    request.mockImplementation(async () => {
      store.set(isRequestSessionExpiredState, true);
      throw { statusCode: 401 };
    });
    renderButton(store);

    await findExtendButton();

    expect(screen.queryByText('error screen')).not.toBeInTheDocument();
  });

  it('keeps throwing when the countdown runs out', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    request.mockResolvedValue({ expires: dayjs().toISOString() });

    renderButton(createStore());

    expect(await screen.findByText('error screen')).toBeInTheDocument();
  });
});
