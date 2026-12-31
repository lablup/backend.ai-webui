/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressGatewayGroupSelectQuery } from '../__generated__/IngressGatewayGroupSelectQuery.graphql';

export type IngressGatewayGroupOption = NonNullable<
  IngressGatewayGroupSelectQuery['response']['project']
>['usableIngressGatewayGroups']['items'][number];

/** An HTTPS app may always use it, in the pool or not (`CheckHTTPSPort`). */
export const HTTPS_DEFAULT_PORT = 443;

/** The server's rule of a name (`ingressfrontend/rules.go`). */
export const SUBDOMAIN_PATTERN = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

/** The HTTPS address of a name under the domain of an ingress gateway group. */
export const addressUrl = (
  subdomain: string,
  wildcardDomain: string,
  port?: number | null,
) =>
  `https://${subdomain}.${wildcardDomain}${
    port && port !== HTTPS_DEFAULT_PORT ? `:${port}` : ''
  }`;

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
