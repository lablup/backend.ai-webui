/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIFormItem, Form, type FormInstance } from '../form-engine';
import BAICodeEditor from './BAICodeEditor';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

const typeInto = (editor: HTMLElement, text: string) => {
  editor.textContent = text;
  const range = document.createRange();
  range.setStart(editor.firstChild ?? editor, text.length);
  document.getSelection()?.removeAllRanges();
  document.getSelection()?.addRange(range);
  fireEvent.input(editor);
};

describe('BAICodeEditor', () => {
  it('keeps what is typed when no value is given', () => {
    const onChange = vi.fn();
    render(<BAICodeEditor label="Query" editable onChange={onChange} />);
    const editor = screen.getByRole('textbox', { name: 'Query' });
    typeInto(editor, 'ab');
    expect(onChange).toHaveBeenLastCalledWith('ab');
    expect(editor.textContent).toBe('ab');
  });

  it('shows the value it is given and reports edits to the caller', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <BAICodeEditor label="Query" editable value="x" onChange={onChange} />,
    );
    const editor = screen.getByRole('textbox', { name: 'Query' });
    expect(editor.textContent).toBe('x');
    typeInto(editor, 'xy');
    expect(onChange).toHaveBeenLastCalledWith('xy');
    rerender(
      <BAICodeEditor label="Query" editable value="z" onChange={onChange} />,
    );
    expect(editor.textContent).toBe('z');
  });

  it("runs the caller's key handlers next to its own", async () => {
    const onKeyDownCapture = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <BAICodeEditor
        label="Query"
        editable
        onKeyDownCapture={onKeyDownCapture}
        onKeyDown={onKeyDown}
      />,
    );
    await userEvent.click(screen.getByRole('textbox', { name: 'Query' }));
    await userEvent.keyboard('a');
    expect(onKeyDownCapture).toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalled();
  });

  it('leaves a key the caller prevented to the caller', async () => {
    const onChange = vi.fn();
    render(
      <BAICodeEditor
        label="Query"
        editable
        value="run()"
        onChange={onChange}
        onKeyDownCapture={(event) => {
          if (event.key === 'Enter' && event.metaKey) event.preventDefault();
        }}
      />,
    );
    await userEvent.click(screen.getByRole('textbox', { name: 'Query' }));
    await userEvent.keyboard('{Meta>}{Enter}{/Meta}');
    expect(onChange).not.toHaveBeenCalled();
  });
});

let form: FormInstance<{ text: string }> | null = null;

const EditorForm = ({ isLocked = false }: { isLocked?: boolean }) => {
  const formRef = useRef<FormInstance<{ text: string }>>(null);
  return (
    <Form
      ref={(instance) => {
        formRef.current = instance;
        form = instance;
      }}
      name="editor"
      initialValues={{ text: 'bad' }}
    >
      <BAIFormItem noStyle shouldUpdate>
        {({ getFieldError }) => {
          const [error] = getFieldError('text');
          return error ? <p id="editor_text_help">{error}</p> : null;
        }}
      </BAIFormItem>
      <BAIFormItem
        noStyle
        name="text"
        rules={[
          {
            validator: async (_rule, text: string) => {
              if (text.includes('bad')) throw new Error('issue');
            },
          },
        ]}
      >
        <BAICodeEditor
          label="Code"
          language="json"
          editable
          isLocked={isLocked}
        />
      </BAIFormItem>
    </Form>
  );
};

describe('BAICodeEditor in a Form.Item', () => {
  it('describes the textbox with the item issues and marks it invalid', async () => {
    render(<EditorForm />);
    const textbox = screen.getByRole('textbox', { name: 'Code' });
    expect(textbox).not.toHaveAttribute('aria-invalid');

    await act(async () => {
      await form?.validateFields().catch(() => undefined);
    });
    expect(textbox).toHaveAttribute('aria-invalid', 'true');
    expect(textbox).toHaveAccessibleDescription(/issue/);

    await act(async () => {
      form?.setFieldsValue({ text: 'good' });
      await form?.validateFields().catch(() => undefined);
    });
    expect(textbox).not.toHaveAttribute('aria-invalid');
    expect(textbox).not.toHaveAccessibleDescription(/issue/);
  });

  it('shows a locked editor as busy and keeps its issues on the read-only textbox', async () => {
    const { rerender } = render(<EditorForm />);
    const textbox = screen.getByRole('textbox', { name: 'Code' });
    await act(async () => {
      await form?.validateFields().catch(() => undefined);
    });

    rerender(<EditorForm isLocked />);
    const root = textbox.closest('.bai-code-editor');
    expect(root).toHaveClass('bai-code-editor--locked');
    expect(root).toHaveAttribute('aria-busy', 'true');
    expect(textbox).toHaveAttribute('contenteditable', 'false');
    expect(textbox).toHaveAttribute('aria-readonly', 'true');
    expect(textbox).toHaveAttribute('aria-invalid', 'true');
    expect(textbox).toHaveAccessibleDescription(/issue/);

    rerender(<EditorForm />);
    expect(root).not.toHaveClass('bai-code-editor--locked');
    expect(root).not.toHaveAttribute('aria-busy');
    expect(textbox).toHaveAttribute('contenteditable', 'plaintext-only');
    expect(textbox).toHaveAccessibleDescription(/issue/);
  });
});
