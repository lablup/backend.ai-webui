/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
export interface ChatParameters {
  maxOutputTokens: number;
  temperature: number;
  topP: number;
  topK: number;
  frequencyPenalty: number;
  presencePenalty: number;
}
