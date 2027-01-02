/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { LazyLog } from '@melloware/react-logviewer';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';

const ROW_HEIGHT = 19;
// `LazyLog` hands its props to react-window, which assumes 50px for a row it has
// not drawn yet.
const LIST_PROPS = { estimatedItemSize: ROW_HEIGHT };

export interface SessionLogViewerProps {
  text: string;
  /** Rows put in front of the text so far. */
  prependedRows: number;
  /** 1-based row of the last line of the previous read. */
  highlight?: number;
}

/** The members of `LazyLog` that its types leave out. */
type SearchableLazyLog = LazyLog & {
  state: {
    isSearching?: boolean;
    searchKeywords?: string;
    resultLines: Array<number>;
    currentResultsPosition: number;
    isFilteringLinesWithMatches: boolean;
  };
  handleSearch: (keywords: string) => void;
};

/**
 * `LazyLog` does not search again when its text changes, so the matches keep the
 * old row numbers. Returns how many of the rows in front it now shows.
 */
const searchAgain = (viewer: SearchableLazyLog, rowsInFront: number) => {
  const { isSearching, searchKeywords, currentResultsPosition } = viewer.state;
  if (!isSearching || !searchKeywords) return rowsInFront;
  // `handleSearch` keeps its results while the keywords are the same.
  flushSync(() => viewer.setState({ searchKeywords: '' }));
  flushSync(() => viewer.handleSearch(searchKeywords));
  const { resultLines, isFilteringLinesWithMatches } = viewer.state;
  const inFront = resultLines.filter((row) => row <= rowsInFront);
  flushSync(() =>
    viewer.setState({
      currentResultsPosition: Math.max(
        Math.min(
          currentResultsPosition + inFront.length,
          resultLines.length - 1,
        ),
        0,
      ),
    }),
  );
  return isFilteringLinesWithMatches ? new Set(inFront).size : rowsInFront;
};

/**
 * `LazyLog` that stays at the bottom while it is there, and otherwise keeps the
 * rows in view when the text changes.
 */
const SessionLogViewer: React.FC<SessionLogViewerProps> = ({
  text,
  prependedRows,
  highlight,
}) => {
  'use memo';
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<LazyLog>(null);
  const positionRef = useRef({ top: 0, isAtBottom: true, prependedRows });
  const resizeObserverRef = useRef<ResizeObserver>(null);

  useEffect(() => () => resizeObserverRef.current?.disconnect(), []);

  useLayoutEffect(() => {
    const { top, isAtBottom, prependedRows: before } = positionRef.current;
    const rowsInFront = Math.max(prependedRows - before, 0);
    positionRef.current.prependedRows = prependedRows;
    // LazyLog scrolls on its own while it takes the new text, in updates React
    // flushes before this microtask.
    queueMicrotask(() => {
      const list = containerRef.current?.querySelector('.react-lazylog');
      const viewer = viewerRef.current as SearchableLazyLog | null;
      if (!list || !viewer) return;
      // The dialog can still shrink the list, which sends no scroll event.
      resizeObserverRef.current ??= new ResizeObserver(([{ target }]) => {
        if (positionRef.current.isAtBottom) {
          target.scrollTop = target.scrollHeight;
          positionRef.current.top = target.scrollTop;
        }
      });
      resizeObserverRef.current.observe(list);
      const shown = searchAgain(viewer, rowsInFront);
      list.scrollTop = isAtBottom
        ? list.scrollHeight
        : top + shown * ROW_HEIGHT;
      positionRef.current.top = list.scrollTop;
      positionRef.current.isAtBottom = isAtBottom;
      // The browser sends no event when the position ends where it started,
      // and the list would render the rows of LazyLog's own scroll.
      list.dispatchEvent(new Event('scroll'));
    });
  }, [text, prependedRows]);

  // LazyLog reads `highlight` only while it highlights nothing.
  useEffect(() => {
    const viewer = viewerRef.current;
    viewer?.setState({ highlight: null }, () => viewer.forceUpdate());
  }, [highlight]);

  return (
    <div ref={containerRef} style={{ height: '100%' }}>
      <LazyLog
        ref={viewerRef}
        caseInsensitive
        enableSearch
        enableSearchNavigation
        selectableLines
        text={text}
        highlight={highlight}
        extraLines={1}
        rowHeight={ROW_HEIGHT}
        {...LIST_PROPS}
        onScroll={() => {
          const list = containerRef.current?.querySelector('.react-lazylog');
          if (!list) return;
          const { top, isAtBottom } = positionRef.current;
          positionRef.current.top = list.scrollTop;
          // At the same position only the height changed, as when a horizontal
          // scrollbar appears under the last rows.
          positionRef.current.isAtBottom =
            list.scrollHeight - list.scrollTop - list.clientHeight < 2 ||
            (isAtBottom && list.scrollTop === top);
        }}
      />
    </div>
  );
};

export default SessionLogViewer;
