/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import VFolderOwnershipTypeCell, {
  getVFolderOwner,
  getVFolderOwnership,
} from './VFolderOwnershipTypeCell';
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

  it('prefers the owner project type over the quota scope', () => {
    render(
      <VFolderOwnershipTypeCell
        quotaScopeId="project:0000"
        ownerProjectType="PERSONAL"
      />,
    );
    expect(screen.getByText('data.User')).toBeInTheDocument();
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

describe('getVFolderOwner', () => {
  it('is the owner email of a shared personal folder', () => {
    const vfolder = {
      quotaScopeId: 'user:0000',
      ownerProjectType: 'PERSONAL',
      ownerUserEmail: 'owner@example.com',
      ownerProjectName: null,
    };
    expect(getVFolderOwnership(vfolder)).toBe('USER');
    expect(getVFolderOwner(vfolder)).toBe('owner@example.com');
  });

  it('is the project name of a project folder', () => {
    const vfolder = {
      quotaScopeId: 'project:0000',
      ownerProjectType: 'GENERAL',
      ownerUserEmail: null,
      ownerProjectName: 'team-alpha',
    };
    expect(getVFolderOwnership(vfolder)).toBe('PROJECT');
    expect(getVFolderOwner(vfolder)).toBe('team-alpha');
  });

  it('is null when no owner field is set', () => {
    expect(getVFolderOwner({})).toBeNull();
    expect(
      getVFolderOwner({ quotaScopeId: 'user:0000', ownerUserEmail: null }),
    ).toBeNull();
  });
});
