/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { codeTokenizerFor, detectCodeLanguage } from './codeLanguage';

describe('detectCodeLanguage', () => {
  it('maps an extension to a built-in language name', () => {
    expect(detectCodeLanguage('model-definition.yml')).toEqual({
      language: 'yaml',
      mimeType: 'application/x-yaml',
    });
    expect(detectCodeLanguage('a/b/config.JSON').language).toBe('json');
    expect(detectCodeLanguage('train.py').language).toBe('python');
  });

  it('finds a language value by extension or file name', () => {
    expect(detectCodeLanguage('service-definition.toml').language).toBe('toml');
    expect(detectCodeLanguage('Dockerfile').language).toBe('dockerfile');
  });

  it('falls back to plain text', () => {
    expect(detectCodeLanguage('notes.unknown')).toEqual({
      language: 'plaintext',
      mimeType: 'text/plain',
    });
    expect(detectCodeLanguage('.bashrc').language).toBe('plaintext');
  });
});

describe('codeTokenizerFor', () => {
  it('returns one tokenizer per language value and none for a built-in name', () => {
    expect(codeTokenizerFor('toml')).toBe(codeTokenizerFor('toml'));
    expect(codeTokenizerFor('toml')?.('a = 1', 'toml').length).toBe(1);
    expect(codeTokenizerFor('json')).toBeUndefined();
  });
});
