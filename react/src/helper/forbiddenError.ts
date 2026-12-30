/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

export interface ForbiddenCode {
  /** Entity the server refused, e.g. `image` or `resource-group`. */
  target: string;
  action: string;
}

type CodedError = {
  extensions?: { code?: unknown };
  error_code?: unknown;
  // Relay puts the GraphQL errors here when the response carries no data.
  source?: { errors?: ReadonlyArray<CodedError> };
};

/** The manager's `error_code` of a REST or GraphQL failure. */
export const getErrorCode = (error: unknown): string | undefined => {
  const coded = error as CodedError | null | undefined;
  const code =
    coded?.extensions?.code ??
    coded?.error_code ??
    coded?.source?.errors?.[0]?.extensions?.code;
  return typeof code === 'string' ? code : undefined;
};

/** What the server said in an error Relay caught for an `@catch` field. */
export const getCaughtErrorMessage = (error: unknown): string | undefined => {
  // Relay drops `message` from it; RelayEnvironment keeps a copy.
  const caught = error as
    { message?: string; extensions?: { rawErrorMessage?: string } } | undefined;
  return (
    caught?.extensions?.rawErrorMessage ??
    caught?.message ??
    getErrorCode(caught)
  );
};

/** Reads `<target>_<action>_forbidden`; `undefined` for any other code. */
export const parseForbiddenCode = (
  code: string | undefined,
): ForbiddenCode | undefined => {
  const [, target, action] =
    code?.match(/^([a-z0-9-]+)_([a-z0-9-]+)_forbidden$/) ?? [];
  return target && action ? { target, action } : undefined;
};
