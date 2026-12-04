/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Header drag-to-reorder for BAITable (#11671). Pointer events rather than HTML5
 drag-and-drop: a sortable header sits inside a `<button>`, whose children
 Firefox never lets start a native drag.
*/
import './BAITableColumnDragHandle.css';
import type { BAITableColumnOverrideRecord } from './tableTypes';
import * as _ from 'lodash-es';
import React, { type ReactNode } from 'react';

export type BAIColumnDropPlacement = 'before' | 'after';

const KEY_ATTR = 'data-bai-column-drag-key';
const DROP_ATTR = 'data-bai-column-drop';
const DRAGGING_ATTR = 'data-bai-column-dragging';
const ACTIVE_ATTR = 'data-bai-column-drag-active';
// Pointer travel, in pixels, before a press on a header becomes a drag.
const DRAG_THRESHOLD = 5;

/**
 * Moves `dragKey` next to `targetKey` and writes the resulting `order` of every
 * column, as the settings modal does. `undefined` when nothing moves.
 */
export const reorderColumnOverrides = ({
  columnKeys,
  overrides,
  effectiveOverrides,
  dragKey,
  targetKey,
  placement,
}: {
  /** Every column key, in declaration order. */
  columnKeys: ReadonlyArray<string>;
  /** The user's overrides, which the result extends. */
  overrides: BAITableColumnOverrideRecord;
  /** Defaults merged under `overrides`: what the grid orders by. */
  effectiveOverrides: BAITableColumnOverrideRecord;
  dragKey: string;
  targetKey: string;
  placement: BAIColumnDropPlacement;
}): BAITableColumnOverrideRecord | undefined => {
  const current = _.map(columnKeys, (key, index) => ({ key, index }))
    .sort(
      (a, b) =>
        (effectiveOverrides[a.key]?.order ?? Number.MAX_SAFE_INTEGER) -
          (effectiveOverrides[b.key]?.order ?? Number.MAX_SAFE_INTEGER) ||
        a.index - b.index,
    )
    .map(({ key }) => key);
  if (dragKey === targetKey || !current.includes(dragKey)) return undefined;
  const next = current.filter((key) => key !== dragKey);
  const targetIndex = next.indexOf(targetKey);
  if (targetIndex === -1) return undefined;
  next.splice(targetIndex + (placement === 'after' ? 1 : 0), 0, dragKey);
  if (_.isEqual(next, current)) return undefined;
  const result: BAITableColumnOverrideRecord = { ...overrides };
  next.forEach((key, order) => {
    // A written entry replaces the default one, so carry its hidden/width.
    result[key] = { ...effectiveOverrides[key], ...result[key], order };
  });
  return result;
};

interface DropTarget {
  cell: HTMLTableCellElement;
  key: string;
  placement: BAIColumnDropPlacement;
}

const findDropTarget = (
  row: HTMLTableRowElement,
  clientX: number,
  dragKey: string,
): DropTarget | null => {
  // A header scrolled under a sticky pinned cell is not a target.
  // Probe at the header row's middle: the pointer may have drifted into the body.
  const rowRect = row.getBoundingClientRect();
  const hitCell = document
    .elementFromPoint?.(clientX, rowRect.top + rowRect.height / 2)
    ?.closest('th');
  for (const handle of Array.from(
    row.querySelectorAll<HTMLElement>(`[${KEY_ATTR}]`),
  )) {
    const cell = handle.closest('th');
    const key = handle.getAttribute(KEY_ATTR);
    if (!cell || !key) continue;
    const rect = cell.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right) continue;
    if (key === dragKey || (hitCell && hitCell !== cell)) return null;
    return {
      cell,
      key,
      placement: clientX < rect.left + rect.width / 2 ? 'before' : 'after',
    };
  }
  return null;
};

// The release after a drag would click the sort button under the pointer.
const swallowNextClick = () => {
  const swallow = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
  };
  window.addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(() =>
    window.removeEventListener('click', swallow, { capture: true }),
  );
};

export interface BAITableColumnDragHandleProps {
  columnKey: string;
  children?: ReactNode;
  onDrop: (
    dragKey: string,
    targetKey: string,
    placement: BAIColumnDropPlacement,
  ) => void;
}

/** Wraps a header's content so pressing and dragging it moves the column. */
const BAITableColumnDragHandle: React.FC<BAITableColumnDragHandleProps> = ({
  columnKey,
  children,
  onDrop,
}) => {
  'use memo';
  const handlePointerDown = (event: React.PointerEvent<HTMLSpanElement>) => {
    // Touch keeps the header row's own horizontal scroll.
    if (event.button !== 0 || !event.isPrimary || event.pointerType === 'touch')
      return;
    const sourceCell = event.currentTarget.closest('th');
    const row = event.currentTarget.closest('tr');
    if (!sourceCell || !row) return;
    const startX = event.clientX;
    const startY = event.clientY;
    let isDragging = false;
    let drop: DropTarget | null = null;

    const setDrop = (next: DropTarget | null) => {
      if (next?.cell === drop?.cell && next?.placement === drop?.placement)
        return;
      drop?.cell.removeAttribute(DROP_ATTR);
      next?.cell.setAttribute(DROP_ATTR, next.placement);
      drop = next;
    };
    const handleMove = (moveEvent: PointerEvent) => {
      if (!isDragging) {
        if (
          Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) <
          DRAG_THRESHOLD
        )
          return;
        isDragging = true;
        sourceCell.setAttribute(DRAGGING_ATTR, '');
        document.documentElement.setAttribute(ACTIVE_ATTR, '');
      }
      setDrop(findDropTarget(row, moveEvent.clientX, columnKey));
    };
    const finish = (shouldCommit: boolean) => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
      window.removeEventListener('keydown', handleKeyDown, true);
      const target = drop;
      setDrop(null);
      sourceCell.removeAttribute(DRAGGING_ATTR);
      document.documentElement.removeAttribute(ACTIVE_ATTR);
      if (!isDragging) return;
      if (isPointerDown) {
        // Cancelled mid-press: swallow the click of the release still to come.
        const disarm = () => {
          window.removeEventListener('pointerup', armOnRelease);
          window.removeEventListener('pointercancel', disarm);
        };
        const armOnRelease = () => {
          disarm();
          swallowNextClick();
        };
        window.addEventListener('pointerup', armOnRelease);
        window.addEventListener('pointercancel', disarm);
      } else {
        swallowNextClick();
      }
      if (shouldCommit && target) {
        onDrop(columnKey, target.key, target.placement);
      }
    };
    let isPointerDown = true;
    const handleUp = () => {
      isPointerDown = false;
      finish(true);
    };
    const handleCancel = () => {
      isPointerDown = false;
      finish(false);
    };
    const handleKeyDown = (keyEvent: KeyboardEvent) => {
      if (keyEvent.key !== 'Escape' || !isDragging) return;
      keyEvent.stopPropagation();
      finish(false);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
    window.addEventListener('keydown', handleKeyDown, true);
  };

  return (
    <span
      className="bai-table-column-drag"
      {...{ [KEY_ATTR]: columnKey }}
      onPointerDown={handlePointerDown}
    >
      {children}
    </span>
  );
};

export default BAITableColumnDragHandle;
