import { createAdminApiContext } from '../../admin-api';
import { readEffectiveWebUISetting } from '../../webui-settings-util';
import { Page, expect } from '@playwright/test';

/**
 * Configuration for creating a session via Backend.AI API
 */
export interface SessionAPICreateOptions {
  /** Session name */
  sessionName: string;
  /** Session type */
  sessionType: 'batch' | 'interactive';
  /** Startup command (for batch sessions) */
  startupCommand?: string;
  /** Session dependency IDs */
  dependencies?: string[];
  /** `registry/name:tag@arch`; defaults to the defaultImportEnvironment setting. */
  image?: string;
}

/**
 * Result of session creation
 */
export interface SessionAPICreateResult {
  sessionId: string;
  sessionName: string;
}

/**
 * SessionAPIHelper - Create and manage sessions via Backend.AI API (globalThis.backendaiclient)
 *
 * Use this helper when you need to create sessions programmatically without going through
 * the session launcher UI. This is useful for:
 * - Testing features that require sessions but are not part of the launcher flow
 * - Setting up dependency relationships between sessions
 * - Creating sessions with specific configurations not exposed in the UI
 *
 * Prerequisites:
 * - The page must be logged in (loginAsUser) and navigated to any page
 *   so that globalThis.backendaiclient is initialized
 *
 * @example
 * ```typescript
 * const helper = new SessionAPIHelper(page);
 * const batch = await helper.create({
 *   sessionName: 'my-batch',
 *   sessionType: 'batch',
 *   startupCommand: 'sleep 300',
 * });
 * const interactive = await helper.create({
 *   sessionName: 'my-interactive',
 *   sessionType: 'interactive',
 *   dependencies: [batch.sessionId],
 * });
 * await helper.waitForStatus(batch.sessionName, ['RUNNING']);
 * await helper.terminate(batch.sessionName);
 * ```
 */
export class SessionAPIHelper {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Create a session via the Backend.AI API (globalThis.backendaiclient)
   */
  async create(
    options: SessionAPICreateOptions,
  ): Promise<SessionAPICreateResult> {
    const defaultImage =
      options.image ??
      (await readEffectiveWebUISetting(this.page, 'defaultImportEnvironment'));
    if (typeof defaultImage !== 'string' || !defaultImage) {
      throw new Error('The defaultImportEnvironment System Setting is empty');
    }
    return this.page.evaluate(
      async ({ opts, defaultImage }) => {
        const client = (globalThis as any).backendaiclient;
        if (!client) throw new Error('backendaiclient is not initialized');

        const [lang, architecture] = defaultImage.split('@');

        // Name the current project like the launcher does (useStartSession):
        // without it the manager falls back to a project this server lacks
        // and answers 404 "No ProjectRow matches the given key".
        const projectName = client.current_group;
        if (!projectName) {
          throw new Error('backendaiclient has no current project');
        }

        const resources: Record<string, any> = {
          group_name: projectName,
          domain: client._config?.domainName,
          type: opts.sessionType,
          cluster_mode: 'single-node',
          cluster_size: 1,
          maxWaitSeconds: 15,
          enqueueOnly: true,
          reuseIfExists: false,
          config: {
            resources: { cpu: 1, mem: '1g' },
            scaling_group: 'default',
          },
        };

        if (opts.sessionType === 'batch' && opts.startupCommand) {
          resources.startupCommand = opts.startupCommand;
        }

        if (opts.dependencies && opts.dependencies.length > 0) {
          resources.dependencies = opts.dependencies;
        }

        try {
          const result = await client.createIfNotExists(
            lang,
            opts.sessionName,
            resources,
            30000,
            architecture || 'x86_64',
          );

          return {
            sessionId: result.sessionId,
            sessionName: opts.sessionName,
          };
        } catch (err: any) {
          throw new Error(
            `createIfNotExists failed: ${err?.message || JSON.stringify(err)}`,
            { cause: err },
          );
        }
      },
      { opts: options, defaultImage },
    );
  }

  /**
   * Terminate a session via the Backend.AI API and wait for TERMINATED status.
   * Silently skips if the session is already terminated or not found; any
   * other failure is thrown so the caller can fall back to `forceTerminate`.
   */
  async terminate(sessionName: string, waitTimeoutMs = 60000): Promise<void> {
    const destroyed = await this.page.evaluate(async (name) => {
      const client = (globalThis as any).backendaiclient;
      try {
        await client.destroy(name);
        return true;
      } catch (e: any) {
        const msg = e?.message || '';
        // Already terminated or not found — skip
        if (msg.includes('404') || msg.includes('No matching')) return false;
        throw new Error(
          `Failed to terminate session ${name}: ${msg || JSON.stringify(e)}`,
          { cause: e },
        );
      }
    }, sessionName);

    if (destroyed) {
      await this.waitForStatus(sessionName, ['TERMINATED'], waitTimeoutMs);
    }
  }

  /**
   * Force-terminates a session the page's user owns (e.g. one stuck in
   * PREPARED) and waits for TERMINATED. The manager only honours `forced` for
   * admins, so the request is sent as the admin on behalf of the owner's
   * access key. Throws if the manager refuses or the session does not go.
   */
  async forceTerminate(
    sessionName: string,
    waitTimeoutMs = 60000,
  ): Promise<void> {
    const ownerAccessKey: string | undefined = await this.page.evaluate(
      () => (globalThis as any).backendaiclient?._config?.accessKey,
    );
    if (!ownerAccessKey) {
      throw new Error('backendaiclient has no access key to force-terminate');
    }
    const api = await createAdminApiContext();
    try {
      const query = new URLSearchParams({
        owner_access_key: ownerAccessKey,
        forced: 'true',
      });
      const res = await api.delete(
        `/func/session/${encodeURIComponent(sessionName)}?${query.toString()}`,
      );
      // Already terminated or not found.
      if (res.status() === 404) return;
      if (!res.ok()) {
        const body = (await res.text().catch(() => '')).slice(0, 300);
        throw new Error(
          `Force-terminating session ${sessionName} failed (${res.status()}): ${body}`,
        );
      }
    } finally {
      await api.dispose();
    }
    await this.waitForStatus(sessionName, ['TERMINATED'], waitTimeoutMs);
  }

  /** The session's status, `TERMINATED` once it is gone, or `ERROR:<message>`. */
  async getStatus(sessionName: string): Promise<string> {
    return this.page
      .evaluate(async (name) => {
        const client = (globalThis as any).backendaiclient;
        try {
          const info = await client.get_info(name);
          return info?.result?.status || info?.status || 'UNKNOWN';
        } catch (e: any) {
          const msg = e?.message || '';
          if (msg.includes('404') || msg.includes('No matching'))
            return 'TERMINATED';
          return `ERROR:${msg}`;
        }
      }, sessionName)
      .catch(() => 'POLL_ERROR');
  }

  /** Polls the API until the session reaches one of `targetStatuses` (case-insensitive). */
  async waitForStatus(
    sessionName: string,
    targetStatuses: string[],
    timeoutMs = 120000,
  ): Promise<void> {
    await expect
      .poll(() => this.getStatus(sessionName), {
        message: `Waiting for session "${sessionName}" to reach ${targetStatuses.join('/')}`,
        timeout: timeoutMs,
        intervals: [5000, 10000, 10000],
      })
      // Anchored: `ERROR:<message>` and `POLL_ERROR` are failed reads, not statuses.
      .toMatch(new RegExp(`^(${targetStatuses.join('|')})$`, 'i'));
  }
}
