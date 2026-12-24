/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import WebUIThemeProvider, { type WebUIThemeMode } from './WebUIThemeProvider';
import { resolveRoleTheme } from './resolveRoleTheme';
import { useTheme } from '@lablup/ui-common/theme';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

const brand = resolveRoleTheme(undefined, 'brand');
const admin = resolveRoleTheme(undefined, 'admin');

const ModeProbe = () => {
  const { mode } = useTheme();
  return <span data-testid="probe">{mode}</span>;
};

const renderNested = (
  parentMode: 'light' | 'dark',
  childMode?: WebUIThemeMode,
) =>
  render(
    <WebUIThemeProvider theme={brand} mode={parentMode}>
      <WebUIThemeProvider theme={admin} mode={childMode}>
        <ModeProbe />
      </WebUIThemeProvider>
    </WebUIThemeProvider>,
  );

const nearestThemeMode = () =>
  screen
    .getByTestId('probe')
    .closest('[data-astryx-theme]')
    ?.getAttribute('data-theme');

describe('WebUIThemeProvider', () => {
  it.each(['light', 'dark'] as const)(
    'follows a parent forced to %s when no mode is given',
    (parentMode) => {
      renderNested(parentMode);
      expect(screen.getByTestId('probe')).toHaveTextContent(parentMode);
      expect(nearestThemeMode()).toBe(parentMode);
    },
  );

  it.each([
    ['light', 'dark'],
    ['dark', 'light'],
  ] as const)('inverts a %s parent to %s', (parentMode, expected) => {
    renderNested(parentMode, 'invert');
    expect(screen.getByTestId('probe')).toHaveTextContent(expected);
    expect(nearestThemeMode()).toBe(expected);
  });

  it('passes an explicit mode through regardless of the parent', () => {
    renderNested('light', 'dark');
    expect(nearestThemeMode()).toBe('dark');
  });

  it('applies the nested theme', () => {
    renderNested('light');
    expect(
      screen
        .getByTestId('probe')
        .closest('[data-astryx-theme]')
        ?.getAttribute('data-astryx-theme'),
    ).toBe(admin.name);
  });
});
