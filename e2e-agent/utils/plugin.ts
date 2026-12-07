import type { Browser } from "@e2e-dev/web";

/** What a test plugin declares, as the WebUI plugin loader reads it off the element. */
export type TestPlugin = {
  /** The side menu label. */
  menuitem: string;
  /** `user` (default), `admin` or `superadmin`. */
  permission?: "user" | "admin" | "superadmin";
  /** `link` or `externalLink`; anything else falls back to the plug icon. */
  icon?: string;
  /** Opened in a new tab when the plugin page becomes active. */
  url?: string;
};

// The public slice is read under the config file's `apiDomainName`; the
// nightly webui's file names none, so the test serves one of its own.
const PLUGIN_DOMAIN = "default";

/**
 * A page plugin as an ES module: an external-link element that opens `url` in
 * a new tab and goes back when its page becomes active, like the WebUI's
 * external link plugins.
 */
const pluginModule = (name: string, plugin: TestPlugin) => `
const definition = ${JSON.stringify({
  menuitem: plugin.menuitem,
  permission: plugin.permission ?? "user",
  icon: plugin.icon ?? "link",
  url: plugin.url ?? "https://backend.ai/",
})};
class TestPlugin extends HTMLElement {
  constructor() {
    super();
    Object.assign(this, definition);
    this._active = false;
  }
  get active() {
    return this._active;
  }
  set active(value) {
    const activated = !!value && !this._active;
    this._active = !!value;
    if (activated) {
      window.open(this.url, "_blank");
      window.history.back();
    }
  }
}
customElements.define(${JSON.stringify(name)}, TestPlugin);
export default TestPlugin;
`;

// Vite's dev server appends `?import` to dynamically imported module URLs.
const pluginScript = (name: string) =>
  new RegExp(`/dist/plugins/${name}\\.js(\\?.*)?$`);

/**
 * Serves `pages` as the public System Settings `pluginPage` (the app reads it
 * from the domain's public app config before sign-in), and each page's script:
 * a {@link TestPlugin} or `404`. Nothing is written to the cluster; the
 * config file and the public app config are rewritten in this page only.
 * Call before the page opens. `apiEndpoint` is stored for the public read
 * when the browser holds none.
 */
