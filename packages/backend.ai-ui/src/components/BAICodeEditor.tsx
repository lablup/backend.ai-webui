/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import useControllableValue from '../hooks/useControllableValue';
import './BAICodeEditor.css';
import { CodeEditor, type CodeEditorProps } from '@lablup/ui-common/lab';
import { mergeRefs } from '@lablup/ui-common/utils';
import React, { useLayoutEffect, useRef } from 'react';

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
  /** An editable editor whose text cannot change for now, as while a submit is checked. */
  isLocked?: boolean;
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
    isLocked = false,
    showLineNumbers = true,
    lineWrapping = false,
    height = 200,
    className,
    style,
    ref,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    ...codeEditorProps
  } = props;
  const [text, setText] = useControllableValue<string>(props, {
    defaultValue: '',
  });
  const rootRef = useRef<HTMLDivElement>(null);

  // CodeEditor renders the textbox and its own hint id, which it drops when
  // read-only; a Form.Item's aria-describedby and aria-invalid belong there.
  const addedDescriptionIdsRef = useRef<string[]>([]);
  useLayoutEffect(() => {
    const textbox = rootRef.current?.querySelector('[role="textbox"]');
    if (!textbox) return;
    const ownIds = (textbox.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((id) => id && !addedDescriptionIdsRef.current.includes(id));
    const addedIds = describedBy?.split(/\s+/).filter(Boolean) ?? [];
    addedDescriptionIdsRef.current = addedIds;
    const ids = [...ownIds, ...addedIds];
    if (ids.length > 0) {
      textbox.setAttribute('aria-describedby', ids.join(' '));
    } else {
      textbox.removeAttribute('aria-describedby');
    }
    if (ariaInvalid && ariaInvalid !== 'false') {
      textbox.setAttribute('aria-invalid', String(ariaInvalid));
    } else {
      textbox.removeAttribute('aria-invalid');
    }
  }, [describedBy, ariaInvalid, editable, isLocked]);

  return (
    <CodeEditor
      {...codeEditorProps}
      ref={mergeRefs<HTMLDivElement>(rootRef, ref)}
      className={[
        'bai-code-editor',
        isLocked && 'bai-code-editor--locked',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ height, ...style }}
      aria-busy={isLocked || undefined}
      value={text ?? ''}
      onChange={setText}
      language={language}
      isReadOnly={!editable || isLocked}
      hasLineNumbers={showLineNumbers}
      isWrapped={lineWrapping}
    />
  );
};

export default BAICodeEditor;
