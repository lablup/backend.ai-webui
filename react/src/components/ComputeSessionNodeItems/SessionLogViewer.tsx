/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { LazyLog } from '@melloware/react-logviewer';
import React, { useEffect, useLayoutEffect, useRef } from 'react';

const ROW_HEIGHT = 19;

export interface SessionLogViewerProps {
  text: string;
  /** Rows put in front of the text so far. */
  prependedRows: number;
  /** 1-based row of the last line of the previous read. */
  highlight?: number;
}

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

  useLayoutEffect(() => {
    const { top, isAtBottom, prependedRows: before } = positionRef.current;
    const added = Math.max(prependedRows - before, 0) * ROW_HEIGHT;
    positionRef.current.prependedRows = prependedRows;
    // LazyLog scrolls on its own while it takes the new text, in updates React
    // flushes before this microtask.
    queueMicrotask(() => {
      const list = containerRef.current?.querySelector('.react-lazylog');
      if (!list) return;
      list.scrollTop = isAtBottom ? list.scrollHeight : top + added;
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
        onScroll={() => {
          const list = containerRef.current?.querySelector('.react-lazylog');
          if (!list) return;
          positionRef.current.top = list.scrollTop;
          positionRef.current.isAtBottom =
            list.scrollHeight - list.scrollTop - list.clientHeight < 2;
        }}
      />
    </div>
  );
};

export default SessionLogViewer;
