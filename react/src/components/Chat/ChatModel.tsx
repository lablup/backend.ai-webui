/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AIAgent } from '../../hooks/useAIAgent';
import { APICallError } from 'ai';
import type { UIMessage } from 'ai';
import * as _ from 'lodash-es';

export interface ChatProviderData {
  basePath?: string;
  // A custom OpenAI-compatible endpoint. Set together with an empty
  // `deploymentId`; its API key is kept out of this (persisted) record — see
  // `customEndpointKeyStore.ts`.
  baseURL?: string;
  deploymentId?: string;
  agentId?: string;
  modelId?: string;
  apiKey?: string;
}

export interface ChatParameters {
  maxOutputTokens: number;
  temperature: number;
  topP: number;
  topK: number;
  frequencyPenalty: number;
  presencePenalty: number;
}

export type ChatMessage = UIMessage;

export interface ChatData {
  id: string;
  sync: boolean;
  usingParameters: boolean;
  parameters: ChatParameters;
  provider: ChatProviderData;
  agent?: AIAgent;
  messages: ChatMessage[];
}

export interface ChatModel {
  id: string;
  name?: string;
  group?: string;
  created?: string;
  description?: string;
}

export function getAIErrorMessage(error: unknown): string {
  try {
    if (APICallError.isInstance(error)) {
      if (!error.responseBody) {
        return error.message;
      }

      const errorBody = JSON.parse(error.responseBody || '{}');
      // OpenAI-style servers (vLLM, llama.cpp) wrap it: `{ error: { message } }`.
      const message = errorBody.message ?? errorBody.error?.message;
      return typeof message === 'string' && message ? message : error.message;
    } else if (error instanceof Error) {
      return error.message;
    } else if (typeof error === 'string') {
      return error;
    } else if (error && typeof error === 'object') {
      // A stream error part can carry the server's raw `{ message }` or `{ error: { message } }`.
      const body = error as {
        message?: unknown;
        error?: { message?: unknown };
      };
      const message = body.message ?? body.error?.message;
      if (typeof message === 'string' && message) return message;
      return 'Unknown error:' + JSON.stringify(error);
    }
    return 'Unknown error:' + error;
  } catch {
    return 'Unknown error:' + error;
  }
}

export const DEFAULT_CHAT_PARAMETERS = {
  maxOutputTokens: 4096,
  temperature: 0.7,
  topP: 1,
  topK: 1,
  frequencyPenalty: 1,
  presencePenalty: 1,
};

/** Where an OpenAI-compatible API starts on a deployment or an agent's URL. */
export const DEFAULT_BASE_PATH = 'v1';

export function isCustomEndpointProvider(provider: ChatProviderData) {
  return !!provider.baseURL;
}

export function normalizeCustomEndpointURL(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return undefined;
    }
    return url.toString().replace(/\/+$/, '');
  } catch {
    return undefined;
  }
}

export function getCustomEndpointHost(baseURL?: string) {
  if (!baseURL) return undefined;
  try {
    return new URL(baseURL).host;
  } catch {
    return baseURL;
  }
}

export function getLatestUserMessage(messages: Array<ChatMessage>) {
  const userMessages = messages.filter((message) => message.role === 'user');
  return userMessages.at(-1);
}

/**
 * Drops the attachment placeholders that ChatHistory's `persist()` leaves
 * behind (a `file` part whose inlined payload was stripped to `url: ''` to fit
 * the localStorage quota). They stay in the stored history so the message
 * list can render "attachment not stored", but must never reach a model: an
 * empty `url` becomes an empty image payload the provider rejects.
 */
export function withoutStorageDroppedAttachments(
  messages: Array<ChatMessage>,
): Array<ChatMessage> {
  return messages.map((message) => {
    const [dropped, parts] = _.partition(
      message.parts,
      (part) => part.type === 'file' && part.url === '',
    );
    if (dropped.length === 0) return message;
    return {
      ...message,
      // A provider can reject a message without content, and many reject two
      // turns of the same role in a row, so the message is not left out.
      parts: parts.length
        ? parts
        : [{ type: 'text', text: '[Attachment no longer available]' }],
    };
  });
}
