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

// Edits closer together than this are one undo step.
const HISTORY_COALESCE_MS = 400;
const HISTORY_LIMIT = 500;

const AUTO_CLOSE_PAIRS: Record<string, string> = {
  '(': ')',
  '[': ']',
  '{': '}',
  '"': '"',
  "'": "'",
  '`': '`',
};
const CLOSING_CHARACTERS = new Set(Object.values(AUTO_CLOSE_PAIRS));
const QUOTE_CHARACTERS = new Set(['"', "'", '`']);

// A quote after a word character is an apostrophe or a closing quote: the
// browser inserts it and CodeEditor must not add a second one.
const isQuoteAfterWord = (key: string, text: string, caret: number) =>
  QUOTE_CHARACTERS.has(key) && /\w/.test(text[caret - 1] ?? '');

const textboxOf = (root: HTMLElement | null) =>
  root?.querySelector<HTMLElement>('[role="textbox"]') ?? null;

const selectionOffsetsIn = (textbox: HTMLElement): [number, number] | null => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  if (!textbox.contains(range.startContainer)) return null;
  const before = range.cloneRange();
  before.selectNodeContents(textbox);
  before.setEnd(range.startContainer, range.startOffset);
  const start = before.toString().length;
  return [start, start + range.toString().length];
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

// The end of the part of `to` that differs from `from`: where the caret
// belongs after an undo or redo that turns `from` into `to`.
const changeEndIn = (from: string, to: string): number => {
  const limit = Math.min(from.length, to.length);
  let prefix = 0;
  while (prefix < limit && from[prefix] === to[prefix]) prefix += 1;
  let suffix = 0;
  while (
    suffix < limit - prefix &&
    from[from.length - 1 - suffix] === to[to.length - 1 - suffix]
  )
    suffix += 1;
  return to.length - suffix;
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

  // CodeEditor's Tab and bracket auto-close write to the DOM directly, which
  // the browser's own undo stack does not record: a native undo after them
  // leaves the text half-reverted. So this component keeps the history.
  const rootRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<{
    entries: string[];
    index: number;
    lastEditAt: number;
  }>({ entries: [currentText], index: 0, lastEditAt: 0 });
  const pendingCaretRef = useRef<number | null>(null);
  const isEscapeArmedRef = useRef(false);

  // A value this component did not produce (a loaded file, a form reset)
  // starts a new history.
  useEffect(() => {
    const history = historyRef.current;
    if (history.entries[history.index] !== currentText) {
      historyRef.current = { entries: [currentText], index: 0, lastEditAt: 0 };
    }
  }, [currentText]);

  // Runs after CodeEditor's own layout effect has written the new text.
  useLayoutEffect(() => {
    const textbox = textboxOf(rootRef.current);
    if (pendingCaretRef.current !== null && textbox) {
      placeCaretIn(textbox, pendingCaretRef.current);
    }
    pendingCaretRef.current = null;
  }, [currentText]);

  const handleChange = (next: string) => {
    const history = historyRef.current;
    const now = Date.now();
    const isSameBurst =
      history.index > 0 && now - history.lastEditAt < HISTORY_COALESCE_MS;
    history.entries = [
      ...history.entries.slice(
        0,
        isSameBurst ? history.index : history.index + 1,
      ),
      next,
    ].slice(-HISTORY_LIMIT);
    history.index = history.entries.length - 1;
    history.lastEditAt = now;
    setText(next);
  };

  const travel = (step: -1 | 1) => {
    const history = historyRef.current;
    const target = history.entries[history.index + step];
    if (target === undefined) return;
    pendingCaretRef.current = changeEndIn(
      history.entries[history.index],
      target,
    );
    history.index += step;
    history.lastEditAt = 0;
    setText(target);
  };

  // Enter, a typed closing character and IME keys are handled here, before
  // CodeEditor's own key handler, which gets each of them wrong (#11859).
  const handleKeyDownCapture = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!editable) return;
    const wasEscapeArmed = isEscapeArmedRef.current;
    if (event.key !== 'Escape') isEscapeArmedRef.current = false;
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      event.stopPropagation();
      return;
    }
    const textbox = textboxOf(rootRef.current);
    // CodeEditor ends its "Escape, then Tab" mode on the next key it sees, so
    // a key stopped here is followed by one it does see.
    const stopForCodeEditor = () => {
      event.stopPropagation();
      if (wasEscapeArmed) {
        textbox?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Unidentified', bubbles: true }),
        );
      }
    };
    // AltGr arrives as Ctrl+Alt on Windows and types brackets on many layouts.
    if ((event.metaKey || event.ctrlKey) && !event.altKey) {
      const key = event.key.toLowerCase();
      const isUndo = key === 'z' && !event.shiftKey;
      const isRedo = (key === 'z' && event.shiftKey) || key === 'y';
      if (!isUndo && !isRedo) return;
      event.preventDefault();
      stopForCodeEditor();
      travel(isUndo ? -1 : 1);
      return;
    }
    const offsets = textbox && selectionOffsetsIn(textbox);
    if (!textbox || !offsets) return;
    const [start, end] = offsets;

    if (event.key === 'Enter' && !event.altKey) {
      event.preventDefault();
      stopForCodeEditor();
      // The browser shows a caret after the final newline at the end of the
      // line before it, so Enter there breaks that line.
      const isAfterFinalNewline =
        start === end &&
        start === currentText.length &&
        currentText.endsWith('\n');
      const before = currentText.slice(0, isAfterFinalNewline ? -1 : start);
      const after = isAfterFinalNewline ? '\n' : currentText.slice(end);
      const indent =
        before.slice(before.lastIndexOf('\n') + 1).match(/^\s*/)?.[0] ?? '';
      // A newline that ends the text gets no line of its own in the browser,
      // so the text keeps one more after it.
      pendingCaretRef.current = before.length + 1 + indent.length;
      handleChange(`${before}\n${indent}${after === '' ? '\n' : after}`);
      return;
    }
    if (start !== end || currentText[start] === undefined) {
      if (start === end && isQuoteAfterWord(event.key, currentText, start))
        stopForCodeEditor();
      return;
    }
    const isQuote = QUOTE_CHARACTERS.has(event.key);
    const previous = currentText[start - 1] ?? '';
    if (CLOSING_CHARACTERS.has(event.key) && currentText[start] === event.key) {
      // A quote in front of the same quote is typed over only inside a pair;
      // at the start of a word it opens a new one, without auto-closing.
      if (!isQuote || /\S/.test(previous)) {
        event.preventDefault();
        stopForCodeEditor();
        placeCaretIn(textbox, start + 1);
      } else {
        stopForCodeEditor();
      }
      return;
    }
    if (isQuoteAfterWord(event.key, currentText, start)) stopForCodeEditor();
  };

  // CodeEditor's hint is "Escape, then Tab" to leave the editor. The first
  // Escape stays in the editor so the modal around it does not close on it.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!editable || event.key !== 'Escape' || isEscapeArmedRef.current) return;
    isEscapeArmedRef.current = true;
    event.preventDefault();
    event.stopPropagation();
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
      // Deleting everything leaves the newline the Enter handler keeps last.
      onChange={(next) => handleChange(next === '\n' ? '' : next)}
      onKeyDownCapture={handleKeyDownCapture}
      onKeyDown={handleKeyDown}
      language={language}
      tokenizer={codeTokenizerFor(language)}
      isReadOnly={!editable}
      hasLineNumbers={showLineNumbers && !lineWrapping}
    />
  );
};

export default BAICodeEditor;
