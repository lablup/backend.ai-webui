import { notificationListState } from '../hooks/useBAINotification';
import { BAINotificationStackHost } from './NotificationHost';
import { render, screen } from '@testing-library/react';
import { Provider as JotaiProvider, createStore } from 'jotai';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../hooks', () => ({
  useWebUINavigate: () => vi.fn(),
}));

vi.mock('./BAINodeNotificationItem', () => ({ default: () => null }));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('BAINotificationStackHost', () => {
  it('keeps a notice that cannot be closed among the visible ones, in the order of the rest', () => {
    const store = createStore();
    // Newest first, as `upsertNotification` stores them.
    store.set(
      notificationListState,
      ['fourth', 'third', 'second', 'first', 'expired'].map((key) => ({
        key,
        title: key,
        open: true,
        isClosable: key === 'expired' ? false : undefined,
        extraData: null,
      })),
    );

    render(
      <JotaiProvider store={store}>
        <BAINotificationStackHost />
      </JotaiProvider>,
    );

    expect(
      screen.getAllByTestId('notification-title').map((el) => el.textContent),
    ).toEqual(['third', 'fourth', 'expired']);
  });
});
