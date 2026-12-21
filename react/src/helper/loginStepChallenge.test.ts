/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  challengeAfterLoginError,
  releasesStepOnUserIdChange,
} from './loginStepChallenge';
import { describe, expect, it } from 'vitest';

describe('challengeAfterLoginError', () => {
  it.each([
    'password-expired',
    'require-totp-registration',
    'require-totp-authentication',
    'active-login-session-exists',
  ])('takes the challenge of a %s step', (type) => {
    expect(challengeAfterLoginError(type, { challenge: 'new' }, 'old')).toBe(
      'new',
    );
  });

  it('keeps the challenge after a wrong code', () => {
    expect(challengeAfterLoginError('invalid-totp', {}, 'held')).toBe('held');
  });

  it.each(['auth-failed', 'login-rejected', 'login-blocked', 'bad-gateway'])(
    'keeps the challenge after %s',
    (type) => {
      expect(challengeAfterLoginError(type, {}, 'held')).toBe('held');
    },
  );
});

describe('releasesStepOnUserIdChange', () => {
  it('releases the second factor step of a password login', () => {
    expect(releasesStepOnUserIdChange('password', true)).toBe(true);
  });

  it('keeps the step after a redirect login', () => {
    expect(releasesStepOnUserIdChange('redirect', true)).toBe(false);
  });

  it('has nothing to release without a second factor step', () => {
    expect(releasesStepOnUserIdChange('password', false)).toBe(false);
    expect(releasesStepOnUserIdChange(null, true)).toBe(false);
  });
});
