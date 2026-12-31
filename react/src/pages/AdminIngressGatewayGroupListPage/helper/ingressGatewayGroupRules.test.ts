/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { formatPorts } from '../../../helper/ingressAddress';
import {
  checkClientIps,
  checkPortPool,
  isValidDomain,
  normalizeDomain,
  parsePorts,
} from './ingressGatewayGroupRules';
import { describe, expect, it } from 'vitest';

describe('domain', () => {
  it('drops a leading *.', () => {
    expect(normalizeDomain(' *.apps.example.com ')).toBe('apps.example.com');
    expect(normalizeDomain('apps.example.com')).toBe('apps.example.com');
  });

  it.each([
    ['apps.example.com', true],
    ['a-1.io', true],
    ['localhost', false],
    ['Apps.example.com', false],
    ['-a.example.com', false],
    ['a..com', false],
    [`${'a'.repeat(64)}.com`, false],
    [`${'a'.repeat(63)}.${'b'.repeat(63)}.${'c'.repeat(62)}`, false],
  ])('%s is valid: %s', (domain, valid) => {
    expect(isValidDomain(domain)).toBe(valid);
  });
});

describe('ports', () => {
  it('reads ports and ranges, and writes them back', () => {
    expect(parsePorts('10000-10002, 443, 8000 ~ 8001')).toEqual([
      443, 8000, 8001, 10000, 10001, 10002,
    ]);
    expect(formatPorts([10001, 443, 10000, 10002])).toBe('443, 10000-10002');
    expect(parsePorts('')).toEqual([]);
    expect(parsePorts('80a')).toBeNull();
    expect(parsePorts('10-1')).toBeNull();
  });

  it.each([
    ['443', '10000-10062', 'tcp', null],
    ['443', '10000-10063', 'tcp', 'limit'],
    // Without 443 in the pool its listener still counts.
    ['', '10000-10063', 'tcp', 'limit'],
    ['', '10000-10062', 'tcp', null],
    ['', '10000-10099', 'tcp', 'limit'],
    ['', '1-65535', 'tcp', 'limit'],
    ['', '0', 'tcp', 'range'],
    ['', '65530-65600', 'tcp', 'range'],
    ['', '443', 'tcp', 'tcp443'],
    ['443', '', 'https', null],
    ['8000', '8000', 'tcp', 'duplicate'],
    ['8000, 8000', '', 'https', 'duplicate'],
    ['abc', '', 'https', 'format'],
  ] as const)('HTTPS "%s" TCP "%s" (%s): %s', (https, tcp, field, error) => {
    expect(checkPortPool(https, tcp, field)).toBe(error);
  });
});

describe('allowed client IPs', () => {
  it.each(['', '10.0.0.0/8', '10.0.0.1, 2001:db8::/32'])('takes %s', (text) => {
    expect(checkClientIps(text)).toBeNull();
  });

  it.each([
    ['10.0.0.1/8', 'format'],
    ['10.0.0.0/8x', 'format'],
    ['host', 'format'],
    ['1::2::3/64', 'format'],
    [':::/0', 'format'],
    ['fffff::/16', 'format'],
    ['10.0.0.1, 10.0.0.1/32', 'duplicate'],
    ['2001:db8::1, 2001:0db8:0::1', 'duplicate'],
  ])('refuses %s', (text, error) => {
    expect(checkClientIps(text)?.error).toBe(error);
  });
});
