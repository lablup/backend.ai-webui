import { Client, ClientConfig } from './index';
import { describe, expect, it, vi } from 'vitest';

const makeClient = (result: unknown) => {
  const client = new Client(
    new ClientConfig('AKTEST', 'SKTEST', 'https://example.com'),
    'query-errors-test',
  );
  vi.spyOn(client, '_wrapWithPromise').mockResolvedValue(result);
  return client;
};

describe('Client.query GraphQL errors', () => {
  it('throws a root field error with no data, reading extensions.code', async () => {
    const error = await makeClient({
      errors: [
        {
          message: 'domain 1 does not exist',
          path: ['domain'],
          extensions: { code: 'domain_read_not-found' },
        },
      ],
      data: { domain: null },
    })
      .query('{domain(id: "1"){id}}', {})
      .catch((e) => e);

    expect(error).toMatchObject({
      isError: true,
      msg: 'domain 1 does not exist',
      message: 'domain 1 does not exist',
      error_code: 'domain_read_not-found',
    });
  });

  it('returns data when some root fields resolved despite errors', async () => {
    const data = { a: null, b: { id: 1 } };
    await expect(
      makeClient({ errors: [{ message: 'boom' }], data }).query('{a b}', {}),
    ).resolves.toEqual(data);
  });

  it('returns data unchanged when there are no errors', async () => {
    const data = { myUser: { id: 'u' } };
    await expect(
      makeClient({ data }).query('{myUser{id}}', {}),
    ).resolves.toEqual(data);
  });
});
