/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { rawConfigState } from '../hooks/useWebUIConfig';
import { loadConfigFromWebServer } from './loginSessionAuth';
import { createStore } from 'jotai';
import { parse } from 'smol-toml';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const holder = vi.hoisted(() => ({ store: null as unknown }));

vi.mock('../components/DefaultProviders', () => ({
  get jotaiStore() {
    return holder.store;
  },
}));
vi.mock('../RelayEnvironment', async () => {
  const { createMockEnvironment } = await import('relay-test-utils');
  return { RelayEnvironment: createMockEnvironment() };
});

const serverConfigs: Record<string, string> = {
  'https://a.example/config.toml': `
[general]
signupSupport = true
apiEndpoint = "https://a-webserver.example"

[wsproxy]
proxyURL = "https://a-proxy.example"
`,
  'https://b.example/config.toml': `
[resources]
maxCPUCoresPerContainer = 32
`,
};

describe('loadConfigFromWebServer', () => {
  let store: ReturnType<typeof createStore>;

  beforeAll(async () => {
    // Installs globalThis.backendaiutils (mergeNestedObjects & co.).
    await import('../global-stores');
  });

  beforeEach(() => {
    store = createStore();
    holder.store = store;
    store.set(
      rawConfigState,
      parse(`
[general]
apiEndpoint = ""

[wsproxy]
proxyURL = "https://bundled-proxy.example"
`) as never,
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const body = serverConfigs[String(input).split('?')[0]];
        return new Response(body ?? '', { status: body ? 200 : 404 });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('feeds null-prototype tables, as smol-toml >= 1.9 returns them', () => {
    const parsed = parse(serverConfigs['https://a.example/config.toml']);
    expect(Object.getPrototypeOf(parsed.general)).toBeNull();
  });

  it("strips the webserver's own endpoint and wsproxy before merging", async () => {
    await loadConfigFromWebServer('https://a.example');
    const merged = store.get(rawConfigState) as Record<string, any>;
    expect(merged.general).toEqual({ apiEndpoint: '', signupSupport: true });
    expect(merged.wsproxy).toEqual({
      proxyURL: 'https://bundled-proxy.example',
    });
  });

  it('keeps bundled sections when the server config has no [general]', async () => {
    await loadConfigFromWebServer('https://b.example');
    const merged = store.get(rawConfigState) as Record<string, any>;
    expect(merged.general).toEqual({ apiEndpoint: '' });
    expect(merged.resources).toEqual({ maxCPUCoresPerContainer: 32 });
  });
});
