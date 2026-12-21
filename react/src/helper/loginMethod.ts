/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { LoginOption } from 'backend.ai-client';

export const LOGIN_METHOD_STORAGE_KEY = 'backendaiwebui.login.method';

/** From this many credential methods the picker is a select, not tabs. */
const SELECT_FROM = 4;

export type LoginMethodPickerKind = 'none' | 'tabs' | 'select';

export function credentialMethods(
  options: ReadonlyArray<LoginOption> | null | undefined,
): LoginOption[] {
  return (options ?? []).filter((option) => option.form === 'credential');
}

export function loginMethodPickerKind(count: number): LoginMethodPickerKind {
  if (count < 2) return 'none';
  return count >= SELECT_FROM ? 'select' : 'tabs';
}

/**
 * The method the form signs in with: the one the user picked, else the last
 * one that succeeded, else the first. A slug not in the list is skipped.
 */
export function pickCredentialMethod(
  methods: ReadonlyArray<LoginOption>,
  chosen: string | null,
  remembered: string | null,
): LoginOption | undefined {
  return (
    methods.find((method) => method.slug === chosen) ??
    methods.find((method) => method.slug === remembered) ??
    methods[0]
  );
}

export function readRememberedLoginMethod(): string | null {
  try {
    return localStorage.getItem(LOGIN_METHOD_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function rememberLoginMethod(slug: string): void {
  try {
    localStorage.setItem(LOGIN_METHOD_STORAGE_KEY, slug);
  } catch {
    // A blocked storage only loses the preselection.
  }
}

/** The placeholders of the form; a method that sets no label uses the default. */
export function credentialLabels(
  method: LoginOption | undefined,
  defaults: { username: string; password: string },
): { username: string; password: string } {
  return {
    username: method?.username_label ?? defaults.username,
    password: method?.password_label ?? defaults.password,
  };
}
