/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AdminViewSwitchTour from './AdminViewSwitchTour';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ setFlag: vi.fn() }));

// The setter stores nothing, as when saving the account settings fails and the
// flag is rolled back.
vi.mock('../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [false, mocks.setFlag],
}));
vi.mock('../hooks/useCurrentUserProjectRoles', () => ({
  useEffectiveAdminRole: () => 'superadmin',
}));
vi.mock('../hooks/useRouteScope', () => ({
  useRouteScope: () => 'admin',
}));

describe('AdminViewSwitchTour', () => {
  it('stays closed after closing even when the seen flag is not stored', async () => {
    const user = userEvent.setup();
    render(<AdminViewSwitchTour />);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(mocks.setFlag).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
