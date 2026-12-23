/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type React from 'react';

/** Elements of a row that act on their own. */
const OWN_ACTION =
  'a, button, input, label, select, textarea, [role="button"], [role="checkbox"], [role="menuitem"], [role="dialog"]';

/**
 * `onRow` props that make a whole table row open something, by click or by
 * Enter / Space on the focused row. A click on a control, in the checkbox
 * cell, in a layer the row renders elsewhere, or one that ends a text
 * selection is left alone.
 */
export const getRowOpenProps = (
  open: () => void,
): React.HTMLAttributes<HTMLTableRowElement> => ({
  tabIndex: 0,
  style: { cursor: 'pointer' },
  onClick: (event) => {
    const row = event.currentTarget;
    const target = event.target as Element;
    // React bubbles a portal's events to the row that rendered it.
    if (!row.contains(target) || target.closest(OWN_ACTION)) return;
    if (target.closest('td')?.querySelector('input[type="checkbox"]')) return;
    const selection = window.getSelection();
    if (selection?.toString() && row.contains(selection.anchorNode)) return;
    open();
  },
  onKeyDown: (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    open();
  },
});
