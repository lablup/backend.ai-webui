/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isCidrRange, isValidIP } from '../../../helper';

// The limits of the server's `internal/domain/ingressgatewaygroup/rules.go`.
export const MAX_NAME_LENGTH = 64;
const MAX_DOMAIN_LENGTH = 189;
const MAX_LISTENERS = 64;
const MAX_PORT = 65535;
const HTTPS_DEFAULT_PORT = 443;

/** The domain the server takes: without `*.`. */
export const normalizeDomain = (text: string | undefined) =>
  (text ?? '').trim().replace(/^\*\./, '');

export const isValidDomain = (domain: string) => {
  const labels = domain.split('.');
  return (
    domain.length <= MAX_DOMAIN_LENGTH &&
    labels.length >= 2 &&
    labels.every((label) => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(label))
  );
};

/**
 * Ports of a text such as `443, 10000-10010`, sorted; `null` when the text is
 * not a list of ports and ranges. A range is cut just over the listener limit.
 */
export const parsePorts = (text: string | undefined): number[] | null => {
  const ports: number[] = [];
  for (const token of (text ?? '').split(',')) {
    if (!token.trim()) continue;
    const match = /^\s*(\d+)\s*(?:[-~]\s*(\d+)\s*)?$/.exec(token);
    if (!match) return null;
    const from = Number(match[1]);
    const to = Number(match[2] ?? match[1]);
    if (from > to) return null;
    for (let i = 0; i <= Math.min(to - from, MAX_LISTENERS); i++) {
      ports.push(from + i);
    }
    // The end of a cut range still has to be a port.
    if (to > MAX_PORT) ports.push(to);
  }
  return ports.sort((a, b) => a - b);
};

export const formatPorts = (ports: ReadonlyArray<number>) => {
  const sorted = [...ports].sort((a, b) => a - b);
  const runs: Array<[number, number]> = [];
  for (const port of sorted) {
    const last = runs[runs.length - 1];
    if (last && port === last[1] + 1) last[1] = port;
    else runs.push([port, port]);
  }
  return runs
    .map(([from, to]) => (from === to ? `${from}` : `${from}-${to}`))
    .join(', ');
};

export type PortPoolError =
  'format' | 'range' | 'duplicate' | 'limit' | 'tcp443';

/** The first rule the field `protocol` of the pool breaks. */
export const checkPortPool = (
  httpsText: string | undefined,
  tcpText: string | undefined,
  protocol: 'https' | 'tcp',
): PortPoolError | null => {
  const https = parsePorts(httpsText);
  const tcp = parsePorts(tcpText);
  const own = protocol === 'https' ? https : tcp;
  if (!own) return 'format';
  if (own.some((port) => port < 1 || port > MAX_PORT)) return 'range';
  if (protocol === 'tcp' && own.includes(HTTPS_DEFAULT_PORT)) return 'tcp443';
  const other = (protocol === 'https' ? tcp : https) ?? [];
  if (
    new Set(own).size !== own.length ||
    own.some((port) => other.includes(port))
  ) {
    return 'duplicate';
  }
  // HTTP apps take the listener of port 443 whether the pool names it or not.
  const listeners =
    own.length + other.length + ([...(https ?? [])].includes(443) ? 0 : 1);
  return listeners > MAX_LISTENERS ? 'limit' : null;
};

export const parseClientIps = (text: string | undefined) =>
  (text ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

/** The network an address or a CIDR names, in one spelling. */
const networkOf = (item: string) => {
  const [address, prefix] = item.split('/');
  const isV6 = address.includes(':');
  const canonical = isV6 ? new URL(`http://[${address}]`).hostname : address;
  return `${canonical}/${Number(prefix ?? (isV6 ? 128 : 32))}`;
};

export const checkClientIps = (
  text: string | undefined,
): { error: 'format' | 'duplicate'; item: string } | null => {
  const seen = new Set<string>();
  for (const item of parseClientIps(text)) {
    const isValid = item.includes('/')
      ? /\/\d+$/.test(item) && isCidrRange(item)
      : isValidIP(item);
    if (!isValid) return { error: 'format', item };
    let network: string;
    try {
      network = networkOf(item);
    } catch {
      // `URL` refuses some spellings the check above lets through, as `:::`.
      return { error: 'format', item };
    }
    if (seen.has(network)) return { error: 'duplicate', item };
    seen.add(network);
  }
  return null;
};
