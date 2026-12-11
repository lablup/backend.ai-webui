/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { tokenize } from '@lablup/ui-common/CodeBlock';
import type { CodeLanguage, TokenLine } from '@lablup/ui-common/CodeBlock';
import { dockerfile } from '@lablup/ui-common/CodeBlock/languages/dockerfile';
import { graphql } from '@lablup/ui-common/CodeBlock/languages/graphql';
import { java } from '@lablup/ui-common/CodeBlock/languages/java';
import { lua } from '@lablup/ui-common/CodeBlock/languages/lua';
import { powershell } from '@lablup/ui-common/CodeBlock/languages/powershell';
import { ruby } from '@lablup/ui-common/CodeBlock/languages/ruby';
import { toml } from '@lablup/ui-common/CodeBlock/languages/toml';

export type CodeTokenizer = (code: string, language: string) => TokenLine[];

// Languages Astryx ships as values instead of built-in names. `CodeEditor`
// takes a name only, so these reach it through its `tokenizer` prop.
const LANGUAGE_VALUES: ReadonlyArray<CodeLanguage> = [
  toml,
  graphql,
  dockerfile,
  java,
  lua,
  ruby,
  powershell,
];

// One function per language value: `CodeEditor` re-highlights when the
// `tokenizer` identity changes.
const TOKENIZERS = new Map<string, CodeTokenizer>(
  LANGUAGE_VALUES.flatMap((language) => {
    const tokenizer: CodeTokenizer = (code) => tokenize(code, language);
    return language.identifiers.map((id) => [id, tokenizer] as const);
  }),
);

/** The tokenizer of a language Astryx has no built-in name for. */
export const codeTokenizerFor = (language: string): CodeTokenizer | undefined =>
  TOKENIZERS.get(language);

// Astryx's built-in names carry no extension table.
const BUILT_IN_BY_EXTENSION: Record<string, string> = {
  json: 'json',
  yaml: 'yaml',
  yml: 'yaml',
  md: 'markdown',
  markdown: 'markdown',
  sh: 'sh',
  bash: 'sh',
  zsh: 'sh',
  py: 'python',
  ts: 'typescript',
  tsx: 'tsx',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'jsx',
  html: 'html',
  htm: 'html',
  xml: 'xml',
  svg: 'svg',
  css: 'css',
  scss: 'scss',
  less: 'less',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  hh: 'cpp',
  sql: 'sql',
  rs: 'rust',
  go: 'go',
  kt: 'kotlin',
  kts: 'kotlin',
  swift: 'swift',
  php: 'php',
};

const MIME_TYPE_BY_LANGUAGE: Record<string, string> = {
  json: 'application/json',
  yaml: 'application/x-yaml',
  html: 'text/html',
  xml: 'text/xml',
  svg: 'image/svg+xml',
  css: 'text/css',
  javascript: 'text/javascript',
};

/** The highlighting language and MIME type a file name implies. */
export const detectCodeLanguage = (
  fileName: string,
): { language: string; mimeType: string } => {
  const baseName = fileName.slice(fileName.lastIndexOf('/') + 1);
  const dot = baseName.lastIndexOf('.');
  const extension = dot > 0 ? baseName.slice(dot + 1).toLowerCase() : null;

  const value = LANGUAGE_VALUES.find(
    (language) =>
      language.fileNames.includes(baseName) ||
      (extension !== null && language.fileExtensions.includes(extension)),
  );
  const language =
    value?.name ??
    (extension !== null ? BUILT_IN_BY_EXTENSION[extension] : undefined) ??
    'plaintext';

  return {
    language,
    mimeType: MIME_TYPE_BY_LANGUAGE[language] ?? 'text/plain',
  };
};
