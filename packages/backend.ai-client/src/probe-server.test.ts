import { Client, ClientConfig } from './index';
import { describe, expect, it, vi } from 'vitest';

const makeClient = () =>
  new Client(
    new ClientConfig('AKTEST', 'SKTEST', 'https://example.com', 'SESSION'),
    'probe-server-test',
  );

const httpError = (statusCode: number, error_code = '') => ({
  isError: true,
  statusCode,
  error_code,
});

describe('probeServer', () => {
  it('reads the public app config, the path open before login', async () => {
    const client = makeClient();
    const wrap = vi
      .spyOn(client, '_wrapWithPromise')
      .mockResolvedValue({ items: [] });

    await expect(client.probeServer()).resolves.toBeUndefined();
    expect(wrap).toHaveBeenCalledTimes(1);
    const [rqst] = wrap.mock.calls[0];
    expect(rqst.method).toBe('POST');
    expect(rqst.uri).toBe('https://example.com/api/v2/app-configs/public/get');
    expect(JSON.parse(rqst.body as string)).toEqual({
      names: ['publicConfigByDomain'],
    });
  });

  it('counts a problem+json 4xx as an answer', async () => {
    const client = makeClient();
    vi.spyOn(client, '_wrapWithPromise').mockRejectedValue(
      httpError(400, 'request_validate_bad-request'),
    );

    await expect(client.probeServer()).resolves.toBeUndefined();
  });

  it.each([
    ['a 5xx', httpError(502, 'server_handle_internal')],
    ['a 4xx without an error code', httpError(404)],
    ['a timeout', httpError(408)],
  ])('throws on %s', async (_label, error) => {
    const client = makeClient();
    vi.spyOn(client, '_wrapWithPromise').mockRejectedValue(error);

    await expect(client.probeServer()).rejects.toBe(error);
  });
});
