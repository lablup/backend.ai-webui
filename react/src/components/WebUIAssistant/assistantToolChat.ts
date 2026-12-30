/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  waitForTool,
  waitForToolsToSettle,
  type PageToolRegistry,
} from '../../helper/pageToolRegistry';
import { PREPARE_SESSION_INPUT_SCHEMA } from '../../helper/webmcpPrepareSessionSchema';
import { getAIErrorMessage, type ChatMessage } from '../Chat/ChatModel';
import { manualSectionURL, type ManualSection } from './manualSection';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  extractReasoningMiddleware,
  generateId,
  jsonSchema,
  streamText,
  tool,
  wrapLanguageModel,
  type ModelMessage,
  type ToolSet,
} from 'ai';
import type { WebMCPToolDescriptor } from 'backend.ai-ui';
import * as _ from 'lodash-es';

/**
 * The page tools the assistant offers the model. A small model's context
 * cannot hold every list tool's description, so the page list tools
 * (`bai_list_visible_<noun>`) are left out; `bai_list_images` is offered
 * because `bai_prepare_session` needs an exact image name.
 */
export const ASSISTANT_PAGE_TOOLS = [
  'bai_whoami',
  'bai_get_current_page',
  'bai_navigate',
  'bai_get_current_dashboard',
  'bai_prepare_dashboard',
  'bai_prepare_session',
  'bai_list_images',
] as const;

export const SEARCH_MANUAL_TOOL = 'search_manual';
const PREPARE_SESSION_TOOL = 'bai_prepare_session';
const SESSION_LAUNCHER_PATH = '/session/start';

/** Model calls per answer: a navigation, a read and a few changes. */
export const MAX_TOOL_STEPS = 8;

const MAX_MANUAL_RESULTS = 3;
const MAX_MANUAL_CHARS = 1500;

/** The pages the search picked could not be fetched: not the same as the manual lacking the topic. */
export const MANUAL_UNREADABLE = {
  error: {
    code: 'manual_unavailable',
    message:
      'The manual pages for this question could not be read right now. Do not say the manual lacks the topic: say the manual could not be read, and answer briefly only if you are sure.',
  },
};

/** The manual search as the model calls it; the excerpts carry their URL to cite. */
export const searchManualResult = (
  sections: ReadonlyArray<ManualSection> | null,
  manualBaseURL: string,
) =>
  sections === null
    ? MANUAL_UNREADABLE
    : {
        results: sections.slice(0, MAX_MANUAL_RESULTS).map((section) => ({
          title: `${section.pageTitle} › ${section.heading}`,
          url: manualSectionURL(manualBaseURL, section),
          text: section.text.slice(0, MAX_MANUAL_CHARS),
        })),
      };

/** The manual search offered as `search_manual`; absent when the docs site's index did not load. */
export interface ManualSearchTool {
  search: (query: string, abortSignal?: AbortSignal) => unknown;
  /** The manual's language; the query must be in it, because the index is. */
  lang: string;
}

/** `ko` -> `Korean`, for the tool description the model reads. */
export const languageNameOf = (lang: string): string => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(lang) ?? lang;
  } catch {
    return lang;
  }
};

/** The registered page tools the assistant offers, in a stable order. */
export const offeredPageTools = (
  registered: ReadonlyArray<WebMCPToolDescriptor>,
): Array<WebMCPToolDescriptor> =>
  _.compact(
    ASSISTANT_PAGE_TOOLS.map((name) =>
      registered.find((descriptor) => descriptor.name === name),
    ),
  );

const unavailable = {
  error: {
    code: 'tool_unavailable',
    message: 'This tool is not available on the current page.',
  },
};

// The user is in this tab and the system prompt says what to do next, so the
// links for another browser and the agent's next-step text only cost context.
const BROWSER_AGENT_KEYS = ['webui_url', 'path', 'nextStep', 'draft'];

/** A page tool's result as the model reads it: without what only a browser agent needs. */
export const modelOutputOf = (output: unknown): unknown =>
  _.isPlainObject(output)
    ? _.omit(output as object, BROWSER_AGENT_KEYS)
    : output;

