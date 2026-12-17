/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { GraphQLFormattedError } from 'graphql';
import * as _ from 'lodash-es';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUUID = (value: string) => UUID_PATTERN.test(value);

/** The step of the fair share screen names a UUID that is not valid or not found. */
export class InvalidFairShareUrlError extends Error {
  constructor() {
    super('The address of the fair share step is not valid.');
    this.name = 'InvalidFairShareUrlError';
  }
}

const NOT_FOUND_CODE_SUFFIX = '_not-found';
const BAD_VARIABLE_CODE = 'request_parse_bad-request';

/**
 * Whether the error comes from an address that names no resource: the page
 * threw `InvalidFairShareUrlError`, or the server answered `*_not-found` or
 * refused a variable that is not a UUID.
 */
export const isInvalidFairShareUrlError = (error: unknown): boolean => {
  if (error instanceof InvalidFairShareUrlError) return true;
  const graphQLErrors: ReadonlyArray<GraphQLFormattedError> = [
    ..._.get(error, 'source.errors', []),
    ..._.get(error, 'errors', []),
  ];
  return _.some(graphQLErrors, (graphQLError) => {
    const code = graphQLError.extensions?.code;
    return (
      _.isString(code) &&
      (code === BAD_VARIABLE_CODE || _.endsWith(code, NOT_FOUND_CODE_SUFFIX))
    );
  });
};

type CaughtField =
  | { readonly ok: true; readonly value?: unknown }
  | { readonly ok: false; readonly errors: unknown }
  | null
  | undefined;

/**
 * Checks the `@catch(to: RESULT)` field of the resource a step names. A
 * `*_not-found` error or a null value means the address names no resource;
 * any other error is thrown as it is.
 */
export const assertFairShareUrlTarget = (param: string, field: CaughtField) => {
  if (!param || !field) return;
  if (field.ok) {
    if (_.isNil(field.value)) throw new InvalidFairShareUrlError();
    return;
  }
  const errors = _.castArray(field.errors ?? []);
  const isNotFound = _.some(errors, (error) => {
    const code = _.get(error, 'extensions.code');
    return _.isString(code) && _.endsWith(code, NOT_FOUND_CODE_SUFFIX);
  });
  if (isNotFound) throw new InvalidFairShareUrlError();
  const rawMessage = _.get(errors[0], 'extensions.rawErrorMessage');
  const message = _.get(errors[0], 'message');
  throw new Error(
    _.find([rawMessage, message], _.isString) ??
      'The fair share step failed to load.',
  );
};
