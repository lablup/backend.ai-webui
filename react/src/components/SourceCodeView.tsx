/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import React from 'react';

interface SourceCodeViewProps {
  children: string;
  language: string;
  style?: React.CSSProperties;
  /** Wraps long lines in place of a horizontal scroll. */
  isWrapped?: boolean;
  hasLineNumbers?: boolean;
  /** The block scrolls past this height. */
  maxHeight?: number;
}

// Astryx's tokenizer covers every language this view is given; anything else
// renders as plain text. shiki stays with the chat markdown renderer only.
const SUPPORTED_LANGUAGES = new Set([
  'bash',
  'javascript',
  'json',
  'plaintext',
  'python',
  'shell',
  'typescript',
  'yaml',
]);

const SourceCodeView: React.FC<SourceCodeViewProps> = ({
  children,
  language,
  style,
  isWrapped,
  hasLineNumbers,
  maxHeight,
}) => {
  const lang = language.toLowerCase();
  return (
    <CodeBlock
      code={children ?? ''}
      language={SUPPORTED_LANGUAGES.has(lang) ? lang : 'plaintext'}
      width="100%"
      isWrapped={isWrapped}
      hasLineNumbers={hasLineNumbers}
      maxHeight={maxHeight}
      style={{ flex: 1, minWidth: 0, ...style }}
    />
  );
};

export default SourceCodeView;