/**
 * `bai_prepare_session` away from the launcher: opens it, then calls the
 * launcher's own tool. A small model skips the navigation step on its own.
 */
const prepareSessionAnywhere = (registry: PageToolRegistry) =>
  tool({
    description:
      'Open the session launcher and fill its form for the user to review. Does NOT start the session: the user reviews the form and presses Launch. Omitted fields keep the launcher defaults.',
    inputSchema: jsonSchema(PREPARE_SESSION_INPUT_SCHEMA as object),
    execute: async (input) => {
      const navigate = registry.get('bai_navigate');
      if (!navigate) return unavailable;
      const opened = (await navigate.execute({
        path: SESSION_LAUNCHER_PATH,
      })) as { error?: unknown };
      if (opened?.error) return opened;
      // The launcher is a lazy route: its tool registers after the navigation settles.
      const prepare = await waitForTool(registry, PREPARE_SESSION_TOOL);
      return prepare ? prepare.execute(input) : unavailable;
    },
    toModelOutput: (output) => ({
      type: 'json',
      value: modelOutputOf(output) as never,
    }),
  });

const manualSearchTool = ({ search, lang }: ManualSearchTool) => {
  const language = languageNameOf(lang);
  return tool({
    description: `Search the Backend.AI WebUI user manual, which is written in ${language}. Use it for any question about how to do something in the WebUI, and answer from the results. Returns { results: [{ title, url, text }] }.`,
    inputSchema: jsonSchema<{ query: string }>({
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: `What to look up, in ${language}.`,
        },
      },
      required: ['query'],
      additionalProperties: false,
    }),
    execute: async ({ query }, { abortSignal }) => search(query, abortSignal),
  });
};

export const toolSetOf = (
  registry: PageToolRegistry,
  manualSearch?: ManualSearchTool,
): ToolSet => ({
  ...(manualSearch
    ? { [SEARCH_MANUAL_TOOL]: manualSearchTool(manualSearch) }
    : {}),
  ..._.fromPairs(
    offeredPageTools(registry.list()).map((descriptor) => [
      descriptor.name,
      tool({
        description: descriptor.description,
        inputSchema: jsonSchema(descriptor.inputSchema as object),
        // The latest registration: a navigation may have replaced the page's tools.
        execute: async (input) => {
          const current = registry.get(descriptor.name);
          return current ? current.execute(input) : unavailable;
        },
        toModelOutput: (output) => ({
          type: 'json',
          value: modelOutputOf(output) as never,
        }),
      }),
    ]),
  ),
  ...(!registry.get(PREPARE_SESSION_TOOL) && registry.get('bai_navigate')
    ? { [PREPARE_SESSION_TOOL]: prepareSessionAnywhere(registry) }
    : {}),
});

export interface StreamToolChatOptions {
  baseURL: string;
  apiKey?: string;
  fetch?: typeof globalThis.fetch;
  modelId: string;
  system: string;
  messages: Array<ModelMessage>;
  registry: PageToolRegistry;
  manualSearch?: ManualSearchTool;
  /**
   * Tool calls run before the model's first call and put in the history as
   * its own: a small model answers without searching or reading the board first.
   */
  prefetch?: ReadonlyArray<{
    toolName: string;
    input: Record<string, unknown>;
  }>;
  abortSignal?: AbortSignal;
  maxSteps?: number;
  /** Sampling parameters forwarded to every model call as-is. */
  parameters?: object;
  /** Metadata the answer message carries from its first chunk. */
  startMetadata?: object;
}

/**
 * Streams an answer that may call the page's WebMCP tools. Each model call
 * gets the tools registered at that moment, so after `bai_navigate` the next
 * call sees the new page's tools (`bai_prepare_session` on the launcher).
 */
