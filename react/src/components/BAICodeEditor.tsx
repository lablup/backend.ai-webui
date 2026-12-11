/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { codeTokenizerFor } from '../helper/codeLanguage';
import useControllableState_deprecated from '../hooks/useControllableState';
import './BAICodeEditor.css';
import { CodeEditor, type CodeEditorProps } from '@lablup/ui-common/lab';
import React from 'react';

export interface BAICodeEditorProps extends Omit<
  CodeEditorProps,
  | 'value'
  | 'onChange'
  | 'isReadOnly'
  | 'hasLineNumbers'
  | 'tokenizer'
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

const BAICodeEditor: React.FC<BAICodeEditorProps> = ({
  value,
  onChange,
  language = 'sh',
  editable = false,
  showLineNumbers = true,
  lineWrapping = false,
  height = 200,
  className,
  style,
  ...codeEditorProps
}) => {
  'use memo';

  const [text, setText] = useControllableState_deprecated<string>({
    defaultValue: '',
    value,
    onChange,
  });

  return (
    <CodeEditor
      {...codeEditorProps}
      className={[
        'bai-code-editor',
        lineWrapping && 'bai-code-editor--wrap',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ height, ...style }}
      value={text ?? ''}
      onChange={setText}
      language={language}
      tokenizer={codeTokenizerFor(language)}
      isReadOnly={!editable}
      hasLineNumbers={showLineNumbers && !lineWrapping}
    />
  );
};

export default BAICodeEditor;
