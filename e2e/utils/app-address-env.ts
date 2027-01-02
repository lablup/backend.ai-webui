/**
 * The app address domains of a local stack: `BAI_LOCAL_ADDRESS_*` of backend.ai's
 * `scripts/k8s-local-stack.sh env`, given as `E2E_ADDRESS_*`. Each set is a
 * wildcard domain that a port on 127.0.0.1 serves: `A` and `B` are public
 * groups, `AUTH` takes a token or a login.
 */
import { test } from '@playwright/test';
import { createHash, X509Certificate } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import type { IncomingHttpHeaders } from 'node:http';
import { request } from 'node:https';

const SETS = ['A', 'B', 'AUTH'] as const;
export type AddressSet = (typeof SETS)[number];

export interface AddressEndpoint {
  domain: string;
  port: number;
}

function endpointOf(set: AddressSet): AddressEndpoint | undefined {
  const domain = process.env[`E2E_ADDRESS_${set}_DOMAIN`];
  const port = Number(process.env[`E2E_ADDRESS_${set}_PORT`]);
  return domain && port ? { domain, port } : undefined;
}

/** The certificate file, when the variable names one that exists. */
function caFile(): string | undefined {
  const path = process.env.E2E_ADDRESS_CA;
  return path && statSync(path, { throwIfNoEntry: false })?.isFile()
    ? path
    : undefined;
}

/**
 * Chromium switches that resolve the address domains to their ports and accept
 * the key of their certificate only; none without the variables or the file.
 */
export function addressBrowserArgs(): string[] {
  const rules = SETS.flatMap((set) => {
    const endpoint = endpointOf(set);
    return endpoint
      ? [`MAP *.${endpoint.domain}:443 127.0.0.1:${endpoint.port}`]
      : [];
  });
  const ca = caFile();
  if (!rules.length || !ca) return [];
  const key = new X509Certificate(readFileSync(ca)).publicKey.export({
    type: 'spki',
    format: 'der',
  });
  return [
    `--host-resolver-rules=${rules.join(', ')}`,
    `--ignore-certificate-errors-spki-list=${createHash('sha256').update(key).digest('base64')}`,
  ];
}

/** The set's endpoint; skips the running test without its variables or file. */
export function requireAddress(set: AddressSet): AddressEndpoint {
  const endpoint = endpointOf(set);
  test.skip(
    !endpoint || !process.env.E2E_ADDRESS_CA,
    `needs E2E_ADDRESS_CA, E2E_ADDRESS_${set}_DOMAIN and E2E_ADDRESS_${set}_PORT`,
  );
  test.skip(
    !caFile(),
    `E2E_ADDRESS_CA is not a file: ${process.env.E2E_ADDRESS_CA}`,
  );
  return endpoint!;
}

/**
 * `GET https://<host><path>` of an address, from the test process: no browser
 * session goes with it and no trace records its headers. `host` is under the
 * endpoint's domain. An error never holds the headers.
 */
export function getAddress(
  endpoint: AddressEndpoint,
  host: string,
  path = '/',
  headers: Record<string, string> = {},
): Promise<{ status: number; headers: IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    const fail = (error: Error) =>
      reject(new Error(`GET https://${host}${path}: ${error.message}`));
    request(
      {
        host: '127.0.0.1',
        port: endpoint.port,
        servername: host,
        path,
        headers: { ...headers, Host: host },
        ca: readFileSync(process.env.E2E_ADDRESS_CA!),
        agent: false,
        signal: AbortSignal.timeout(10_000),
      },
      (response) => {
        let body = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => (body += chunk));
        response.on('error', fail);
        response.on('end', () =>
          resolve({
            status: response.statusCode!,
            headers: response.headers,
            body,
          }),
        );
      },
    )
      .on('error', fail)
      .end();
  });
}
