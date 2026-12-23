import {
  STABLE_POLL_INTERVAL_MS,
  TRANSITION_POLL_INTERVAL_MS,
  useStatusPolling,
} from './useStatusPolling';
import { act, renderHook } from '@testing-library/react';
import { fetchQuery } from 'react-relay';
import type { GraphQLTaggedNode } from 'relay-runtime';

vi.mock('react-relay', () => ({
  fetchQuery: vi.fn(),
  useRelayEnvironment: () => ({}),
}));

const nodesQuery = {} as GraphQLTaggedNode;

const answer = (nodes: ReadonlyArray<unknown>) => ({
  toPromise: () => Promise.resolve({ nodes }),
});

const setHidden = (hidden: boolean) => {
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    value: hidden,
  });
  document.dispatchEvent(new Event('visibilitychange'));
};

const requestedIds = () =>
  vi.mocked(fetchQuery).mock.calls.map(([, , variables]) => variables.ids);

describe('useStatusPolling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(fetchQuery).mockReset();
    vi.mocked(fetchQuery).mockImplementation(((
      _env: unknown,
      _query: unknown,
      variables: { ids: ReadonlyArray<string> },
    ) => answer(variables.ids.map((id) => ({ id })))) as never);
    setHidden(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('reads the rows in transition through nodes(ids) every 2 s', async () => {
    renderHook(() =>
      useStatusPolling({
        nodesQuery,
        transitionIds: ['a', 'b'],
        onStableTick: vi.fn(),
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(TRANSITION_POLL_INTERVAL_MS);
    });
    expect(requestedIds()).toEqual([['a', 'b']]);
    expect(vi.mocked(fetchQuery).mock.calls[0][3]).toEqual({
      fetchPolicy: 'network-only',
    });
  });

  it('splits more than 100 ids into several requests', async () => {
    const ids = Array.from({ length: 150 }, (_, i) => `id-${i}`);
    renderHook(() =>
      useStatusPolling({
        nodesQuery,
        transitionIds: ids,
        onStableTick: vi.fn(),
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(TRANSITION_POLL_INTERVAL_MS);
    });
    expect(requestedIds().map((chunk) => chunk.length)).toEqual([100, 50]);
  });

  it('sends no nodes request when no row is in transition', async () => {
    const onStableTick = vi.fn();
    renderHook(() =>
      useStatusPolling({ nodesQuery, transitionIds: [], onStableTick }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(STABLE_POLL_INTERVAL_MS);
    });
    expect(fetchQuery).not.toHaveBeenCalled();
    expect(onStableTick).toHaveBeenCalledTimes(1);
  });

  it('sends nothing while the tab is hidden', async () => {
    const onStableTick = vi.fn();
    renderHook(() =>
      useStatusPolling({ nodesQuery, transitionIds: ['a'], onStableTick }),
    );

    act(() => setHidden(true));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(STABLE_POLL_INTERVAL_MS * 2);
    });
    expect(fetchQuery).not.toHaveBeenCalled();
    expect(onStableTick).not.toHaveBeenCalled();
  });

  it('reports the ids nodes answered null for', async () => {
    vi.mocked(fetchQuery).mockImplementation((() =>
      answer([{ id: 'a' }, null])) as never);
    const onVanished = vi.fn();
    renderHook(() =>
      useStatusPolling({
        nodesQuery,
        transitionIds: ['a', 'b'],
        onStableTick: vi.fn(),
        onVanished,
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(TRANSITION_POLL_INTERVAL_MS);
    });
    expect(onVanished).toHaveBeenCalledWith(['b']);
  });

  const renderWithPendingAnswer = () => {
    let resolve: (value: unknown) => void = () => {};
    vi.mocked(fetchQuery).mockImplementation((() => ({
      toPromise: () => new Promise((done) => (resolve = done)),
    })) as never);
    const first = vi.fn();
    const view = renderHook(
      ({ onVanished }) =>
        useStatusPolling({
          nodesQuery,
          transitionIds: ['a'],
          onStableTick: vi.fn(),
          onVanished,
        }),
      { initialProps: { onVanished: first } },
    );
    const answerGone = () =>
      act(async () => {
        resolve({ nodes: [null] });
      });
    return { ...view, first, answerGone };
  };

  it('calls the callback of the latest render when an answer arrives', async () => {
    const { rerender, first, answerGone } = renderWithPendingAnswer();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(TRANSITION_POLL_INTERVAL_MS);
    });
    const latest = vi.fn();
    rerender({ onVanished: latest });
    await answerGone();

    expect(latest).toHaveBeenCalledWith(['a']);
    expect(first).not.toHaveBeenCalled();
  });

  it('calls no callback for an answer that arrives after unmount', async () => {
    const { unmount, first, answerGone } = renderWithPendingAnswer();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(TRANSITION_POLL_INTERVAL_MS);
    });
    unmount();
    await answerGone();

    expect(first).not.toHaveBeenCalled();
  });
});
