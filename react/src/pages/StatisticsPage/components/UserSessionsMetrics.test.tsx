/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { UserSessionsMetricsQuery as UserSessionsMetricsQueryType } from '../../../__generated__/UserSessionsMetricsQuery.graphql';
import UserSessionsMetrics, {
  UserSessionsMetricsQuery,
} from './UserSessionsMetrics';
import { act, render, screen } from '@testing-library/react';
import type { BAIBoardProps } from 'backend.ai-ui';
import { atom, createStore, Provider, useAtom } from 'jotai';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { type ReactElement, Suspense } from 'react';
import { loadQuery, RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return {
    useTranslation: () => ({ t, i18n: { language: 'en' }, ready: true }),
    // BUI's locale module runs `i18n.use(initReactI18next).init()` on import.
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

const board = vi.hoisted(() => ({
  props: undefined as BAIBoardProps | undefined,
  renderCount: 0,
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAIBoard: (props: BAIBoardProps) => {
    board.props = props;
    board.renderCount += 1;
    return <div data-testid="board" />;
  },
}));
vi.mock('../../../components/AutoUpdateFetchKeyButton', () => ({
  default: ({ onChange }: { onChange: () => void }) => (
    <button onClick={onChange}>refresh</button>
  ),
  LONG_AUTO_UPDATE_DELAY_OPTIONS: [],
}));
vi.mock('./SessionMetricGraph', () => ({ default: () => null }));
vi.mock('../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../hooks/backendai')>()),
  // A new array and object on every render, as the real hook may return.
  useCurrentUserInfo: () => [{ uuid: 'user-1' }, {}],
}));

const storedLayoutAtom = atom<unknown>(null);
vi.mock('../../../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => useAtom(storedLayoutAtom),
}));

const itemIds = () => board.props?.items.map((item) => item.id);
const contentKeyOf = (id: string) =>
  (
    board.props?.items.find((item) => item.id === id)?.data
      .content as ReactElement
  ).key;
const changeItems = (detail: object) =>
  act(async () =>
    board.props?.onItemsChange?.(
      new CustomEvent('change', { detail }) as Parameters<
        NonNullable<BAIBoardProps['onItemsChange']>
      >[0],
    ),
  );

const setup = async (storedLayout: unknown = null) => {
  board.renderCount = 0;
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver(() => ({
    data: {
      container_utilization_metric_metadata: {
        metric_names: ['cpu_util', 'mem', 'net_rx'],
      },
    },
  }));
  environment.mock.queuePendingOperation(UserSessionsMetricsQuery, {});
  const store = createStore();
  store.set(storedLayoutAtom, storedLayout);
  const queryRef = loadQuery<UserSessionsMetricsQueryType>(
    environment,
    UserSessionsMetricsQuery,
    {},
  );
  await act(async () => {
    render(
      <NuqsTestingAdapter searchParams="?startDate=2026-12-01&endDate=2026-12-02">
        <Provider store={store}>
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={<div>loading</div>}>
              <UserSessionsMetrics queryRef={queryRef} onReload={vi.fn()} />
            </Suspense>
          </RelayEnvironmentProvider>
        </Provider>
      </NuqsTestingAdapter>,
    );
  });
  return { store };
};

describe('UserSessionsMetrics', () => {
  it('shows every metric once and settles without re-rendering the board', async () => {
    await setup();

    expect(itemIds()).toEqual(['cpu_util', 'mem', 'net_rx']);
    expect(board.renderCount).toBeLessThanOrEqual(2);
  });

  it('applies the stored layout on the first render', async () => {
    await setup([
      { id: 'mem', rowSpan: 4, columnSpan: 1 },
      { id: 'removed_metric', rowSpan: 3, columnSpan: 2 },
      { id: 'cpu_util', rowSpan: 3, columnSpan: 2 },
    ]);

    expect(itemIds()).toEqual(['mem', 'cpu_util']);
    expect(board.props?.items[0]).toMatchObject({ rowSpan: 4, columnSpan: 1 });
  });

  it('stores a resize without putting the previous chart back, and keeps it on refresh', async () => {
    const { store } = await setup();
    const [cpu, ...others] = board.props!.items;
    const resized = { ...cpu, rowSpan: 5 };

    await changeItems({ items: [resized, ...others], resizedItem: resized });

    expect(store.get(storedLayoutAtom)).toMatchObject([
      { id: 'cpu_util', rowSpan: 5 },
      { id: 'mem' },
      { id: 'net_rx' },
    ]);
    // The new key remounts the resized chart.
    expect(contentKeyOf('cpu_util')).toMatch(/^cpu_util-\d+$/);

    await act(async () => screen.getByText('refresh').click());

    expect(board.props?.items[0]).toMatchObject({ id: 'cpu_util', rowSpan: 5 });
  });

  it('rebuilds the items on a window resize only when it crosses 2160px', async () => {
    const originalMatchMedia = window.matchMedia;
    const originalWidth = window.innerWidth;
    const listeners = new Set<() => void>();
    const isWide = () => window.innerWidth >= 2161;
    window.matchMedia = ((query: string) => ({
      matches: query === '(min-width: 2161px)' && isWide(),
      media: query,
      addEventListener: (_type: string, listener: () => void) =>
        listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) =>
        listeners.delete(listener),
    })) as unknown as typeof window.matchMedia;
    const resizeTo = (width: number) =>
      act(async () => {
        const wasWide = isWide();
        window.innerWidth = width;
        window.dispatchEvent(new Event('resize'));
        if (wasWide !== isWide()) listeners.forEach((listener) => listener());
      });

    try {
      window.innerWidth = 1200;
      await setup();
      const items = board.props?.items;
      const renderCount = board.renderCount;
      expect(items?.[0].columnSpan).toBe(2);

      await resizeTo(1600);
      await resizeTo(2160);
      expect(board.props?.items).toBe(items);
      expect(board.renderCount).toBe(renderCount);

      await resizeTo(2161);
      expect(board.props?.items[0].columnSpan).toBe(3);
    } finally {
      window.matchMedia = originalMatchMedia;
      window.innerWidth = originalWidth;
    }
  });
});
