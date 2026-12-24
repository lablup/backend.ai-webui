/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import TrendStat, { type TrendStatProps } from './TrendStat';
import { colorVars } from '@lablup/ui-common/theme/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { BAIFlex } from 'backend.ai-ui';
import React from 'react';

export interface StatRowItem extends TrendStatProps {
  key: string;
  /** Makes the stat a button, e.g. one that lists the rows it counts. */
  onClick?: () => void;
}

const styles = stylex.create({
  statButton: {
    display: 'block',
    width: '100%',
    padding: 0,
    border: 'none',
    font: 'inherit',
    color: 'inherit',
    textAlign: 'start',
    cursor: 'pointer',
    backgroundColor: {
      default: 'transparent',
      ':hover': colorVars['--color-overlay-hover'],
    },
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colorVars['--color-accent']}`,
    },
    outlineOffset: -2,
  },
});

/** Equal-width stats that wrap under each other when the card is narrow; every count card draws its numbers with it. */
const StatRow: React.FC<{
  items: ReadonlyArray<StatRowItem>;
  /** Tighter columns that keep four small counts on one line in a 2-column card. */
  compact?: boolean;
}> = ({ items, compact }) => {
  'use memo';
  return (
    <BAIFlex
      direction="row"
      gap={compact ? 'md' : 'lg'}
      wrap="wrap"
      align="start"
    >
      {items.map(({ key, onClick, ...item }) => (
        <BAIFlex
          key={key}
          direction="column"
          align="stretch"
          style={{ flex: compact ? '1 1 80px' : '1 1 112px', minWidth: 0 }}
        >
          {onClick ? (
            <button
              type="button"
              {...stylex.props(styles.statButton)}
              onClick={onClick}
            >
              <TrendStat {...item} />
            </button>
          ) : (
            <TrendStat {...item} />
          )}
        </BAIFlex>
      ))}
    </BAIFlex>
  );
};

export default StatRow;
