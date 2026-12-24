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
    const { container } = render(<ValidationIssueAlert issues={issues} />);
    expect(container).toHaveTextContent('general.ValidationIssues');
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual(rowTexts);
  });

  it('shows the title it is given instead of the default one', () => {
    const { container } = render(
      <ValidationIssueAlert title="Not valid JSON" issues={issues} />,
    );
    expect(container).toHaveTextContent('Not valid JSON');
    expect(container).not.toHaveTextContent('general.ValidationIssues');
  });

  it('is not a live region, so a typing pause does not interrupt', () => {
    render(<ValidationIssueAlert issues={issues} />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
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
