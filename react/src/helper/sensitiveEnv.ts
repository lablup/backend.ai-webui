/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

const SENSITIVE_ENV_NAME_PATTERNS = [
  /AUTH/i,
  /ACCESS/i,
  /SECRET/i,
  /_KEY/i,
  /PASSWORD/i,
  /PASSWD/i,
  /PWD/i,
  /TOKEN/i,
  /PRIVATE/i,
  /CREDENTIAL/i,
  /JWT/i,
  /KEYPAIR/i,
  /CERTIFICATE/i,
  /SSH/i,
  /ENCRYPT/i,
  /SIGNATURE/i,
  /SALT/i,
  /PIN/i,
  /PASSPHRASE/i,
  /OAUTH/i,
];

/** Whether an environment variable's name suggests its value is a credential. */
export const isSensitiveEnv = (name: string): boolean =>
  SENSITIVE_ENV_NAME_PATTERNS.some((pattern) => pattern.test(name));
