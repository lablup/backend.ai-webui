/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import ErrorLogList from './ErrorLogList';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return {
    useTranslation: () => ({ t, i18n: { language: 'en' }, ready: true }),
    // BUI's locale module runs `i18n.use(initReactI18next).init()` on import.
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({}),
}));
vi.mock('../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [undefined, vi.fn()],
}));

const storeLogs = (...titles: string[]) =>
  localStorage.setItem(
    'backendaiwebui.logs',
    JSON.stringify(
      titles.map((title) => ({
        title,
        isError: true,
        timestamp: '2026-12-24T00:00:00Z',
      })),
    ),
  );

describe('ErrorLogList', () => {
  afterEach(() => localStorage.clear());

  it('shows the logs stored since the last read after Refresh', async () => {
    const user = userEvent.setup();
    storeLogs('first-log');
    render(<ErrorLogList />);
    expect(screen.getByText('first-log')).toBeInTheDocument();

    storeLogs('first-log', 'second-log');
    await user.click(screen.getByRole('button', { name: 'button.Refresh' }));

    expect(await screen.findByText('second-log')).toBeInTheDocument();
  });

  it('keeps only the logs that match the search', async () => {
    const user = userEvent.setup();
    storeLogs('alpha-log', 'beta-log');
    render(<ErrorLogList />);

    await user.type(screen.getByLabelText('logs.SearchLogs'), 'alpha');

    await vi.waitFor(() =>
      expect(screen.queryByText('beta-log')).not.toBeInTheDocument(),
    );
  });
});
