/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { createChat, useHistory } from './ChatHistory';
import type { ChatHistoryCache } from './chatHistoryStorage';
import { act, renderHook } from '@testing-library/react';

const { warning, navigate, buildProjectPath, t } = vi.hoisted(() => ({
  warning: vi.fn(),
  navigate: vi.fn(),
  buildProjectPath: (path: string) => path,
  t: (key: string) => key,
}));

vi.mock('../../app-shim', () => {
  const app = { message: { warning } };
  return { App: { useApp: () => app } };
});
vi.mock('../../hooks', () => ({
  useSuspendedBackendaiClient: vi.fn(),
  useWebUINavigate: () => navigate,
}));
vi.mock('../../hooks/useRouteScope', () => ({
  useProjectPath: () => buildProjectPath,
}));
vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t }),
}));

const provider = { basePath: 'v1' };

/** Every write fails, as in a browser that is full. */
const createRefusingCache = async (): Promise<ChatHistoryCache> => {
  vi.resetModules();
  const { getChatHistoryCache } = await import('./chatHistoryStorage');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Full.', 'QuotaExceededError');
  });
  return getChatHistoryCache('https://server.example|user-a');
};

describe('useHistory', () => {
  beforeEach(() => {
    localStorage.clear();
    warning.mockClear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps its functions between renders when nothing changed', async () => {
    const cache = await createRefusingCache();
    const { result, rerender } = renderHook(() =>
      useHistory(cache, '', provider),
    );
    const before = result.current;

    rerender();

    expect(result.current).not.toBe(before);
    expect(result.current.updateHistory).toBe(before.updateHistory);
    expect(result.current.removeHistory).toBe(before.removeHistory);
    expect(result.current.saveChatMessage).toBe(before.saveChatMessage);
  });

  it('tells once that a chat cannot be stored, and goes on in memory', async () => {
    const cache = await createRefusingCache();
    const { result } = renderHook(() => useHistory(cache, '', provider));
    const first = createChat({ provider });
    const second = createChat({ provider });

    act(() => result.current.updateHistory(first));
    act(() => result.current.updateHistory(second));

    expect(warning).toHaveBeenCalledTimes(1);
    expect(warning).toHaveBeenCalledWith('chatui.HistoryCannotBeStored');
    expect(result.current.chat?.id).toBe(second.id);
    expect(result.current.history.map(({ id }) => id).sort()).toEqual(
      [first.id, second.id].sort(),
    );
  });
});
