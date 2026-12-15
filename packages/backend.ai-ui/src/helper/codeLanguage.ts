/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { CodeLanguage } from '@lablup/ui-common/CodeBlock';
import { dockerfile } from '@lablup/ui-common/CodeBlock/languages/dockerfile';
import { graphql } from '@lablup/ui-common/CodeBlock/languages/graphql';
import { java } from '@lablup/ui-common/CodeBlock/languages/java';
import { lua } from '@lablup/ui-common/CodeBlock/languages/lua';
import { powershell } from '@lablup/ui-common/CodeBlock/languages/powershell';
import { ruby } from '@lablup/ui-common/CodeBlock/languages/ruby';
import { toml } from '@lablup/ui-common/CodeBlock/languages/toml';

// Languages Astryx ships as values instead of built-in names, found by file
// name or extension. ui-common's `CodeEditor` highlights them by name.
const LANGUAGE_VALUES: ReadonlyArray<CodeLanguage> = [
  toml,
  graphql,
  dockerfile,
  java,
  lua,
  ruby,
  powershell,
];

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
