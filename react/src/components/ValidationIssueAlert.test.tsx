/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ValidationIssueAlert, {
  ValidationIssueList,
} from './ValidationIssueAlert';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) =>
      options ? `${key} ${JSON.stringify(options)}` : key,
  }),
}));

const issues = [
  { message: 'root: must have required property models' },
  { message: 'bad indentation', line: 3 },
];
const rowTexts = [
  'root: must have required property models',
  'general.LineNumberMessage {"line":3,"message":"bad indentation"}',
];

describe('ValidationIssueAlert', () => {
  it('renders nothing without issues', () => {
    const { container } = render(<ValidationIssueAlert issues={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lists each issue, with its line number when it is known', () => {
    render(<ValidationIssueAlert issues={issues} />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'general.ValidationIssues',
    );
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual(rowTexts);
  });

  it('shows the title it is given instead of the default one', () => {
    render(<ValidationIssueAlert title="Not valid JSON" issues={issues} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Not valid JSON');
    expect(alert).not.toHaveTextContent('general.ValidationIssues');
  });
});

describe('ValidationIssueList', () => {
  it('lists each issue in a box that scrolls a long list', () => {
    const { container } = render(<ValidationIssueList issues={issues} />);
    for (const text of rowTexts) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(container.firstElementChild).toHaveStyle({
      maxHeight: '165px',
      overflowY: 'auto',
    });
  });
});
