import { createFetchFn, getDataID } from './RelayEnvironment';
import type { BackendAIClient } from './types/backendAIClient';
import type { RequestParameters } from 'relay-runtime';
import { describe, expect, it, vi } from 'vitest';

const UUID = '0193a6a8-5f3e-7c1a-9b2d-4e5f6a7b8c9d';

describe('getDataID', () => {
  it('keys two non-Node types that share a UUID apart', () => {
    const preset = getDataID({ id: UUID }, 'ResourcePresetAvailability');
    const failure = getDataID({ id: UUID }, 'PartialBulkFailure');

    expect(preset).toBe(`ResourcePresetAvailability:${UUID}`);
    expect(failure).toBe(`PartialBulkFailure:${UUID}`);
  });

  it('keeps a Node global id as it is', () => {
    const id = btoa(`Session:${UUID}`);
    expect(getDataID({ id }, 'Session')).toBe(id);
  });

  it('leaves a record without an id to Relay', () => {
    expect(getDataID({}, 'SessionAggregate')).toBeUndefined();
  });
});

describe('createFetchFn', () => {
  const request = {
    name: 'TestQuery',
    text: 'query TestQuery { myUser { id } }',
  } as RequestParameters;

  const makeClient = (wrap: BackendAIClient['_wrapWithPromise']) =>
    ({
      newSignedRequest: vi.fn(
        (method: string, path: string, body: unknown) => ({
          method,
          path,
          body,
        }),
      ),
      _wrapWithPromise: vi.fn(wrap),
    }) as unknown as BackendAIClient;

  it('posts the document to the GraphQL path as written', async () => {
    const client = makeClient(async () => ({ data: { myUser: null } }));
    const fetch = createFetchFn(async () => client);

    await fetch(request, { a: 1 }, {}, null);

    expect(client.newSignedRequest).toHaveBeenCalledWith('POST', '/admin/gql', {
      query: request.text,
      variables: { a: 1 },
    });
  });

  it('keeps extensions.code and the message of a root field error', async () => {
    const client = makeClient(async () => ({
      data: { myUser: null },
      errors: [
        {
          message: 'user 1 does not exist',
          extensions: { code: 'user_read_not-found' },
        },
      ],
    }));
    const fetch = createFetchFn(async () => client);

    const result = (await fetch(request, {}, {}, null)) as unknown as {
      errors: Array<{ extensions: Record<string, unknown> }>;
    };

    expect(result.errors[0].extensions).toEqual({
      code: 'user_read_not-found',
      rawErrorMessage: 'user 1 does not exist',
    });
  });

  it('turns a 401 into an AuthorizationError', async () => {
    const client = makeClient(async () => {
      throw {
        isError: true,
        statusCode: 401,
        error_code: 'auth_authenticate_unauthorized',
      };
    });
    const fetch = createFetchFn(async () => client);

    await expect(fetch(request, {}, {}, null)).rejects.toMatchObject({
      name: 'AuthorizationError',
    });
  });
});
