/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { LazyLog, ScrollFollow } from '@melloware/react-logviewer';
import { act, render } from '@testing-library/react';
import { Component, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SCROLLBAR_SIZE = 15;
const SEARCH_BAR_HEIGHT = 45;
const ROW_HEIGHT = 19;
const LINE_COUNT = 50;
const CONTENT_HEIGHT = ROW_HEIGHT * (LINE_COUNT + 1);

class CatchError extends Component<
  { onError: (error: Error) => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const renderLogAtListHeight = async (listHeight: number) => {
  const containerHeight = listHeight + SEARCH_BAR_HEIGHT;
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(
    containerHeight,
  );
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(
    800 - SCROLLBAR_SIZE,
  );
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(3000);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    height: containerHeight,
    width: 800,
  } as DOMRect);

  const onError = vi.fn();
  const text = Array.from({ length: LINE_COUNT }, (_, i) => `line ${i}`).join(
    '\n',
  );
  render(
    <CatchError onError={onError}>
      <ScrollFollow
        startFollowing
        render={({ follow, onScroll }) => (
          <LazyLog
            enableSearch
            text={text}
            extraLines={1}
            follow={follow}
            onScroll={onScroll}
          />
        )}
      />
    </CatchError>,
  );
  await act(async () => {
    await vi.advanceTimersByTimeAsync(500);
  });
  return onError;
};

describe('container log viewer following the end of the log', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private callback: ResizeObserverCallback) {}
        observe() {
          setTimeout(() => this.callback([], this as never), 0);
        }
        unobserve() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    CONTENT_HEIGHT,
    CONTENT_HEIGHT + 6,
    CONTENT_HEIGHT + SCROLLBAR_SIZE - 1,
  ])(
    'renders a log with a wide line when the list is %ipx tall and the log is just as tall',
    async (listHeight) => {
      const onError = await renderLogAtListHeight(listHeight);
      expect(onError).not.toHaveBeenCalled();
    },
  );
});
