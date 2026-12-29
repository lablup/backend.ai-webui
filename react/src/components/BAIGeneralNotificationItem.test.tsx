import {
  notificationListState,
  useSetBAINotification,
} from '../hooks/useBAINotification';
import BAIGeneralNotificationItem from './BAIGeneralNotificationItem';
import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider as JotaiProvider, createStore } from 'jotai';
import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('a notice that cannot be closed, in the drawer', () => {
  it('shows its title and a button that runs its action', async () => {
    const onAction = vi.fn();
    render(
      <BAIGeneralNotificationItem
        notification={{
          key: 'expired',
          title: 'Session expired',
          toText: 'Login',
          isClosable: false,
          onAction,
          extraData: null,
        }}
      />,
    );

    expect(screen.getByText('Session expired')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('stays in the list after a clear of all or of its key', () => {
    const store = createStore();
    store.set(notificationListState, [
      { key: 'other', extraData: null },
      { key: 'expired', isClosable: false, extraData: null },
    ]);
    const { result } = renderHook(() => useSetBAINotification(), {
      wrapper: ({ children }: { children: ReactNode }) =>
        createElement(JotaiProvider, { store }, children),
    });

    act(() => {
      result.current.clearAllNotifications();
      result.current.clearNotification('expired');
    });

    expect(store.get(notificationListState).map((n) => n.key)).toEqual([
      'expired',
    ]);
  });
});
