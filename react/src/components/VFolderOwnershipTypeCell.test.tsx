/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import VFolderOwnershipTypeCell from './VFolderOwnershipTypeCell';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('VFolderOwnershipTypeCell', () => {
  it('shows User for a personal project', () => {
    render(<VFolderOwnershipTypeCell projectType="PERSONAL" />);
    expect(screen.getByText('data.User')).toBeInTheDocument();
  });

  it('shows Project for any other project type', () => {
    render(<VFolderOwnershipTypeCell projectType="GENERAL" />);
    expect(screen.getByText('data.Project')).toBeInTheDocument();
  });

  it('shows a dash, not Project, where the project is unreadable', () => {
    const { container } = render(
      <VFolderOwnershipTypeCell projectType={null} />,
    );
    expect(container).toHaveTextContent('-');
    expect(screen.queryByText('data.Project')).toBeNull();
    expect(screen.queryByText('data.User')).toBeNull();
  });
});
