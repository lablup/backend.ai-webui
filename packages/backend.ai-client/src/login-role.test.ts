import { Client, ClientConfig } from './index';
import { describe, expect, it, vi } from 'vitest';

describe('login', () => {
  it('reports a role that may not use the WebUI', async () => {
    const client = new Client(
      new ClientConfig(
        'monitor@example.com',
        'password',
        'https://example.com',
        'SESSION',
      ),
      'login-role-test',
    );
    vi.spyOn(client, '_wrapWithPromise')
      .mockResolvedValueOnce({ authenticated: true, data: { role: 'monitor' } })
      .mockRejectedValueOnce(new Error('logout failed'));

    await expect(client.login()).rejects.toMatchObject({
      isLoginError: true,
      data: { type: 'monitor-role-login-forbidden' },
    });
  });
});
