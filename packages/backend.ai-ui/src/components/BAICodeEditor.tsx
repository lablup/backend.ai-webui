/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import useControllableValue from '../hooks/useControllableValue';
import { CodeEditor, type CodeEditorProps } from '@lablup/ui-common/lab';
import React from 'react';

/**
 * The adapter over ui-common's `CodeEditor`, which owns the editing (ADR 0050):
 * it maps BUI's names and defaults onto it and lets `value` be uncontrolled.
 */
export interface BAICodeEditorProps extends Omit<
  CodeEditorProps,
  | 'value'
  | 'onChange'
  | 'isReadOnly'
  | 'hasLineNumbers'
  | 'isWrapped'
  | 'maxHeight'
> {
  value?: string;
  onChange?: (value: string) => void;
  editable?: boolean;
  showLineNumbers?: boolean;
  /** Wraps long lines. Line numbers are hidden: the gutter has one row per line. */
  lineWrapping?: boolean;
  height?: number | string;
}

const BAICodeEditor: React.FC<BAICodeEditorProps> = (props) => {
  'use memo';
  const {
    value: _value,
    onChange: _onChange,
    language = 'sh',
    editable = false,
    showLineNumbers = true,
    lineWrapping = false,
    height = 200,
    className,
    style,
    ...codeEditorProps
  } = props;
  const [text, setText] = useControllableValue<string>(props, {
    defaultValue: '',
  });

  return (
    <CodeEditor
      {...codeEditorProps}
      className={['bai-code-editor', className].filter(Boolean).join(' ')}
      style={{ height, ...style }}
      value={text ?? ''}
      onChange={setText}
      language={language}
      isReadOnly={!editable}
      hasLineNumbers={showLineNumbers}
      isWrapped={lineWrapping}
    />
  );
};

export default BAICodeEditor;
