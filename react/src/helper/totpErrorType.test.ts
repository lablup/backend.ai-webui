/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  getTotpActivationErrorMessageKey,
  isTotpRegistrationTokenError,
} from './totpErrorType';
import { Client, ClientConfig } from 'backend.ai-client';

const stubFetchWithStatus = (status: number) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            type: 'https://api.backend.ai/probs/auth_continue_failed',
            title: 'failure',
            error_code: 'auth_continue_failed',
          }),
          {
            status,
            headers: { 'Content-Type': 'application/problem+json' },
          },
        ),
    ),
  );
};

/** Drive the real client's `login/continue` against the stubbed fetch and capture the rejection. */
const continueRejection = async (status: number): Promise<unknown> => {
  stubFetchWithStatus(status);
  const client = new Client(
    new ClientConfig('user', 'password', 'http://mock-manager', 'SESSION'),
    'test-agent',
  );
  try {
    await client.continueLogin({ challenge: 'c', code: '123456' });
  } catch (err) {
    return err;
  }
  throw new Error('expected continueLogin to reject');
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getTotpActivationErrorMessageKey', () => {
  it.each([400, 404, 409])(
    'maps a %i answer to the reissue message',
    (statusCode) => {
      expect(getTotpActivationErrorMessageKey({ statusCode })).toBe(
        'totp.RegistrationTokenExpired',
      );
    },
  );

  it('maps a code that does not verify to the invalid-code message', () => {
    expect(getTotpActivationErrorMessageKey({ statusCode: 401 })).toBe(
      'totp.InvalidTotpCode',
    );
  });

  it('falls back to the invalid-code message for an error with no status', () => {
    expect(getTotpActivationErrorMessageKey(new Error('network'))).toBe(
      'totp.InvalidTotpCode',
    );
    expect(getTotpActivationErrorMessageKey(undefined)).toBe(
      'totp.InvalidTotpCode',
    );
  });
});

describe('isTotpRegistrationTokenError', () => {
  it('is true only when the challenge is at fault', () => {
    expect(isTotpRegistrationTokenError({ statusCode: 400 })).toBe(true);
    expect(isTotpRegistrationTokenError({ statusCode: 401 })).toBe(false);
    expect(isTotpRegistrationTokenError(new Error('network'))).toBe(false);
  });
});

describe('classification of real client rejections', () => {
  it('classifies a 401 of login/continue as a wrong code', async () => {
    const err = await continueRejection(401);

    expect(err).toMatchObject({
      isLoginError: true,
      data: { type: 'invalid-totp' },
    });
    expect(getTotpActivationErrorMessageKey(err)).toBe('totp.InvalidTotpCode');
    expect(isTotpRegistrationTokenError(err)).toBe(false);
  });

  it('classifies a 400 of login/continue as a dead challenge', async () => {
    const err = await continueRejection(400);

    expect(isTotpRegistrationTokenError(err)).toBe(true);
  });
});
