/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type React from 'react';

/** True when the key was pressed in one of the login form's text inputs. */
export const isLoginInputKeyDown = (e: React.KeyboardEvent): boolean =>
  e.target instanceof HTMLInputElement;

/**
 * True when a keydown inside the login form should submit it: Enter in a text
 * input. Buttons, links and list rows keep Enter for their own action.
 */
export const isLoginSubmitKeyDown = (e: React.KeyboardEvent): boolean =>
  e.key === 'Enter' &&
  !e.repeat &&
  // Safari reports the Enter that commits an IME composition with
  // `isComposing: false`; only its keyCode 229 marks it.
  !e.nativeEvent.isComposing &&
  e.keyCode !== 229 &&
  isLoginInputKeyDown(e);
