/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { HTTPS_DEFAULT_PORT } from './ports';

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
