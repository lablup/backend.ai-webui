/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isLoginInputKeyDown, isLoginSubmitKeyDown } from './loginFormKeyDown';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const setup = () => {
  const onSubmit = vi.fn();
  const onInputKey = vi.fn();
  render(
    <div
      onKeyDown={(e) => {
        if (isLoginInputKeyDown(e)) onInputKey();
        if (isLoginSubmitKeyDown(e)) onSubmit();
      }}
    >
      <input aria-label="user" />
      <input aria-label="password" type="password" />
      <button type="button">SAML</button>
      <a href="#">Advanced</a>
    </div>,
  );
  return { onSubmit, onInputKey };
};

describe('isLoginSubmitKeyDown', () => {
  it('submits on Enter in a text or password input', () => {
    const { onSubmit } = setup();
    fireEvent.keyDown(screen.getByLabelText('user'), { key: 'Enter' });
    fireEvent.keyDown(screen.getByLabelText('password'), { key: 'Enter' });
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it('ignores Enter on a button or a link', () => {
    const { onSubmit } = setup();
    fireEvent.keyDown(screen.getByRole('button', { name: 'SAML' }), {
      key: 'Enter',
    });
    fireEvent.keyDown(screen.getByRole('link', { name: 'Advanced' }), {
      key: 'Enter',
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('ignores the Enter that commits an IME composition', () => {
    const { onSubmit } = setup();
    const input = screen.getByLabelText('user');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('ignores a held Enter and other keys', () => {
    const { onSubmit } = setup();
    const input = screen.getByLabelText('user');
    fireEvent.keyDown(input, { key: 'Enter', repeat: true });
    fireEvent.keyDown(input, { key: 'a' });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('isLoginInputKeyDown', () => {
  it('is true only for keys pressed in an input', () => {
    const { onInputKey } = setup();
    fireEvent.keyDown(screen.getByLabelText('user'), { key: 'a' });
    fireEvent.keyDown(screen.getByRole('button', { name: 'SAML' }), {
      key: 'a',
    });
    expect(onInputKey).toHaveBeenCalledTimes(1);
  });
});
