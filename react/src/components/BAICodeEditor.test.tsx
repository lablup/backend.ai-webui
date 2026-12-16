/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIFormItem, Form, type FormInstance } from '../form-engine';
import BAICodeEditor from './BAICodeEditor';
import { act, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';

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

  it('keeps the item issues on a locked, read-only textbox', async () => {
    const { rerender } = render(<EditorForm />);
    const textbox = screen.getByRole('textbox', { name: 'Code' });
    await act(async () => {
      await form?.validateFields().catch(() => undefined);
    });

    rerender(<EditorForm isLocked />);
    expect(textbox).toHaveAttribute('contenteditable', 'false');
    expect(textbox).toHaveAttribute('aria-readonly', 'true');
    expect(textbox).toHaveAttribute('aria-invalid', 'true');
    expect(textbox).toHaveAccessibleDescription(/issue/);

    rerender(<EditorForm />);
    expect(textbox).toHaveAttribute('contenteditable', 'plaintext-only');
    expect(textbox).toHaveAccessibleDescription(/issue/);
  });
});
