/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { detectCodeLanguage } from './codeLanguage';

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
