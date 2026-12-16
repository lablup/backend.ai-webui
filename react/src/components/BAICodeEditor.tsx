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
  /** An editable editor whose text cannot change for now, as while a submit is checked. */
  isLocked?: boolean;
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

/** One undo step: at `at`, `removed` was replaced with `inserted`. */
interface TextChange {
  at: number;
  removed: string;
  inserted: string;
}

// A slice of a long string keeps the whole string alive in V8, so a step
// stores copies: it must not hold on to a document.
const textChange = (
  at: number,
  removed: string,
  inserted: string,
): TextChange => ({
  at,
  removed: structuredClone(removed),
  inserted: structuredClone(inserted),
});

const changeBetween = (from: string, to: string): TextChange => {
  const limit = Math.min(from.length, to.length);
  let prefix = 0;
  while (prefix < limit && from.charCodeAt(prefix) === to.charCodeAt(prefix))
    prefix += 1;
  let suffix = 0;
  while (
    suffix < limit - prefix &&
    from.charCodeAt(from.length - 1 - suffix) ===
      to.charCodeAt(to.length - 1 - suffix)
  )
    suffix += 1;
  return textChange(
    prefix,
    from.slice(prefix, from.length - suffix),
    to.slice(prefix, to.length - suffix),
  );
};

// `second` follows `first`; `between` is the text after `first` only and
// `after` the text after both.
const mergedChange = (
  first: TextChange,
  second: TextChange,
  between: string,
  after: string,
): TextChange => {
  const at = Math.min(first.at, second.at);
  const firstEnd = first.at + first.inserted.length;
  const end = Math.max(firstEnd, second.at + second.removed.length);
  return textChange(
    at,
    between.slice(at, first.at) + first.removed + between.slice(firstEnd, end),
    after.slice(at, end + second.inserted.length - second.removed.length),
  );
};

