/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { Variables } from 'relay-runtime';

/**
 * The client-only directives `graphql-transformer` strips. Relay prints them
 * as `@name`, so a document without a match goes to the manager unchanged
 * (graphqlClientDirectives.test.ts checks every compiled operation).
 */
export const CLIENT_DIRECTIVE_PATTERN =
  /@(since|sinceMultiple|deprecatedSince|deprecatedSinceMultiple|skipOnClient)\b/;

/** Loads the `graphql` parser/printer only for a document that needs it. */
export const transformQueryWithClientDirectives = async (
  query: string,
  variables: Variables,
  isNotCompatibleWith: (version: string | Array<string>) => boolean,
): Promise<string> => {
  if (!CLIENT_DIRECTIVE_PATTERN.test(query)) return query;
  const { manipulateGraphQLQueryWithClientDirectives } =
    await import('./graphql-transformer');
  return manipulateGraphQLQueryWithClientDirectives(
    query,
    variables,
    isNotCompatibleWith,
  );
};
