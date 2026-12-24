/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 A Relay environment that keeps a result on the screen when its background
 refresh fails, and reports the failure (ADR 0063).
 */
import { createContext, use } from 'react';
import {
  Environment,
  fetchQuery,
  Observable,
  type GraphQLResponse,
  type OperationDescriptor,
} from 'relay-runtime';

/** The part of the screen that reports a failure. `null` is the page itself. */
export type RefreshRegion = object | null;
export const RefreshRegionContext = createContext<RefreshRegion>(null);

type EnvironmentConfig = ConstructorParameters<typeof Environment>[0];
type LogEvent = Parameters<NonNullable<EnvironmentConfig['log']>>[0];
type FetchEvent = Extract<LogEvent, { name: 'queryresource.fetch' }>;
type Subscribe = Environment['subscribe'];
type Selector = Parameters<Environment['lookup']>[0];

interface RunningRequest {
  /** The region of a hook that shows a kept result; undefined without one. */
  region?: RefreshRegion;
  /** A component waits for this request with nothing to show. */
  isAwaited: boolean;
}

interface FailedRefresh {
  operation: OperationDescriptor;
  region: RefreshRegion;
  /** Set when a retry was answered with a denial. */
  denial?: unknown;
}

const DENIED_CODES = ['permission_access_forbidden', 'user_auth_forbidden'];

/** A lost session or a missing permission: the old result must not stay. */
export const isAccessDenied = (error: unknown): boolean => {
  const { name, statusCode, error_code, source } = (error ?? {}) as {
    name?: unknown;
    statusCode?: unknown;
    error_code?: unknown;
    source?: {
      errors?: ReadonlyArray<{ extensions?: { code?: unknown } }> | null;
    };
  };
  const codes = [
    error_code,
    ...(source?.errors ?? []).map((e) => e.extensions?.code),
  ];
  return (
    name === 'AuthorizationError' ||
    statusCode === 401 ||
    statusCode === 403 ||
    codes.some((code) => DENIED_CODES.includes(code as string))
  );
};

const isAborted = (error: unknown) =>
  (error as Error | null)?.name === 'AbortError';

// QueryResource ignores the payload and shows the store, which still holds the kept result.
const KEPT_RESULT = { data: {} } as GraphQLResponse;

/** Runs while a query hook renders, so the context is the one around that component. */
const readRegion = (): RefreshRegion =>
  // eslint-disable-next-line react-hooks/rules-of-hooks -- called by Relay during render
  use(RefreshRegionContext);

export class BackgroundRefreshEnvironment extends Environment {
  readonly #running = new Map<string, RunningRequest>();
  readonly #failed = new Map<string, FailedRefresh>();
  readonly #subscriptions = new Map<string, Set<() => void>>();
  readonly #hookSelectors = new WeakSet<object>();
  readonly #listeners = new Set<() => void>();
  /** The failure being delivered as a kept result to the hooks. */
  #delivering: { error: unknown } | null = null;

  constructor(config: EnvironmentConfig) {
    super({
      ...config,
      log: (event) => {
        config.log?.(event);
        if (event.name === 'queryresource.fetch') this.#noteHookFetch(event);
      },
    });
  }