const BAICodeEditor: React.FC<BAICodeEditorProps> = ({
  value,
  onChange,
  language = 'sh',
  editable = false,
  isLocked = false,
  showLineNumbers = true,
  lineWrapping = false,
  height = 200,
  className,
  style,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  ...codeEditorProps
}) => {
  'use memo';

  const [text, setText] = useControllableState_deprecated<string>({
    defaultValue: '',
    value,
    onChange,
  });
  const currentText = text ?? '';
  // The browser gives a final newline no line of its own, so the text shown
  // ends with one more newline than the value: its last, empty line.
  const hasExtraNewline = editable && currentText.endsWith('\n');
  const shownText = hasExtraNewline ? `${currentText}\n` : currentText;

  // CodeEditor's Tab and bracket auto-close write to the DOM directly, which
  // the browser's own undo stack does not record: a native undo after them
  // leaves the text half-reverted. So this component keeps the history.
  const rootRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<{
    changes: TextChange[];
    applied: number;
    lastEditAt: number;
    text: string;
  }>({ changes: [], applied: 0, lastEditAt: 0, text: currentText });
  const pendingCaretRef = useRef<number | null>(null);
  const isEscapeArmedRef = useRef(false);

  // A value this component did not produce (a loaded file, a form reset)
  // starts a new history.
  useEffect(() => {
    if (historyRef.current.text !== currentText) {
      historyRef.current = {
        changes: [],
        applied: 0,
        lastEditAt: 0,
        text: currentText,
      };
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
    if (next === history.text) return;
    const now = Date.now();
    const done = history.changes.slice(0, history.applied);
    const last = done.at(-1);
    const change = changeBetween(history.text, next);
    const merged =
      last && now - history.lastEditAt < HISTORY_COALESCE_MS
        ? mergedChange(last, change, history.text, next)
        : undefined;
    // A burst that ends where it began leaves no step, and ends there.
    const isUndone = merged !== undefined && merged.removed === merged.inserted;
    const changes = [
      ...(merged ? done.slice(0, -1) : done),
      ...(isUndone ? [] : [merged ?? change]),
    ].slice(-HISTORY_LIMIT);
    historyRef.current = {
      changes,
      applied: changes.length,
      lastEditAt: isUndone ? 0 : now,
      text: next,
    };
    setText(next);
  };

  const travel = (step: -1 | 1) => {
    const history = historyRef.current;
    const change = history.changes[history.applied + (step === -1 ? -1 : 0)];
    if (!change) return;
    const [from, to] =
      step === -1
        ? [change.inserted, change.removed]
        : [change.removed, change.inserted];
    const target =
      history.text.slice(0, change.at) +
      to +
      history.text.slice(change.at + from.length);
    pendingCaretRef.current = change.at + to.length;
    historyRef.current = {
      changes: history.changes,
      applied: history.applied + step,
      lastEditAt: 0,
      text: target,
    };
    setText(target);
  };

  // CodeEditor reports the text shown. A newline that ends it with the caret
  // before it is the extra one: ours, or the one the browser adds itself.
  const handleShownChange = (shown: string) => {
    const textbox = textboxOf(rootRef.current);
    const caret = (textbox && selectionOffsetsIn(textbox)?.[1]) ?? null;
    const keepsExtraNewline =
      shown.endsWith('\n') &&
      (caret === null ? hasExtraNewline : caret < shown.length);
    const next = keepsExtraNewline ? shown.slice(0, -1) : shown;
    const nextCaret = Math.min(caret ?? next.length, next.length);
    if (next === currentText) {
      // Only the extra newline was deleted: no render follows to restore it.
      if (textbox && shown !== shownText) {
        textbox.textContent = shownText;
        placeCaretIn(textbox, nextCaret);
      }
      return;
    }
    // CodeEditor rewrites the text when the extra newline comes or goes.
    if (keepsExtraNewline !== next.endsWith('\n')) {
      pendingCaretRef.current = nextCaret;
    }
    handleChange(next);
  };

  // Enter, a typed closing character and IME keys are handled here, before
  // CodeEditor's own key handler, which gets each of them wrong (#11859).
  const handleKeyDownCapture = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!editable) return;
    const wasEscapeArmed = isEscapeArmedRef.current;
    if (event.key !== 'Escape') isEscapeArmedRef.current = false;
    // Enter and undo below would change the text CodeEditor no longer edits.
    if (isLocked) return;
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
    // A selection can reach past the extra newline shown after the value.
    const start = Math.min(offsets[0], currentText.length);
    const end = Math.min(offsets[1], currentText.length);

    if (event.key === 'Enter' && !event.altKey) {
      event.preventDefault();
      stopForCodeEditor();
      const before = currentText.slice(0, start);
      const indent =
        before.slice(before.lastIndexOf('\n') + 1).match(/^\s*/)?.[0] ?? '';
      pendingCaretRef.current = start + 1 + indent.length;
      handleChange(`${before}\n${indent}${currentText.slice(end)}`);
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

  // CodeEditor renders the textbox and its own hint id, which it drops when
  // read-only; a Form.Item's aria-describedby and aria-invalid belong there.
  const addedDescriptionIdsRef = useRef<string[]>([]);
  useLayoutEffect(() => {
    const textbox = textboxOf(rootRef.current);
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
      ref={rootRef}
      className={[
        'bai-code-editor',
        lineWrapping && 'bai-code-editor--wrap',
        hasExtraNewline && 'bai-code-editor--extra-newline',
        isLocked && 'bai-code-editor--locked',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ height, ...style }}
      aria-busy={isLocked || undefined}
      value={shownText}
      onChange={handleShownChange}
      onKeyDownCapture={handleKeyDownCapture}
      onKeyDown={handleKeyDown}
      language={language}
      tokenizer={codeTokenizerFor(language)}
      isReadOnly={!editable || isLocked}
      hasLineNumbers={showLineNumbers && !lineWrapping}
    />
  );
};

export default BAICodeEditor;
