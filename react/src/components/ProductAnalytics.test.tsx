/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ProductAnalytics from './ProductAnalytics';
import { render } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

type RecordedRequest = {
  name: string;
  duration: number;
  notRestoredReasons?: { url: string };
};
type InitConfig = {
  session_recording: {
    maskCapturedNetworkRequestFn: (request: RecordedRequest) => RecordedRequest;
  };
};

const { init } = vi.hoisted(() => ({
  init: vi.fn<(apiKey: string, config: InitConfig) => void>(),
}));
vi.mock('posthog-js', () => ({
  default: { init, register: vi.fn(), unregister: vi.fn(), reset: vi.fn() },
}));

const MASK = '********';

describe('ProductAnalytics session recording', () => {
  let recording: InitConfig['session_recording'];

  beforeAll(() => {
    render(
      <ProductAnalytics apiKey="key" apiHost="https://posthog.example.com" />,
    );
    recording = init.mock.calls[0][1].session_recording;
  });

  const mask = (name: string) =>
    recording.maskCapturedNetworkRequestFn({ name, duration: 12 });

  it.each([
    [
      'https://proxy.example.com/v2/proxy/segment/session-id/add?app=jupyter',
      `https://proxy.example.com/v2/proxy/${MASK}/session-id/add`,
    ],
    [
      'http://127.0.0.1:5050/proxy/segment/session-id',
      `http://127.0.0.1:5050/proxy/${MASK}/session-id`,
    ],
    [
      'https://example.com/proxy/proxy/segment/session-id/delete',
      `https://example.com/proxy/${MASK}/${MASK}/session-id/delete`,
    ],
    ['/v2/proxy/segment#top', `/v2/proxy/${MASK}`],
  ])('masks the segment after /proxy/ in %s', (name, expected) => {
    expect(mask(name)).toEqual({ name: expected, duration: 12 });
  });

  it.each([
    [
      'https://proxy.example.com/v2/proxy/auth?app=jupyter',
      'https://proxy.example.com/v2/proxy/auth',
    ],
    [
      'https://example.com/func/folders?a=1#b',
      'https://example.com/func/folders',
    ],
    ['https://example.com/proxy/', 'https://example.com/proxy/'],
    [
      'https://example.com/my-proxy/status',
      'https://example.com/my-proxy/status',
    ],
  ])('keeps the rest of the path of %s', (name, expected) => {
    expect(mask(name).name).toBe(expected);
  });

  it('keeps the page address only in name', () => {
    const url = 'https://example.com/session?a=1';
    const entry = recording.maskCapturedNetworkRequestFn({
      name: url,
      duration: 12,
      notRestoredReasons: { url },
    });

    expect(JSON.parse(JSON.stringify(entry))).toEqual({
      name: 'https://example.com/session',
      duration: 12,
    });
  });
});
