import { isLoginSessionExpiredState } from '../helper/loginSessionExpired';
import { notificationListState } from '../hooks/useBAINotification';
import LoginSessionExpiredNotifier from './LoginSessionExpiredNotifier';
import { act, render } from '@testing-library/react';
import { Provider as JotaiProvider, createStore } from 'jotai';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderNotifier = () => {
  const store = createStore();
  render(
    <JotaiProvider store={store}>
      <LoginSessionExpiredNotifier />
    </JotaiProvider>,
  );
  return store;
};

const expire = () =>
  act(() => {
    document.dispatchEvent(new CustomEvent('backend-ai-login-session-expired'));
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('LoginSessionExpiredNotifier', () => {
  it('turns the state on and keeps one notice over repeated reports', () => {
    const store = renderNotifier();
    expect(store.get(notificationListState)).toHaveLength(0);

    expire();
    expire();
    expire();

    expect(store.get(isLoginSessionExpiredState)).toBe(true);
    expect(store.get(notificationListState)).toEqual([
      expect.objectContaining({
        open: true,
        duration: 0,
        isClosable: false,
        title: 'errorBoundary.ExpiredLoginSessionTitle',
        toText: 'errorBoundary.ExpiredLoginSessionReLogin',
        onAction: expect.any(Function),
      }),
    ]);
  });

  it('signs in again by going back to the entry page in Electron', () => {
    const entry = `${globalThis.location.href}#entry`;
    vi.stubGlobal('isElectron', true);
    vi.stubGlobal('electronInitialHref', entry);
    const store = renderNotifier();
    expire();

    store.get(notificationListState)[0].onAction?.();

    expect(globalThis.location.href).toBe(entry);
  });
});