  #noteHookFetch(event: FetchEvent) {
    const { operation, fetchPolicy, queryAvailability, shouldFetch } = event;
    const request = this.#running.get(operation.request.identifier);
    if (!shouldFetch || !request) return;
    if (
      fetchPolicy === 'store-and-network' &&
      queryAvailability?.status === 'available'
    ) {
      this.#hookSelectors.add(operation.fragment);
      if (request.region === undefined) request.region = readRegion();
    } else {
      request.isAwaited = true;
    }
  }

  override execute(config: Parameters<Environment['execute']>[0]) {
    return this.#keepOnFailure(super.execute(config), config.operation);
  }

  // The requests of `loadQuery`.
  override executeWithSource(
    config: Parameters<Environment['executeWithSource']>[0],
  ) {
    return this.#keepOnFailure(
      super.executeWithSource(config),
      config.operation,
    );
  }

  #keepOnFailure(
    source: Observable<GraphQLResponse>,
    operation: OperationDescriptor,
  ): Observable<GraphQLResponse> {
    const { identifier } = operation.request;
    return Observable.create((sink) => {
      const request: RunningRequest = { isAwaited: false };
      this.#running.set(identifier, request);
      // Left by a component that never got on the screen.
      if (!this.#subscriptions.has(identifier)) this.#clear(identifier);
      const end = () => {
        if (this.#running.get(identifier) === request) {
          this.#running.delete(identifier);
        }
      };
      const subscription = source.subscribe({
        next: (response) => {
          this.#clear(identifier);
          sink.next(response);
        },
        complete: () => {
          end();
          sink.complete();
        },
        error: (error: Error) => {
          end();
          const { region, isAwaited } = request;
          if (region === undefined) {
            sink.error(error);
            return;
          }
          if (isAwaited || isAccessDenied(error)) {
            this.#clear(identifier);
            sink.error(error);
            // Relay keeps the error for the next render; make that render now.
            this.#subscriptions.get(identifier)?.forEach((render) => render());
            return;
          }
          if (!isAborted(error)) {
            this.reportFailedRefresh(operation, region);
          }
          this.#delivering = { error };
          try {
            sink.next(KEPT_RESULT);
          } finally {
            this.#delivering = null;
          }
          sink.complete();
        },
      });
      return () => {
        end();
        subscription.unsubscribe();
      };
    });
  }

  /**
   * An imperative `fetchQuery` can share the request of a hook, and reads its
   * result from the store here: it must get the error, not the kept result.
   */
  override lookup(selector: Selector) {
    if (this.#delivering && !this.#hookSelectors.has(selector)) {
      throw this.#delivering.error;
    }
    return super.lookup(selector);
  }

  override subscribe(...[snapshot, callback]: Parameters<Subscribe>) {
    const subscription = super.subscribe(snapshot, callback);
    const { identifier } = snapshot.selector.owner;
    const renders = this.#subscriptions.get(identifier) ?? new Set();
    const render = () => callback(this.lookup(snapshot.selector));
    renders.add(render);
    this.#subscriptions.set(identifier, renders);
    if (this.#failed.has(identifier)) this.#notify();
    return {
      dispose: () => {
        subscription.dispose();
        renders.delete(render);
        // A component that only changes its subscription adds the new one in the same commit.
        queueMicrotask(() => {
          if (renders.size > 0) return;
          if (this.#subscriptions.get(identifier) === renders) {
            this.#subscriptions.delete(identifier);
          }
          this.#clear(identifier);
        });
      },
    };
  }

  reportFailedRefresh(operation: OperationDescriptor, region: RefreshRegion) {
    this.#failed.set(operation.request.identifier, { operation, region });
    this.#notify();
  }

  #clear(identifier: string) {
    if (this.#failed.delete(identifier)) this.#notify();
  }

  #notify() {
    this.#listeners.forEach((listener) => listener());
  }

  readonly subscribeToFailures = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };

  /** Whether the refresh behind this request failed last. */
  isRefreshFailed(identifier: string) {
    return this.#failed.has(identifier);
  }

  /** Whether the region shows a kept result whose refresh failed. */
  hasFailedRefresh(region: RefreshRegion) {
    return this.#shownFailures(region).length > 0;
  }

  /** The denial a retry in the region was answered with. */
  getDenial(region: RefreshRegion): unknown {
    return this.#shownFailures(region).find(({ denial }) => denial)?.denial;
  }

  #shownFailures(region: RefreshRegion) {
    return [...this.#failed.values()].filter(
      ({ operation, region: failedRegion }) =>
        failedRegion === region &&
        this.#subscriptions.has(operation.request.identifier),
    );
  }

  /** Requests the failed results of the region once more. A success clears each. */
  async retryFailedRefreshes(region: RefreshRegion) {
    await Promise.all(
      this.#shownFailures(region).map(async ({ operation }) => {
        const { node, variables, cacheConfig, identifier } = operation.request;
        try {
          await fetchQuery(this, node, variables, {
            networkCacheConfig: cacheConfig,
          }).toPromise();
        } catch (error) {
          const failure = this.#failed.get(identifier);
          if (!failure || !isAccessDenied(error)) return;
          this.#failed.set(identifier, { ...failure, denial: error });
          this.#notify();
        }
      }),
    );
  }
}

export const BackgroundRefreshContext =
  createContext<BackgroundRefreshEnvironment | null>(null);
