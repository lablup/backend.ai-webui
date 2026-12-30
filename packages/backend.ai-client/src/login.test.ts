import { Client, ClientConfig } from './index';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const makeClient = () =>
  new Client(
    new ClientConfig(
      'user@example.com',
      'secret',
      'https://example.com',
      'SESSION',
    ),
    'login-test',
  );

type Answer = { status?: number; body: unknown };

const json = ({ status = 200, body }: Answer) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type':
        status < 400 ? 'application/json' : 'application/problem+json',
    },
  });

const step = (status: string, extra: Record<string, unknown> = {}) => ({
  status,
  challenge: status === 'authenticated' ? null : 'challenge-1',
  expires_at: null,
  ...extra,
});

const OPTIONS = {
  items: [
    {
      slug: 'sso',
      name: 'Company SSO',
      form: 'redirect',
      username_label: null,
      password_label: null,
    },
    {
      slug: 'password',
      name: 'Password',
      form: 'credential',
      username_label: null,
      password_label: null,
    },
  ],
};

/** Answers the requests in order and records what was sent. */
const answer = (...answers: Answer[]) => {
  vi.stubGlobal('document', { dispatchEvent: vi.fn() });
  const fetchMock = vi.fn();
  answers.forEach((a) => fetchMock.mockResolvedValueOnce(json(a)));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

const sent = (fetchMock: ReturnType<typeof vi.fn>) =>
  fetchMock.mock.calls.map(([url, init]) => ({
    url: String(url),
    body: init?.body ? JSON.parse(String(init.body)) : null,
    credentials: init?.credentials,
  }));

beforeEach(() => {
  vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: vi.fn(),
    removeItem: vi.fn(),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('login', () => {
  it('logs in with the first credential method and sends the session cookie', async () => {
    const fetchMock = answer(
      { body: OPTIONS },
      { body: step('authenticated') },
    );

    await expect(makeClient().login()).resolves.toBe(true);

    expect(sent(fetchMock)).toEqual([
      {
        url: 'https://example.com/api/v2/auth/login-options',
        body: null,
        credentials: 'include',
      },
      {
        url: 'https://example.com/api/v2/auth/login',
        body: {
          slug: 'password',
          username: 'user@example.com',
          password: 'secret',
        },
        credentials: 'include',
      },
    ]);
  });

  it('sends the one-time code of the second factor step', async () => {
    const fetchMock = answer(
      { body: OPTIONS },
      { body: step('second_factor_required') },
      { body: step('authenticated') },
    );

    await expect(makeClient().login('123456')).resolves.toBe(true);

    expect(sent(fetchMock)[2]).toMatchObject({
      url: 'https://example.com/api/v2/auth/login/continue',
      body: { challenge: 'challenge-1', code: '123456' },
    });
  });

  it('asks for the one-time code when none is given', async () => {
    answer({ body: OPTIONS }, { body: step('second_factor_required') });

    await expect(makeClient().login()).rejects.toMatchObject({
      isLoginError: true,
      data: { type: 'require-totp-authentication', challenge: 'challenge-1' },
    });
  });

  it('hands the key of a TOTP enrollment to the screen', async () => {
    answer(
      { body: OPTIONS },
      {
        body: step('second_factor_setup_required', {
          totp: { secret: 'JBSWY3DP', uri: 'otpauth://totp/x?secret=JBSWY3DP' },
        }),
      },
    );

    await expect(makeClient().login()).rejects.toMatchObject({
      data: {
        type: 'require-totp-registration',
        challenge: 'challenge-1',
        totp_key: 'JBSWY3DP',
        totp_uri: 'otpauth://totp/x?secret=JBSWY3DP',
      },
    });
  });

  it('reports a password that must change', async () => {
    answer({ body: OPTIONS }, { body: step('password_change_required') });

    await expect(makeClient().login()).rejects.toMatchObject({
      data: { type: 'password-expired', challenge: 'challenge-1' },
    });
  });

  it('lists the sessions of the session limit step', async () => {
    const sessions = [
      {
        id: 'a',
        client_type: null,
        client_ip: null,
        created_at: '2026-01-01T00:00:00Z',
        last_accessed_at: null,
      },
    ];
    answer({ body: OPTIONS }, { body: step('session_limit', { sessions }) });

    await expect(makeClient().login()).rejects.toMatchObject({
      data: { type: 'active-login-session-exists', sessions },
    });
  });

  it('reports a step the screen has no form for', async () => {
    answer({ body: OPTIONS }, { body: step('link_required') });

    await expect(makeClient().login()).rejects.toMatchObject({
      data: { type: 'unsupported-login-step', status: 'link_required' },
    });
  });

  it.each([
    [401, 'auth-failed'],
    [403, 'login-rejected'],
    [409, 'login-session-limit'],
    [429, 'login-blocked'],
    [502, 'bad-gateway'],
  ])('classifies a %i answer as %s', async (status, type) => {
    answer(
      { body: OPTIONS },
      {
        status,
        body: { type: 'about:blank', title: 'refused', msg: 'refused text' },
      },
    );

    await expect(makeClient().login()).rejects.toMatchObject({
      isLoginError: true,
      message: 'refused text',
      data: { type, details: 'refused text' },
    });
  });

  it('refuses a server with no credential method', async () => {
    answer({ body: { items: [OPTIONS.items[0]] } });

    await expect(makeClient().login()).rejects.toMatchObject({
      isLoginError: true,
      data: { type: 'auth-failed' },
    });
  });
});

describe('login with the slug of the screen', () => {
  it('does not read the login options again', async () => {
    const fetchMock = answer({ body: step('authenticated') });

    await expect(makeClient().login(undefined, 'ldap')).resolves.toBe(true);

    expect(sent(fetchMock)).toHaveLength(1);
    expect(sent(fetchMock)[0].body).toMatchObject({ slug: 'ldap' });
  });
});

describe('continueLogin', () => {
  it('reports a 401 of a step that takes no code as a refusal, not a wrong code', async () => {
    answer({
      status: 401,
      body: { type: 'about:blank', title: 'Unauthorized', msg: 'expired' },
    });

    await expect(
      makeClient().continueLogin({ challenge: 'c', new_password: 'x' }),
    ).rejects.toMatchObject({ data: { type: 'auth-failed' } });
  });

  it('sends the new password with the challenge', async () => {
    const fetchMock = answer({ body: step('authenticated') });

    await expect(
      makeClient().continueLogin({
        challenge: 'challenge-1',
        new_password: 'n3w!password',
      }),
    ).resolves.toBe(true);

    expect(sent(fetchMock)[0]).toMatchObject({
      url: 'https://example.com/api/v2/auth/login/continue',
      body: { challenge: 'challenge-1', new_password: 'n3w!password' },
    });
  });

  it('reports a code that does not verify', async () => {
    answer({
      status: 401,
      body: { type: 'about:blank', title: 'Unauthorized', msg: 'not valid' },
    });

    await expect(
      makeClient().continueLogin({ challenge: 'c', code: '000000' }),
    ).rejects.toMatchObject({ data: { type: 'invalid-totp' } });
  });

  it('keeps the refusal of a dead challenge as the answer of the server', async () => {
    answer({
      status: 400,
      body: { type: 'about:blank', title: 'Bad Request', msg: 'expired' },
    });

    await expect(
      makeClient().continueLogin({ challenge: 'c', code: '000000' }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('asks for a further step after the new password', async () => {
    answer({ body: step('second_factor_required') });

    await expect(
      makeClient().continueLogin({ challenge: 'c', new_password: 'x' }),
    ).rejects.toMatchObject({
      data: { type: 'require-totp-authentication' },
    });
  });
});

describe('resumeLogin', () => {
  it('reads the step the callback left', async () => {
    const fetchMock = answer({ body: step('second_factor_required') });

    await expect(makeClient().resumeLogin()).rejects.toMatchObject({
      data: { type: 'require-totp-authentication', challenge: 'challenge-1' },
    });
    expect(sent(fetchMock)[0].url).toBe(
      'https://example.com/api/v2/auth/login/state',
    );
  });
});

describe('startRedirectLogin', () => {
  it('posts the return address to the slug of the method', async () => {
    const fetchMock = answer({
      body: { redirect_url: 'https://idp.example.com/auth', post_form: null },
    });

    await expect(
      makeClient().startRedirectLogin('company sso', 'https://example.com/'),
    ).resolves.toEqual({
      redirect_url: 'https://idp.example.com/auth',
      post_form: null,
    });
    expect(sent(fetchMock)[0]).toMatchObject({
      url: 'https://example.com/api/v2/auth/redirect/company%20sso/start',
      body: { redirect_to: 'https://example.com/' },
    });
  });
});

describe('startRedirectLogin failures', () => {
  it('classifies a 502 as a login method that cannot be reached', async () => {
    answer({
      status: 502,
      body: { type: 'about:blank', title: 'bad gateway', msg: 'idp down' },
    });

    await expect(makeClient().startRedirectLogin('sso')).rejects.toMatchObject({
      isLoginError: true,
      data: { type: 'bad-gateway', details: 'idp down' },
    });
  });

  it('throws a 404 as it is', async () => {
    answer({
      status: 404,
      body: { type: 'about:blank', title: 'not found', msg: 'no such method' },
    });

    await expect(makeClient().startRedirectLogin('sso')).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});

describe('logout', () => {
  it('ends the session and returns the address of the IdP', async () => {
    const fetchMock = answer({
      body: { logout_url: 'https://idp.example.com/logout' },
    });

    await expect(makeClient().logout()).resolves.toBe(
      'https://idp.example.com/logout',
    );
    expect(sent(fetchMock)[0]).toMatchObject({
      url: 'https://example.com/api/v2/auth/logout',
      credentials: 'include',
    });
  });
});

describe('TOTP enrollment', () => {
  it('enrolls, activates and disables through /auth/totp', async () => {
    const fetchMock = answer(
      { body: { secret: 'S', uri: 'otpauth://x' } },
      { body: { activated: true } },
      { body: { activated: false } },
    );
    const client = makeClient();

    await client.enroll_totp('password');
    await client.activate_totp('123456');
    await client.disable_totp('654321');

    expect(sent(fetchMock).map(({ url, body }) => [url, body])).toEqual([
      ['https://example.com/api/v2/auth/totp/enroll', { password: 'password' }],
      ['https://example.com/api/v2/auth/totp/activate', { code: '123456' }],
      ['https://example.com/api/v2/auth/totp/disable', { code: '654321' }],
    ]);
  });
});

describe('startRedirectLogin and the request log', () => {
  const RETURN_TO = 'https://example.com/api/v2/auth/app-login?state=s3cr3t';

  it('sends redirect_to and keeps it out of the stored log', async () => {
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem,
      removeItem: vi.fn(),
    });
    const fetchMock = answer({ body: { redirect_url: 'https://idp/' } });

    await makeClient().startRedirectLogin('sso', RETURN_TO);

    expect(sent(fetchMock)[0].body).toEqual({ redirect_to: RETURN_TO });
    const logs = setItem.mock.calls.filter(
      ([key]) => key === 'backendaiwebui.logs',
    );
    expect(logs).toHaveLength(1);
    expect(logs[0][1]).toContain('redirect_to');
    expect(logs[0][1]).not.toContain('s3cr3t');
  });

  it('keeps redirect_to out of the error of a refused start', async () => {
    const fetchMock = answer({ status: 400, body: { title: 'Bad request' } });

    const error = await makeClient()
      .startRedirectLogin('sso', RETURN_TO)
      .catch((err: unknown) => err);

    expect(sent(fetchMock)[0].body).toEqual({ redirect_to: RETURN_TO });
    expect(error).toHaveProperty('requestParameters');
    expect(JSON.stringify(error)).not.toContain('s3cr3t');
  });
});
