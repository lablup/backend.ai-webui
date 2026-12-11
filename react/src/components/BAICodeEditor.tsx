/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { codeTokenizerFor } from '../helper/codeLanguage';
import useControllableState_deprecated from '../hooks/useControllableState';
import './BAICodeEditor.css';
import { CodeEditor, type CodeEditorProps } from '@lablup/ui-common/lab';
import React, {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
} from 'react';

export interface BAICodeEditorProps extends Omit<
  CodeEditorProps,
  | 'value'
  | 'onChange'
  | 'isReadOnly'
  | 'hasLineNumbers'
  | 'tokenizer'
  | 'maxHeight'
  | 'ref'
> {
  value?: string;
  onChange?: (value: string) => void;
  editable?: boolean;
  showLineNumbers?: boolean;
  /** Wraps long lines. Line numbers are hidden: the gutter has one row per line. */
  lineWrapping?: boolean;
  height?: number | string;
}

interface HistoryEntry {
  text: string;
  caret: number;
}

// Edits closer together than this are one undo step.
const HISTORY_COALESCE_MS = 400;
const HISTORY_LIMIT = 500;

const textboxOf = (root: HTMLElement | null) =>
  root?.querySelector<HTMLElement>('[role="textbox"]') ?? null;

const caretOffsetIn = (textbox: HTMLElement): number => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return 0;
  const range = selection.getRangeAt(0);
  if (!textbox.contains(range.endContainer)) return 0;
  const before = range.cloneRange();
  before.selectNodeContents(textbox);
  before.setEnd(range.endContainer, range.endOffset);
  return before.toString().length;
};

const placeCaretIn = (textbox: HTMLElement, offset: number) => {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  const walker = document.createTreeWalker(textbox, NodeFilter.SHOW_TEXT);
  let remaining = offset;
  let node = walker.nextNode();
  while (node) {
    const length = node.textContent?.length ?? 0;
    if (remaining <= length) {
      range.setStart(node, remaining);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
      return;
    }
    remaining -= length;
    node = walker.nextNode();
  }
  range.selectNodeContents(textbox);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
};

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
  const currentText = text ?? '';

  // CodeEditor's Tab, Enter and bracket auto-close write to the DOM directly,
  // which the browser's own undo stack does not record: a native undo after
  // them leaves the text half-reverted. So this component keeps the history.
  const rootRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<{
    entries: HistoryEntry[];
    index: number;
    lastEditAt: number;
  }>({ entries: [{ text: currentText, caret: 0 }], index: 0, lastEditAt: 0 });
  const pendingCaretRef = useRef<number | null>(null);

  // A value this component did not produce (a loaded file, a form reset)
  // starts a new history.
  useEffect(() => {
    const history = historyRef.current;
    if (history.entries[history.index].text !== currentText) {
      historyRef.current = {
        entries: [{ text: currentText, caret: 0 }],
        index: 0,
        lastEditAt: 0,
      };
    }
  }, [currentText]);

  // Runs after CodeEditor's own layout effect has written the restored text.
  useLayoutEffect(() => {
    const textbox = textboxOf(rootRef.current);
    if (pendingCaretRef.current !== null && textbox) {
      placeCaretIn(textbox, pendingCaretRef.current);
    }
    pendingCaretRef.current = null;
  }, [currentText]);

  const handleChange = (next: string) => {
    const history = historyRef.current;
    const textbox = textboxOf(rootRef.current);
    const entry = { text: next, caret: textbox ? caretOffsetIn(textbox) : 0 };
    const now = Date.now();
    const isSameBurst =
      history.index > 0 && now - history.lastEditAt < HISTORY_COALESCE_MS;
    history.entries = [
      ...history.entries.slice(
        0,
        isSameBurst ? history.index : history.index + 1,
      ),
      entry,
    ].slice(-HISTORY_LIMIT);
    history.index = history.entries.length - 1;
    history.lastEditAt = now;
    setText(next);
  };

  const travel = (step: -1 | 1) => {
    const history = historyRef.current;
    const entry = history.entries[history.index + step];
    if (!entry) return;
    history.index += step;
    history.lastEditAt = 0;
    pendingCaretRef.current = entry.caret;
    setText(entry.text);
  };

  const handleKeyDownCapture = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!editable || event.altKey || !(event.metaKey || event.ctrlKey)) return;
    const key = event.key.toLowerCase();
    const isUndo = key === 'z' && !event.shiftKey;
    const isRedo = (key === 'z' && event.shiftKey) || key === 'y';
    if (!isUndo && !isRedo) return;
    event.preventDefault();
    event.stopPropagation();
    travel(isUndo ? -1 : 1);
  };

  // Undo and redo from the browser's Edit menu arrive as `beforeinput` only.
  const onHistoryInput = useEffectEvent((step: -1 | 1) => travel(step));
  useEffect(() => {
    const textbox = textboxOf(rootRef.current);
    if (!textbox || !editable) return;
    const onBeforeInput = (event: InputEvent) => {
      if (
        event.inputType !== 'historyUndo' &&
        event.inputType !== 'historyRedo'
      )
        return;
      event.preventDefault();
      onHistoryInput(event.inputType === 'historyUndo' ? -1 : 1);
    };
    textbox.addEventListener('beforeinput', onBeforeInput);
    return () => textbox.removeEventListener('beforeinput', onBeforeInput);
  }, [editable]);

  return (
    <CodeEditor
      {...codeEditorProps}
      ref={rootRef}
      className={[
        'bai-code-editor',
        lineWrapping && 'bai-code-editor--wrap',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ height, ...style }}
      value={currentText}
      onChange={handleChange}
      onKeyDownCapture={handleKeyDownCapture}
      language={language}
      tokenizer={codeTokenizerFor(language)}
      isReadOnly={!editable}
      hasLineNumbers={showLineNumbers && !lineWrapping}
    />
  );
};

export default BAICodeEditor;
