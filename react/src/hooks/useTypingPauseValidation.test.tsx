/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIFormItem, Form, type FormInstance } from '../form-engine';
import { useTypingPauseValidation } from './useTypingPauseValidation';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const announce = vi.hoisted(() => vi.fn());
vi.mock('@lablup/ui-common/hooks', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAnnounce: () => announce,
}));

interface Values {
  text: string;
}

const validate = vi.fn(async (text: string) => {
  if (text.includes('slower'))
    await new Promise((resolve) => setTimeout(resolve, 1000));
  else if (text.includes('slow'))
    await new Promise((resolve) => setTimeout(resolve, 100));
  if (text.includes('bad')) return Promise.reject(`issue in ${text}`);
});
const onSubmitted = vi.fn();
let form: FormInstance<Values> | null = null;

const TextForm = ({ warningOnly = false }: { warningOnly?: boolean }) => {
  const formRef = useRef<FormInstance<Values>>(null);
  const { afterTypingPause, validateNow, setValue } = useTypingPauseValidation(
    formRef,
    'text',
  );
  return (
    <Form
      ref={(instance) => {
        formRef.current = instance;
        form = instance;
      }}
      initialValues={{ text: '' }}
    >
      <BAIFormItem
        name="text"
        rules={[{ warningOnly, validator: afterTypingPause(validate) }]}
      >
        <input aria-label="text" />
      </BAIFormItem>
      <button
        type="button"
        onClick={() => validateNow().then(onSubmitted, () => undefined)}
      >
        submit
      </button>
      <button type="button" onClick={() => setValue('bad import')}>
        import
      </button>
    </Form>
  );
};

const type = (text: string) =>
  fireEvent.change(screen.getByLabelText('text'), { target: { value: text } });
const wait = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

describe('useTypingPauseValidation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    validate.mockClear();
    onSubmitted.mockClear();
    announce.mockClear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows an issue only once typing has paused', async () => {
    render(<TextForm />);
    type('bad');
    await wait(399);
    expect(validate).not.toHaveBeenCalled();
    expect(screen.queryByText('issue in bad')).not.toBeInTheDocument();
    await wait(1);
    expect(screen.getByText('issue in bad')).toBeInTheDocument();
  });

  it('clears the issue on the next change and validates only the last text', async () => {
    render(<TextForm />);
    type('bad');
    await wait(400);
    expect(screen.getByText('issue in bad')).toBeInTheDocument();

    type('bad 2');
    expect(screen.queryByText('issue in bad')).not.toBeInTheDocument();
    await wait(200);
    type('bad 3');
    await wait(400);
    expect(screen.getByText('issue in bad 3')).toBeInTheDocument();
    expect(validate.mock.calls.map(([text]) => text)).toEqual(['bad', 'bad 3']);
  });

  it('validates a submit without waiting', async () => {
    render(<TextForm />);
    type('bad');
    fireEvent.click(screen.getByText('submit'));
    await wait(0);
    expect(screen.getByText('issue in bad')).toBeInTheDocument();
    expect(onSubmitted).not.toHaveBeenCalled();

    type('good');
    fireEvent.click(screen.getByText('submit'));
    await wait(0);
    expect(onSubmitted).toHaveBeenCalledWith({ text: 'good' });
  });

  it('rejects a submit whose text code replaced during the check', async () => {
    render(<TextForm />);
    type('slow');
    fireEvent.click(screen.getByText('submit'));
    await wait(50);
    act(() => form?.setFieldsValue({ text: 'not checked' }));
    await wait(100);
    expect(validate).toHaveBeenCalledWith('slow');
    expect(validate).not.toHaveBeenCalledWith('not checked');
    expect(onSubmitted).not.toHaveBeenCalled();
  });

  it('waits for the typing pause on text typed during a submit check', async () => {
    render(<TextForm />);
    type('slow');
    fireEvent.click(screen.getByText('submit'));
    await wait(50);
    type('bad typed');
    await wait(100);
    expect(validate).not.toHaveBeenCalledWith('bad typed');
    expect(onSubmitted).not.toHaveBeenCalled();
    await wait(299);
    expect(validate).not.toHaveBeenCalledWith('bad typed');
    await wait(1);
    expect(screen.getByText('issue in bad typed')).toBeInTheDocument();
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('does not announce again after a typed run outlasted by a turned-down submit', async () => {
    render(<TextForm warningOnly />);
    type('slower bad');
    fireEvent.click(screen.getByText('submit'));
    await wait(50);
    type('bad typed');
    await wait(400);
    expect(announce).toHaveBeenCalledTimes(1);
    await wait(600);
    type('bad again');
    await wait(400);
    expect(screen.getByText('issue in bad again')).toBeInTheDocument();
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('does not announce again after a newer submit outlasted by a turned-down one', async () => {
    render(<TextForm />);
    type('slower bad');
    fireEvent.click(screen.getByText('submit'));
    await wait(50);
    type('slow bad');
    await wait(0);
    fireEvent.click(screen.getByText('submit'));
    await wait(150);
    expect(announce).toHaveBeenCalledTimes(1);
    await wait(900);
    type('bad again');
    await wait(400);
    expect(screen.getByText('issue in bad again')).toBeInTheDocument();
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('waits for the typing pause on text typed back to the submitted text', async () => {
    render(<TextForm />);
    type('slow bad');
    await wait(500);
    validate.mockClear();
    fireEvent.click(screen.getByText('submit'));
    await wait(10);
    type('slow bad x');
    await wait(10);
    type('slow bad');
    await wait(390);
    expect(validate).toHaveBeenCalledTimes(1);
    await wait(10);
    expect(validate).toHaveBeenCalledTimes(2);
  });

  it('shows nothing for a text that code replaced during the wait', async () => {
    render(<TextForm />);
    type('bad');
    await wait(100);
    act(() => form?.setFieldsValue({ text: 'good' }));
    await wait(400);
    expect(validate).not.toHaveBeenCalled();
    expect(screen.queryByText('issue in bad')).not.toBeInTheDocument();
  });

  it('announces issues when they appear and on a rejected submit, not on every pause', async () => {
    render(<TextForm />);
    type('bad');
    await wait(400);
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith('general.ValidationIssues');

    type('bad 2');
    await wait(400);
    expect(announce).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('submit'));
    await wait(0);
    expect(announce).toHaveBeenCalledTimes(2);

    type('good');
    await wait(400);
    type('bad again');
    await wait(400);
    expect(announce).toHaveBeenCalledTimes(3);
  });

  it('does not announce for a text that changed while it was validated', async () => {
    render(<TextForm />);
    type('slow bad');
    await wait(450);
    type('slow bad 2');
    await wait(100);
    expect(announce).not.toHaveBeenCalled();
    await wait(500);
    expect(screen.getByText('issue in slow bad 2')).toBeInTheDocument();
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('announces the issues of a text set in code again', async () => {
    render(<TextForm />);
    type('bad');
    await wait(400);
    expect(announce).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('import'));
    type('bad import edited');
    await wait(400);
    expect(announce).toHaveBeenCalledTimes(2);
  });

  it('leaves a warning-only submit to its confirmation', async () => {
    render(<TextForm warningOnly />);
    type('bad');
    fireEvent.click(screen.getByText('submit'));
    await wait(0);
    expect(announce).not.toHaveBeenCalled();
  });
});
