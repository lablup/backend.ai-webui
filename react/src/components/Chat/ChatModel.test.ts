/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  type ChatMessage,
  getAIErrorMessage,
  withoutStorageDroppedAttachments,
} from './ChatModel';
import { APICallError } from 'ai';

const callError = (responseBody?: string) =>
  new APICallError({
    message: 'Bad Request',
    url: 'http://example/v1/chat/completions',
    requestBodyValues: {},
    statusCode: 400,
    responseBody,
  });

describe('getAIErrorMessage', () => {
  it('reads a top-level message', () => {
    expect(getAIErrorMessage(callError('{"message":"quota exceeded"}'))).toBe(
      'quota exceeded',
    );
  });

  it('reads the message an OpenAI-style server nests under error', () => {
    expect(
      getAIErrorMessage(
        callError(
          '{"error":{"code":400,"message":"request (4516 tokens) exceeds the available context size (4096 tokens), try increasing it","type":"exceed_context_size_error"}}',
        ),
      ),
    ).toBe(
      'request (4516 tokens) exceeds the available context size (4096 tokens), try increasing it',
    );
  });

  it('falls back to the call error message when the body has none', () => {
    expect(getAIErrorMessage(callError('{"detail":"x"}'))).toBe('Bad Request');
    expect(getAIErrorMessage(callError())).toBe('Bad Request');
  });

  it('reads a plain error object from a stream error part', () => {
    expect(getAIErrorMessage({ message: 'slot unavailable' })).toBe(
      'slot unavailable',
    );
    expect(
      getAIErrorMessage({ error: { message: 'context size exceeded' } }),
    ).toBe('context size exceeded');
    expect(getAIErrorMessage({ code: 500 })).toBe('Unknown error:{"code":500}');
  });
});

describe('withoutStorageDroppedAttachments', () => {
  it('drops only the file parts whose payload was stripped for storage', () => {
    const messages: ChatMessage[] = [
      {
        id: 'm1',
        role: 'user',
        parts: [
          { type: 'text', text: 'look at these' },
          { type: 'file', mediaType: 'image/png', filename: 'a.png', url: '' },
          {
            type: 'file',
            mediaType: 'image/png',
            filename: 'b.png',
            url: 'data:image/png;base64,AAAA',
          },
        ],
      },
    ];

    const [result] = withoutStorageDroppedAttachments(messages);

    expect(result.parts).toEqual([
      { type: 'text', text: 'look at these' },
      {
        type: 'file',
        mediaType: 'image/png',
        filename: 'b.png',
        url: 'data:image/png;base64,AAAA',
      },
    ]);
    // The stored copy keeps its placeholder for rendering.
    expect(messages[0].parts).toHaveLength(3);
  });

  it('keeps an attachment-only message with a text in place of the attachment', () => {
    const [result] = withoutStorageDroppedAttachments([
      {
        id: 'm1',
        role: 'user',
        parts: [
          { type: 'file', mediaType: 'image/png', filename: 'a.png', url: '' },
        ],
      },
    ]);

    expect(result.parts).toEqual([
      { type: 'text', text: '[Attachment no longer available]' },
    ]);
  });

  it('returns messages without placeholders unchanged', () => {
    const message: ChatMessage = {
      id: 'm2',
      role: 'assistant',
      parts: [{ type: 'text', text: 'hi' }],
    };
    expect(withoutStorageDroppedAttachments([message])[0]).toBe(message);
  });
});
