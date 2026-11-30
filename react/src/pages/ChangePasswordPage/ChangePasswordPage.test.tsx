/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ChangePasswordPage from './ChangePasswordPage';
import { render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { loadPublicConfig } = vi.hoisted(() => ({
  loadPublicConfig: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../components/MainLayout/MainLayout', () => ({
  CSSTokenVariables: () => null,
}));
vi.mock('./components/ChangePasswordView', () => ({ default: () => null }));
vi.mock('../../hooks/useWebUIConfig', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useWebUIConfig')>()),
  useInitializeConfig: () => ({ loadPublicConfig }),
}));

describe('ChangePasswordPage', () => {
  it('reads the public config itself, LoginView being absent (/change-password)', async () => {
    render(<ChangePasswordPage />);
    await waitFor(() => expect(loadPublicConfig).toHaveBeenCalled());
  });
});
