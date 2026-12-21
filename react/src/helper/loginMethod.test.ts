/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  LOGIN_METHOD_STORAGE_KEY,
  credentialLabels,
  credentialMethods,
  loginMethodPickerKind,
  pickCredentialMethod,
  readRememberedLoginMethod,
  rememberLoginMethod,
} from './loginMethod';
import type { LoginOption } from 'backend.ai-client';
import { beforeEach, describe, expect, it } from 'vitest';

const method = (
  slug: string,
  labels: Partial<LoginOption> = {},
): LoginOption => ({
  slug,
  name: slug,
  form: 'credential',
  username_label: null,
  password_label: null,
  ...labels,
});
const sso: LoginOption = { ...method('entra'), form: 'redirect' };

describe('loginMethodPickerKind', () => {
  it.each([
    [0, 'none'],
    [1, 'none'],
    [2, 'tabs'],
    [3, 'tabs'],
    [4, 'select'],
    [6, 'select'],
  ])('%i methods give %s', (count, kind) => {
    expect(loginMethodPickerKind(count)).toBe(kind);
  });
});

describe('credentialMethods', () => {
  it('leaves out the redirect methods', () => {
    expect(
      credentialMethods([method('a'), sso, method('b')]).map((m) => m.slug),
    ).toEqual(['a', 'b']);
  });
});

describe('pickCredentialMethod', () => {
  const methods = [method('password'), method('ldap'), method('pam')];

  it('takes the first method when nothing was chosen or remembered', () => {
    expect(pickCredentialMethod(methods, null, null)?.slug).toBe('password');
  });

  it('prefers the remembered method', () => {
    expect(pickCredentialMethod(methods, null, 'ldap')?.slug).toBe('ldap');
  });

  it('prefers the chosen method to the remembered one', () => {
    expect(pickCredentialMethod(methods, 'pam', 'ldap')?.slug).toBe('pam');
  });

  it('takes the first method when the remembered one is not in the list', () => {
    expect(pickCredentialMethod(methods, null, 'gone')?.slug).toBe('password');
  });

  it('gives nothing for no method', () => {
    expect(pickCredentialMethod([], null, 'ldap')).toBeUndefined();
  });
});

describe('credentialLabels', () => {
  const defaults = { username: 'Email or Username', password: 'Password' };

  it('uses the labels of the method', () => {
    expect(
      credentialLabels(
        method('ldap', {
          username_label: 'LDAP ID',
          password_label: 'LDAP Password',
        }),
        defaults,
      ),
    ).toEqual({ username: 'LDAP ID', password: 'LDAP Password' });
  });

  it('uses the default for a label that is null', () => {
    expect(credentialLabels(method('password'), defaults)).toEqual(defaults);
  });
});

describe('remembered method', () => {
  beforeEach(() => localStorage.clear());

  it('reads back what was stored', () => {
    expect(readRememberedLoginMethod()).toBeNull();
    rememberLoginMethod('ldap');
    expect(localStorage.getItem(LOGIN_METHOD_STORAGE_KEY)).toBe('ldap');
    expect(readRememberedLoginMethod()).toBe('ldap');
  });
});
