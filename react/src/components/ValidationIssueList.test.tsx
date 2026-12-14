/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ValidationIssueList from './ValidationIssueList';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) =>
      options ? `${key} ${JSON.stringify(options)}` : key,
  }),
}));

describe('ValidationIssueList', () => {
  it('lists each issue, with its line number when it is known', () => {
    render(
      <ValidationIssueList
        data-testid="issues"
        issues={[
          { message: 'root: must have required property models' },
          { message: 'bad indentation', line: 3 },
        ]}
      />,
    );
    expect(
      Array.from(screen.getByTestId('issues').children).map(
        (row) => row.textContent,
      ),
    ).toEqual([
      'root: must have required property models',
      'general.LineNumberMessage {"line":3,"message":"bad indentation"}',
    ]);
  });

  it('scrolls a long list in place', () => {
    render(<ValidationIssueList data-testid="issues" issues={[]} />);
    expect(screen.getByTestId('issues')).toHaveStyle({
      maxHeight: '165px',
      overflowY: 'auto',
    });
  });
});
