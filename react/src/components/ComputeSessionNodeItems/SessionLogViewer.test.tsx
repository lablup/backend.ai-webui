/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Where the log stays when its height changes. jsdom lays nothing out, so the
 * scroll values of the list are set here.
 */
import SessionLogViewer from './SessionLogViewer';
import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const listProps = vi.fn();

vi.mock('@melloware/react-logviewer', async () => {
  const { Component } = await import('react');
  return {
    LazyLog: class extends Component<{
      estimatedItemSize?: number;
      onScroll: () => void;
    }> {
      state = {};
      offset = 0;
      // As react-window, which reports only a new position.
      handleScroll = ({ currentTarget }: { currentTarget: HTMLElement }) => {
        if (currentTarget.scrollTop === this.offset) return;
        this.offset = currentTarget.scrollTop;
        this.props.onScroll();
      };
      render() {
        listProps(this.props);
        return <div className="react-lazylog" onScroll={this.handleScroll} />;
      }
    },
  };
});

let resize: () => void;
const size = { scrollHeight: 1000, clientHeight: 500 };

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: (entries: Array<{ target: Element }>) => void) {
        this.observe = (target: Element) => {
          resize = () => callback([{ target }]);
        };
      }
      observe: (target: Element) => void;
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  Object.assign(size, { scrollHeight: 1000, clientHeight: 500 });
});

const renderViewer = async () => {
  const view = render(<SessionLogViewer text="one" prependedRows={0} />);
  const list = view.container.querySelector('.react-lazylog') as HTMLElement;
  let top = 0;
  Object.defineProperties(list, {
    scrollHeight: { get: () => size.scrollHeight },
    clientHeight: { get: () => size.clientHeight },
    // As a browser, which keeps the position inside the content.
    scrollTop: {
      get: () => top,
      set: (value: number) => {
        top = Math.max(
          Math.min(value, size.scrollHeight - size.clientHeight),
          0,
        );
      },
    },
  });
  // The first text is placed before the metrics above exist.
  const setText = async (text: string) => {
    view.rerender(<SessionLogViewer text={text} prependedRows={0} />);
    await act(async () => {});
  };
  await setText('two');
  return { list, setText };
};

describe('SessionLogViewer', () => {
  it('stays at the bottom when the list shrinks later', async () => {
    const { list } = await renderViewer();
    expect(list.scrollTop).toBe(500);

    size.clientHeight = 456;
    // A scroll event that the height change leaves behind.
    fireEvent.scroll(list);
    resize();

    expect(list.scrollTop).toBe(544);
    expect(listProps).toHaveBeenLastCalledWith(
      expect.objectContaining({ estimatedItemSize: 19 }),
    );
  });

  it('keeps following when the height changes at the same position', async () => {
    const { list } = await renderViewer();

    size.clientHeight = 485;
    listProps.mock.lastCall?.[0].onScroll();
    resize();

    expect(list.scrollTop).toBe(515);
  });

  it('does not follow once the user moves up, until back at the bottom', async () => {
    const { list, setText } = await renderViewer();

    list.scrollTop = 200;
    fireEvent.scroll(list);
    size.clientHeight = 456;
    resize();
    size.scrollHeight = 1250;
    await setText('three');

    expect(list.scrollTop).toBe(200);

    list.scrollTop = size.scrollHeight;
    fireEvent.scroll(list);
    size.scrollHeight = 1500;
    await setText('four');

    expect(list.scrollTop).toBe(1044);
  });

  it('stays put when the user moves down after the filter is turned off', async () => {
    const { list, setText } = await renderViewer();

    // The filtered lines fit in the list.
    size.scrollHeight = 500;
    list.scrollTop = 0;
    fireEvent.scroll(list);
    // All the lines come back without a scroll event.
    size.scrollHeight = 1000;
    list.scrollTop = 100;
    fireEvent.scroll(list);
    resize();
    size.scrollHeight = 1250;
    await setText('three');

    expect(list.scrollTop).toBe(100);
  });
});