export async function servePluginPages(
  browser: Browser,
  pages: Record<string, TestPlugin | 404>,
  apiEndpoint: string,
) {
  for (const [name, plugin] of Object.entries(pages)) {
    await browser.route(pluginScript(name), async (route) => {
      if (plugin === 404) {
        await route.fulfill({ status: 404, body: "Not Found" });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: pluginModule(name, plugin),
      });
    });
  }

  await browser.addInitScript(
    ({
      pluginPage,
      domain,
      endpoint,
    }: {
      pluginPage: string[];
      domain: string;
      endpoint: string;
    }) => {
      const w = window as any;
      w.__e2eAgentPluginPage = pluginPage;
      if (localStorage.getItem("backendaiwebui.api_endpoint") === null) {
        localStorage.setItem("backendaiwebui.api_endpoint", endpoint);
      }
      if (w.__e2eAgentPluginPageInstalled) return;
      w.__e2eAgentPluginPageInstalled = true;
      const originalFetch = window.fetch.bind(window);
      const urlOf = (input: RequestInfo | URL) =>
        new URL(
          typeof input === "string" || input instanceof URL
            ? String(input)
            : input.url,
          location.href,
        );
      window.fetch = async (input, init) => {
        const url = urlOf(input);
        if (
          url.origin === location.origin &&
          url.pathname.endsWith("/config.toml")
        ) {
          const response = await originalFetch(input, init);
          if (!response.ok) return response;
          const text = await response.clone().text();
          // Only `[general]` counts, as the app reads `general.apiDomainName`.
          const header = /^[ \t]*\[general\][ \t]*$/m.exec(text);
          const start = header ? header.index + header[0].length : -1;
          const rest = header ? text.slice(start) : "";
          const next = rest.search(/^[ \t]*\[/m);
          const general = next >= 0 ? rest.slice(0, next) : rest;
          const line = /^[ \t]*apiDomainName[ \t]*=(.*)$/m.exec(general);
          const named = line?.[1]
            .replace(/#.*$/, "")
            .trim()
            .replace(/^["']|["']$/g, "")
            .trim();
          if (named) {
            w.__e2eAgentPluginDomain = named;
            return response;
          }
          const domainLine = `apiDomainName = ${JSON.stringify(domain)}`;
          const served = !header
            ? `[general]\n${domainLine}\n${text}`
            : line
              ? // An empty value is replaced, never repeated (a duplicate key does not parse).
                text.slice(0, start + line.index) +
                domainLine +
                text.slice(start + line.index + line[0].length)
              : text.slice(0, start) + `\n${domainLine}` + text.slice(start);
          return new Response(served, {
            status: response.status,
            statusText: response.statusText,
            headers: response.headers,
          });
        }
        if (!url.pathname.endsWith("/func/v2/app-config/public/get")) {
          return originalFetch(input, init);
        }
        let payload: any = { app_configs: [] };
        let headers: HeadersInit = { "Content-Type": "application/json" };
        try {
          const response = await originalFetch(input, init);
          if (response.ok) {
            payload = await response.json();
            headers = response.headers;
          }
        } catch {
          // Unreachable: serve the injected slice alone.
        }
        const configs: any[] = Array.isArray(payload?.app_configs)
          ? payload.app_configs
          : [];
        let entry = configs.find(
          (c) => c?.config_name === "publicConfigByDomain",
        );
        if (!entry) {
          entry = { config_name: "publicConfigByDomain", config: {} };
          configs.push(entry);
        }
        entry.config ??= {};
        const domains = [
          domain,
          w.__e2eAgentPluginDomain,
          ...Object.keys(entry.config),
        ].filter(Boolean);
        for (const name of new Set(domains)) {
          const slice = entry.config[name] ?? {};
          entry.config[name] = {
            ...slice,
            settings: {
              ...slice.settings,
              pluginPage: w.__e2eAgentPluginPage,
            },
          };
        }
        return new Response(
          JSON.stringify({ ...payload, app_configs: configs }),
          { status: 200, headers },
        );
      };
    },
    {
      pluginPage: Object.keys(pages),
      domain: PLUGIN_DOMAIN,
      endpoint: apiEndpoint,
    },
  );
}

/** The plugin pages the loader registered, or `null` before it finished. */
export const loadedPluginPages = (browser: Browser) =>
  browser
    .evaluate(() => {
      const pages = (globalThis as any).backendaiPages;
      return Array.isArray(pages)
        ? (pages.map((p: { name: string }) => p.name) as string[])
        : null;
    })
    .catch(() => null);

/**
 * Records `window.open` calls instead of opening a tab (the runner does not
 * drive a second tab), from the next navigation on. The record survives a
 * reload of the tab.
 */
export const recordWindowOpen = (browser: Browser) =>
  browser.addInitScript(() => {
    const key = "e2eAgentOpenedWindows";
    window.open = ((url?: string | URL, target?: string) => {
      const opened = JSON.parse(sessionStorage.getItem(key) ?? "[]");
      opened.push({ url: String(url ?? ""), target });
      sessionStorage.setItem(key, JSON.stringify(opened));
      return null;
    }) as typeof window.open;
  });

/** The `window.open` calls {@link recordWindowOpen} saw in this tab. */
export const openedWindows = (browser: Browser) =>
  browser
    .evaluate(
      () =>
        JSON.parse(
          sessionStorage.getItem("e2eAgentOpenedWindows") ?? "[]",
        ) as Array<{ url: string; target?: string }>,
    )
    .catch(() => []);

/**
 * Notes the plugin loader's `backend-ai-plugin-loaded` event, sent also when no
 * plugin is configured, from the next navigation on.
 */
export const watchPluginLoader = (browser: Browser) =>
  browser.addInitScript(() => {
    document.addEventListener("backend-ai-plugin-loaded", () => {
      (window as any).__e2eAgentPluginLoaderDone = true;
    });
  });

/** Whether the loader finished on this page, as {@link watchPluginLoader} saw it. */
export const pluginLoaderDone = (browser: Browser) =>
  browser
    .evaluate(() => (window as any).__e2eAgentPluginLoaderDone === true)
    .catch(() => false);