export const streamToolChat = ({
  baseURL,
  apiKey,
  fetch,
  modelId,
  system,
  messages,
  registry,
  manualSearch,
  prefetch = [],
  abortSignal,
  maxSteps = MAX_TOOL_STEPS,
  parameters,
  startMetadata,
}: StreamToolChatOptions): Response => {
  const provider = createOpenAICompatible({
    name: 'backend-ai',
    baseURL,
    apiKey: apiKey || 'dummy',
    fetch,
  });
  const model = wrapLanguageModel({
    model: provider.chatModel(modelId),
    middleware: extractReasoningMiddleware({ tagName: 'think' }),
  });
  return createUIMessageStreamResponse({
    stream: createUIMessageStream<ChatMessage>({
      execute: async ({ writer }) => {
        const history = [...messages];
        writer.write({ type: 'start', messageMetadata: startMetadata });
        const tools = toolSetOf(registry, manualSearch);
        const calledBefore = new Set<string>();
        for (const { toolName, input } of prefetch) {
          const execute = tools[toolName]?.execute;
          if (!execute) continue;
          calledBefore.add(JSON.stringify([toolName, input]));
          const toolCallId = generateId();
          const output = await execute(input, {
            toolCallId,
            messages: history,
            abortSignal,
          });
          writer.write({ type: 'start-step' });
          writer.write({
            type: 'tool-input-available',
            toolCallId,
            toolName,
            input,
          });
          writer.write({ type: 'tool-output-available', toolCallId, output });
          writer.write({ type: 'finish-step' });
          history.push(
            {
              role: 'assistant',
              content: [{ type: 'tool-call', toolCallId, toolName, input }],
            },
            {
              role: 'tool',
              content: [
                {
                  type: 'tool-result',
                  toolCallId,
                  toolName,
                  output: {
                    type: 'json',
                    value: modelOutputOf(output) as never,
                  },
                },
              ],
            },
          );
        }
        // Set when the model stops by itself, rather than on a repeat or the step cap.
        let hasAnswered = false;
        const callModel = (withTools: boolean) => {
          const result = streamText({
            model,
            system,
            messages: history,
            ...(withTools ? { tools: toolSetOf(registry, manualSearch) } : {}),
            abortSignal,
            ...parameters,
          });
          writer.merge(
            result.toUIMessageStream({
              sendStart: false,
              sendFinish: false,
              onError: (error) => getAIErrorMessage(error),
            }),
          );
          return result;
        };
        for (let step = 0; step < maxSteps; step++) {
          const result = callModel(true);
          const [finishReason, response, toolCalls] = await Promise.all([
            result.finishReason,
            result.response,
            result.toolCalls,
          ]);
          history.push(...response.messages);
          if (finishReason !== 'tool-calls' || !toolCalls.length) {
            hasAnswered = true;
            break;
          }
          // A small model repeats a call it already made until the context runs out.
          const keys = toolCalls.map((call) =>
            JSON.stringify([call.toolName, call.input]),
          );
          if (keys.every((key) => calledBefore.has(key))) break;
          keys.forEach((key) => calledBefore.add(key));
          if (toolCalls.some((call) => call.toolName === 'bai_navigate')) {
            await waitForToolsToSettle(registry);
          }
        }
        // Stopped on a repeat or the cap: one more call without tools writes the answer.
        if (!hasAnswered) await callModel(false).finishReason;
        writer.write({ type: 'finish' });
      },
      onError: (error) => getAIErrorMessage(error),
    }),
  });
};

/** Whether the endpoint accepts `tools`; a server without tool calling answers 4xx. */
export const probeToolCalling = async ({
  baseURL,
  apiKey,
  fetch: fetchImpl = fetch,
  modelId,
}: {
  baseURL: string;
  apiKey?: string;
  fetch?: typeof globalThis.fetch;
  modelId: string;
}): Promise<boolean> => {
  const response = await fetchImpl(
    `${baseURL.replace(/\/+$/, '')}/chat/completions`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({
        model: modelId,
        messages: [{ role: 'user', content: 'ping' }],
        tools: [
          {
            type: 'function',
            function: {
              name: 'ping',
              description: 'Answers ping.',
              parameters: { type: 'object', properties: {} },
            },
          },
        ],
        tool_choice: 'auto',
        max_tokens: 1,
      }),
    },
  );
  return response.ok;
};
