/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSyncExternalStore } from 'react';

// API keys for custom (non-Backend.AI) endpoints, keyed by chat panel id and read
// back only for the address they were entered for. Memory only, never Web Storage.
let keys: Record<string, { apiKey: string; address: string }> = {};

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCustomEndpointApiKey(
  chatId: string,
  address: string,
): string | undefined {
  return keys[chatId]?.address === address ? keys[chatId]?.apiKey : undefined;
}

function replaceEntry(
  chatId: string,
  entry?: { apiKey: string; address: string },
) {
  const next = { ...keys };
  if (entry) {
    next[chatId] = entry;
  } else {
    delete next[chatId];
  }
  keys = next;
  listeners.forEach((listener) => listener());
}

/** A missing key or address leaves the panel with no key. */
export function setCustomEndpointApiKey(
  chatId: string,
  apiKey: string | undefined,
  address: string,
) {
  replaceEntry(chatId, apiKey && address ? { apiKey, address } : undefined);
}

export function clearCustomEndpointApiKey(chatId: string) {
  replaceEntry(chatId);
}

export function copyCustomEndpointApiKey(fromChatId: string, toChatId: string) {
  const entry = keys[fromChatId];
  if (entry) {
    replaceEntry(toChatId, entry);
  }
}

export function useCustomEndpointApiKey(chatId: string, address: string) {
  return useSyncExternalStore(
    subscribe,
    () => getCustomEndpointApiKey(chatId, address),
    () => undefined,
  );
}
