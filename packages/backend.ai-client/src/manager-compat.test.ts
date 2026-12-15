import {
  MIN_SUPPORTED_MANAGER_LINE,
  isSupportedManagerVersion,
} from './manager-compat';
import { describe, expect, it } from 'vitest';

describe('isSupportedManagerVersion', () => {
  it('supports the floor line and every later line', () => {
    expect(isSupportedManagerVersion('26.10.0', '26.10')).toBe(true);
    expect(isSupportedManagerVersion('26.10.7', '26.10')).toBe(true);
    expect(isSupportedManagerVersion('26.11.0', '26.10')).toBe(true);
    expect(isSupportedManagerVersion('27.3.1', '26.10')).toBe(true);
  });

  it('refuses every line below the floor', () => {
    expect(isSupportedManagerVersion('26.9.12', '26.10')).toBe(false);
    expect(isSupportedManagerVersion('26.4.3', '26.10')).toBe(false);
    expect(isSupportedManagerVersion('25.12.0', '26.10')).toBe(false);
  });

  it('compares the month as a number, not as text', () => {
    expect(isSupportedManagerVersion('26.9.0', '26.10')).toBe(false);
    expect(isSupportedManagerVersion('26.10.0', '26.9')).toBe(true);
    expect(isSupportedManagerVersion('26.03.2', '26.4')).toBe(false);
  });

  it('ignores the patch and pre-release parts', () => {
    expect(isSupportedManagerVersion('26.10.0rc1', '26.10')).toBe(true);
    expect(isSupportedManagerVersion('26.10.0a1', '26.10')).toBe(true);
    expect(isSupportedManagerVersion('26.10.0.dev3', '26.10')).toBe(true);
    expect(isSupportedManagerVersion('26.11.0-alpha.0', '26.10')).toBe(true);
    expect(isSupportedManagerVersion('26.9.99.post1', '26.10')).toBe(false);
  });

  it('supports a version it cannot read a line from', () => {
    expect(isSupportedManagerVersion(undefined, '26.10')).toBe(true);
    expect(isSupportedManagerVersion(null, '26.10')).toBe(true);
    expect(isSupportedManagerVersion('', '26.10')).toBe(true);
    expect(isSupportedManagerVersion('main', '26.10')).toBe(true);
  });

  it('has a floor it can read, or it would support every manager', () => {
    expect(MIN_SUPPORTED_MANAGER_LINE).toMatch(/^\d+\.\d+$/);
    expect(isSupportedManagerVersion('26.9.0', 'main')).toBe(true);
  });

  it('checks against the line of this branch by default', () => {
    expect(isSupportedManagerVersion(`${MIN_SUPPORTED_MANAGER_LINE}.0`)).toBe(
      true,
    );
    expect(isSupportedManagerVersion('20.3.0')).toBe(false);
  });
});
