/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ValidationIssueAlert from './ValidationIssueAlert';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) =>
      options ? `${key} ${JSON.stringify(options)}` : key,
  }),
}));

describe('ValidationIssueAlert', () => {
  it('renders nothing without issues', () => {
    const { container } = render(<ValidationIssueAlert issues={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lists each issue, with its line number when it is known', () => {
    render(
      <ValidationIssueAlert
        issues={[
          { message: 'root: must have required property models' },
          { message: 'bad indentation', line: 3 },
        ]}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'general.ValidationIssues',
    );
    expect(
      screen.getByText('root: must have required property models'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'general.LineNumberMessage {"line":3,"message":"bad indentation"}',
      ),
    ).toBeInTheDocument();
  });
});
