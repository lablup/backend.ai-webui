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
  it('shows User for a user quota scope', () => {
    render(<VFolderOwnershipTypeCell quotaScopeId="user:0000" />);
    expect(screen.getByText('data.User')).toBeInTheDocument();
  });

  it('shows Project for a project quota scope', () => {
    render(<VFolderOwnershipTypeCell quotaScopeId="project:0000" />);
    expect(screen.getByText('data.Project')).toBeInTheDocument();
  });

  it('shows a dash, not Project, without a quota scope', () => {
    const { container } = render(
      <VFolderOwnershipTypeCell quotaScopeId={null} />,
    );
    expect(container).toHaveTextContent('-');
    expect(screen.queryByText('data.Project')).toBeNull();
    expect(screen.queryByText('data.User')).toBeNull();
  });
});
