/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

// The server's rules of a Gateway name (`internal/domain/ingressgateway/kubernetes.go`).
const DNS_LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
const MAX_GATEWAY_NAME_LENGTH = 253;

export const isValidGatewayName = (name: string) =>
  name.length <= MAX_GATEWAY_NAME_LENGTH &&
  name.split('.').every((label) => DNS_LABEL.test(label));
