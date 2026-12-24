/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/resizeObserver.mock.js';
import ErrorLogList from './ErrorLogList';
import '@testing-library/jest-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  // BUI's locale module runs `i18n.use(initReactI18next).init()` on import.
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({}),
}));
vi.mock('../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

const LOG_KEY = 'backendaiwebui.logs';

describe('ErrorLogList', () => {
  beforeEach(() => {
    localStorage.setItem(
      LOG_KEY,
      JSON.stringify([
        {
          isError: true,
          message: 'request failed',
          timestamp: '2026-12-24T00:00:00Z',
        },
      ]),
    );
  });
  afterEach(() => localStorage.removeItem(LOG_KEY));

  it('clears the logs only after the confirmation text is typed', async () => {
    const user = userEvent.setup();
    render(<ErrorLogList />);
    expect(screen.getByText('request failed')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'button.ClearLogs' }));
    const dialog = await screen.findByRole('dialog');
    const deleteButton = within(dialog).getByRole('button', {
      name: 'button.Delete',
    });
    await user.click(deleteButton);
    expect(localStorage.getItem(LOG_KEY)).not.toBeNull();

    await user.type(within(dialog).getByRole('textbox'), 'button.ClearLogs');
    await user.click(deleteButton);
    await waitFor(() => expect(localStorage.getItem(LOG_KEY)).toBeNull());
    await waitFor(() =>
      expect(screen.queryByText('request failed')).not.toBeInTheDocument(),
    );
  });
});
