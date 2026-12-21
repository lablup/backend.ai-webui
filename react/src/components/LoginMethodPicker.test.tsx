/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import LoginMethodPicker from './LoginMethodPicker';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { LoginOption } from 'backend.ai-client';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

const methods = (...names: string[]): LoginOption[] =>
  names.map((name) => ({
    slug: name.toLowerCase(),
    name,
    form: 'credential',
    username_label: null,
    password_label: null,
  }));

describe('LoginMethodPicker', () => {
  it('draws nothing for one method', () => {
    const { container } = render(
      <LoginMethodPicker
        methods={methods('Password')}
        value="password"
        onChange={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('draws a tab per method for two and reports the slug picked', async () => {
    const onChange = vi.fn();
    render(
      <LoginMethodPicker
        methods={methods('Password', 'LDAP')}
        value="password"
        onChange={onChange}
      />,
    );
    expect(screen.getByText('Password')).toBeInTheDocument();
    await userEvent.click(screen.getByText('LDAP'));
    expect(onChange).toHaveBeenCalledWith('ldap');
  });

  it('draws a select for four methods', () => {
    render(
      <LoginMethodPicker
        methods={methods('Password', 'LDAP', 'PAM', 'Kerberos')}
        value="ldap"
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getAllByText('LDAP').length).toBeGreaterThan(0);
  });
});
