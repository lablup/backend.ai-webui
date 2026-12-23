/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RelayEnvironment } from '../RelayEnvironment';
import { useAppConfigCreateMutation } from '../__generated__/useAppConfigCreateMutation.graphql';
import { useAppConfigLoadQuery } from '../__generated__/useAppConfigLoadQuery.graphql';
import type { useAppConfigMyUserQuery } from '../__generated__/useAppConfigMyUserQuery.graphql';
import { useAppConfigPublicCreateMutation } from '../__generated__/useAppConfigPublicCreateMutation.graphql';
import { useAppConfigPublicQuery } from '../__generated__/useAppConfigPublicQuery.graphql';
import {
  useAppConfigScopedQuery,
  useAppConfigScopedQuery$data,
  useAppConfigScopedQuery$variables,
} from '../__generated__/useAppConfigScopedQuery.graphql';
import { useAppConfigUpdateMutation } from '../__generated__/useAppConfigUpdateMutation.graphql';
import { useCurrentDomain } from './index';
import { atom, createStore, useAtomValue, useStore } from 'jotai';
import * as _ from 'lodash-es';
import {
  commitMutation,
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';
import {
  __internal,
  createOperationDescriptor,
  getRequest,
  type IEnvironment,
  type OperationDescriptor,
} from 'relay-runtime';

/**
 * App config documents (FR-1964). Design: ADR 0033.
 * - `loadMyAppConfig` reads the signed-in user's merged view into an atom.
 * - `useMyAppConfig` reads that atom; only `userConfig` is written from it.
 * - `useScopedAppConfig` reads and writes one scope's raw documents (admin pages).
 */
export type AppConfigName =
  'userConfig' | 'domainConfig' | 'publicConfigByDomain' | 'publicConfig';
export type AppConfigDocument = Record<string, any>;
export type AppConfigDocuments = Partial<
  Record<AppConfigName, AppConfigDocument | undefined>
>;

/** One app config scope: PUBLIC has no id, DOMAIN takes the domain id, USER the user id. */
export type AppConfigScope =
  { type: 'public' } | { type: 'domain' | 'user'; id: string };
export const PUBLIC_SCOPE: AppConfigScope = { type: 'public' };

export type AppConfigSubKey = string | Array<string>;

/** A sub-key's next value, or a function of its current value. */
export type AppConfigUpdate = unknown | ((current: unknown) => unknown);

export interface AppConfigChange {
  configName: AppConfigName;
  subKey: AppConfigSubKey;
  /** `undefined` removes the sub-key. */
  value: AppConfigUpdate;
}

/** Names read from the merged view only; their writers use `useScopedAppConfig`. */
export type MergedAppConfigName =
  'domainConfig' | 'publicConfigByDomain' | 'publicConfig';

export const MY_APP_CONFIG_NAMES: ReadonlyArray<AppConfigName> = [
  'publicConfig',
  'publicConfigByDomain',
  'domainConfig',
  'userConfig',
];

type JotaiStore = ReturnType<typeof createStore>;

export interface MyAppConfigState {
  /** `failed`: the first read failed, so there is no base to write `userConfig` on. */
  status: 'idle' | 'loaded' | 'failed';
  configs: AppConfigDocuments;
}

export const myAppConfigState = atom<MyAppConfigState>({
  status: 'idle',
  configs: {},
});

// A scope holds at most one fragment per definition, so one page reads them all.
const FRAGMENT_PAGE_LIMIT = 100;
const MY_USER_CONFIG_NAME = 'userConfig';

const loadQuery = graphql`
  query useAppConfigLoadQuery($input: GetAppConfigsInput!) {
    myAppConfigs(input: $input) {
      items {
        name
        settings
      }
    }
  }
`;

const myUserQuery = graphql`
  query useAppConfigMyUserQuery {
    myUser {
      id
      entityId
    }
  }
`;

const scopedQuery = graphql`
  query useAppConfigScopedQuery($scope: AppConfigFragmentScope!, $limit: Int!) {
    fragments: scopedAppConfigFragments(scope: $scope, limit: $limit)
      @catch(to: NULL) {
      items {
        id
        entityId
        name
        settings
      }
    }
  }
`;

const publicQuery = graphql`
  query useAppConfigPublicQuery($limit: Int!) {
    fragments: adminAppConfigFragments(
      filter: { scopeType: { equals: PUBLIC } }
      limit: $limit
    ) @catch(to: NULL) {
      items {
        id
        entityId
        name
        settings
      }
    }
  }
`;

const createMutation = graphql`
  mutation useAppConfigCreateMutation($input: CreateAppConfigFragmentInput!) {
    createAppConfigFragment(input: $input) {
      id
      entityId
      name
      settings
    }
  }
`;

const publicCreateMutation = graphql`
  mutation useAppConfigPublicCreateMutation(
    $input: AdminCreateAppConfigFragmentInput!
  ) {
    adminCreateAppConfigFragment(input: $input) {
      id
      entityId
      name
      settings
    }
  }
`;

const updateMutation = graphql`
  mutation useAppConfigUpdateMutation(
    $id: UUID!
    $input: UpdateAppConfigFragmentInput!
  ) {
    updateAppConfigFragment(id: $id, input: $input) {
      id
      entityId
      name
      settings
    }
  }
`;

const toErrorOrNull = (
  errors: ReadonlyArray<{ message: string }> | null | undefined,
) =>
  errors?.length ? new Error(errors.map((e) => e.message).join('\n')) : null;

/** The top-level keys that differ, as the `set` and `unset` of the update input; null when a value is null, which `set` refuses. */
const diffTopLevel = (before: AppConfigDocument, after: AppConfigDocument) => {
  const set: AppConfigDocument = {};
  const unset: Array<string> = [];
  for (const key of _.union(_.keys(before), _.keys(after))) {
    if (_.isEqual(before[key], after[key])) continue;
    if (after[key] === undefined) unset.push(key);
    else if (after[key] === null) return null;
    else set[key] = after[key];
  }
  return { set, unset };
};

const commitUpdateFragment = (
  environment: IEnvironment,
  fragmentId: string,
  before: AppConfigDocument,
  after: AppConfigDocument,
) =>
  new Promise<void>((resolve, reject) => {
    const diff = diffTopLevel(before, after);
    if (diff && _.isEmpty(diff.set) && _.isEmpty(diff.unset)) {
      resolve();
      return;
    }
    const input = diff
      ? {
          ...(_.isEmpty(diff.set) ? {} : { set: diff.set }),
          ...(_.isEmpty(diff.unset) ? {} : { unset: diff.unset }),
        }
      : { settings: after };
    commitMutation<useAppConfigUpdateMutation>(environment, {
      mutation: updateMutation,
      variables: { id: fragmentId, input },
      onCompleted: (_response, errors) => {
        const error = toErrorOrNull(errors);
        if (error) reject(error);
        else resolve();
      },
      onError: reject,
    });
  });

/** Creates a USER or DOMAIN fragment; resolves with its `entityId`. */
const commitCreateFragment = (
  environment: IEnvironment,
  input: useAppConfigCreateMutation['variables']['input'],
) =>
  new Promise<string>((resolve, reject) => {
    commitMutation<useAppConfigCreateMutation>(environment, {
      mutation: createMutation,
      variables: { input },
      onCompleted: (response, errors) => {
        const error = toErrorOrNull(errors);
        if (error) reject(error);
        else resolve(response.createAppConfigFragment.entityId);
      },
      onError: reject,
    });
  });

const commitCreatePublicFragment = (
  environment: IEnvironment,
  input: useAppConfigPublicCreateMutation['variables']['input'],
) =>
  new Promise<void>((resolve, reject) => {
    commitMutation<useAppConfigPublicCreateMutation>(environment, {
      mutation: publicCreateMutation,
      variables: { input },
      onCompleted: (_response, errors) => {
        const error = toErrorOrNull(errors);
        if (error) reject(error);
        else resolve();
      },
      onError: reject,
    });
  });

const applySubKey = (
  base: AppConfigDocument,
  subKey: AppConfigSubKey,
  update: AppConfigUpdate,
): AppConfigDocument => {
  const next = _.cloneDeep(base);
  const nextValue =
    typeof update === 'function' ? update(_.get(base, subKey)) : update;
  if (nextValue === undefined) {
    _.unset(next, subKey);
  } else {
    _.set(next, subKey, nextValue);
  }
  return next;
};

// Each write is a diff against the document read, so overlapping writes to one
// scope would build on a stale base: each runs after the previous one settles.
const writeQueues = new Map<string, Promise<unknown>>();
const MY_QUEUE_KEY = 'USER:me';

const serializeWrite = <T>(
  key: string,
  write: () => Promise<T>,
): Promise<T> => {
  const next = (writeQueues.get(key) ?? Promise.resolve()).then(write, write);
  writeQueues.set(
    key,
    next.catch(() => undefined),
  );
  return next;
};

/** The `myAppConfigs` answer: one merged document per name asked for. */
export interface MyAppConfigsAnswer {
  items: ReadonlyArray<{ name: string; settings: unknown }>;
}

const toDocuments = (answer: MyAppConfigsAnswer): AppConfigDocuments =>
  Object.fromEntries(
    answer.items.map((item) => [
      item.name,
      _.isPlainObject(item.settings)
        ? (item.settings as AppConfigDocument)
        : undefined,
    ]),
  );

// The `userConfig` the server last accepted (read or written): the base a failed write rolls back to.
const confirmedUserConfigs = new WeakMap<JotaiStore, AppConfigDocument>();

/** Leaf paths where two documents differ; arrays and scalars are leaves. */
const changedPaths = (
  a: unknown,
  b: unknown,
  path: Array<string> = [],
): Array<Array<string>> => {
  if (_.isPlainObject(a) && _.isPlainObject(b)) {
    const keys = _.union(_.keys(a), _.keys(b));
    return keys.flatMap((key) =>
      changedPaths(
        (a as AppConfigDocument)[key],
        (b as AppConfigDocument)[key],
        [...path, key],
      ),
    );
  }
  return _.isEqual(a, b) ? [] : [path];
};

/** `target` with the value of `source` at each path (`undefined` removes it). */
const withPaths = (
  target: AppConfigDocument,
  source: AppConfigDocument,
  paths: Array<Array<string>>,
): AppConfigDocument => {
  const next = _.cloneDeep(target);
  for (const path of paths) {
    const value = _.get(source, path);
    if (value === undefined) _.unset(next, path);
    else _.set(next, path, _.cloneDeep(value));
  }
  return next;
};

/**
 * Stores a `myAppConfigs` answer (the sign-in query's or `loadMyAppConfig`'s).
 * A `userConfig` change not sent yet is applied again on the answer. A failed
 * read keeps an earlier answer as the base; with none, writes are refused.
 */
export const setMyAppConfigs = (
  store: JotaiStore,
  answer: MyAppConfigsAnswer | null | undefined,
) => {
  if (answer) {
    const configs = toDocuments(answer);
    const server = configs.userConfig ?? {};
    const confirmed = confirmedUserConfigs.get(store);
    const current = store.get(myAppConfigState).configs.userConfig;
    if (confirmed && current) {
      configs.userConfig = withPaths(
        server,
        current,
        changedPaths(confirmed, current),
      );
    }
    confirmedUserConfigs.set(store, server);
    store.set(myAppConfigState, { status: 'loaded', configs });
  } else if (store.get(myAppConfigState).status !== 'loaded') {
    store.set(myAppConfigState, { status: 'failed', configs: {} });
  }
};

/** Back to the state before sign-in, for joining another server. */
export const clearMyAppConfigs = (store: JotaiStore) => {
  confirmedUserConfigs.delete(store);
  myUserFragmentTargets.delete(store);
  store.set(myAppConfigState, { status: 'idle', configs: {} });
};

const readMyAppConfigs = async (
  store: JotaiStore,
  environment: IEnvironment,
): Promise<void> => {
  const data = await fetchQuery<useAppConfigLoadQuery>(
    environment,
    loadQuery,
    { input: { names: [...MY_APP_CONFIG_NAMES] } },
    { fetchPolicy: 'network-only' },
  )
    .toPromise()
    .catch(() => undefined);
  setMyAppConfigs(store, data?.myAppConfigs);
};

const runningLoads = new WeakMap<JotaiStore, Promise<void>>();
const queuedLoads = new WeakMap<JotaiStore, Promise<void>>();

/**
 * Reads the signed-in user's merged `publicConfig`, `publicConfigByDomain`,
 * `domainConfig` and `userConfig` into `myAppConfigState`. Calls made while a read runs
 * share one read that starts after it, so it reflects every write landed by then.
 */
export const loadMyAppConfig = (
  store: JotaiStore,
  environment: IEnvironment = RelayEnvironment,
): Promise<void> => {
  const start = () => {
    const read = readMyAppConfigs(store, environment).finally(() => {
      if (runningLoads.get(store) === read) runningLoads.delete(store);
    });
    runningLoads.set(store, read);
    return read;
  };
  const running = runningLoads.get(store);
  if (!running) return start();
  const queued =
    queuedLoads.get(store) ??
    running.then(() => {
      queuedLoads.delete(store);
      return start();
    });
  queuedLoads.set(store, queued);
  return queued;
};

interface MyUserFragmentTarget {
  userId: string;
  /** `null` until the USER document exists. */
  fragmentId: string | null;
  /** The settings of the USER fragment itself, without the DOMAIN keys of the merged view. */
  settings: AppConfigDocument;
}

// The USER fragment the writes go to; read on the first write, kept until sign-out.
const myUserFragmentTargets = new WeakMap<JotaiStore, MyUserFragmentTarget>();

const resolveMyUserFragmentTarget = async (
  store: JotaiStore,
  environment: IEnvironment,
): Promise<MyUserFragmentTarget> => {
  const known = myUserFragmentTargets.get(store);
  if (known) return known;
  const user = await fetchQuery<useAppConfigMyUserQuery>(
    environment,
    myUserQuery,
    {},
    { fetchPolicy: 'store-or-network' },
  ).toPromise();
  if (!user) throw new Error('The signed-in user could not be read');
  const userId = user.myUser.entityId;
  const read = await fetchQuery<useAppConfigScopedQuery>(
    environment,
    scopedQuery,
    { scope: { userId }, limit: FRAGMENT_PAGE_LIMIT },
    { fetchPolicy: 'network-only' },
  ).toPromise();
  if (!read?.fragments) throw new Error('userConfig could not be read');
  const fragment = _.find(read.fragments.items, { name: MY_USER_CONFIG_NAME });
  const target = {
    userId,
    fragmentId: fragment?.entityId ?? null,
    settings: (fragment?.settings ?? {}) as AppConfigDocument,
  };
  myUserFragmentTargets.set(store, target);
  return target;
};

const commitMyUserConfig = async (
  store: JotaiStore,
  environment: IEnvironment,
  confirmed: AppConfigDocument,
  config: AppConfigDocument,
) => {
  try {
    const target = await resolveMyUserFragmentTarget(store, environment);
    // The merged view carries DOMAIN keys the USER fragment does not hold: only the keys this write changed go into it.
    const next = { ...target.settings };
    for (const key of _.uniq(_.map(changedPaths(confirmed, config), 0))) {
      if (config[key] === undefined) delete next[key];
      else next[key] = _.cloneDeep(config[key]);
    }
    if (target.fragmentId) {
      await commitUpdateFragment(
        environment,
        target.fragmentId,
        target.settings,
        next,
      );
      myUserFragmentTargets.set(store, { ...target, settings: next });
      return;
    }
    const created = await commitCreateFragment(environment, {
      scope: { userId: target.userId },
      name: MY_USER_CONFIG_NAME,
      settings: next,
    });
    myUserFragmentTargets.set(store, {
      ...target,
      fragmentId: created,
      settings: next,
    });
  } catch (error) {
    // The target may be stale (the fragment removed or created elsewhere): read it again next time.
    myUserFragmentTargets.delete(store);
    throw error;
  }
};

/**
 * Changes `userConfig` in the atom at once; `sendMyUserConfig` stores it. Throws
 * while the status is not `loaded`, since there is no document to build on.
 */
export const applyMyUserConfig = (
  store: JotaiStore,
  subKey: AppConfigSubKey,
  update: AppConfigUpdate,
) => {
  const { status, configs } = store.get(myAppConfigState);
  if (status !== 'loaded') {
    throw new Error('userConfig could not be read, so it is not written');
  }
  // The merged view is the base; a write sends only the top-level keys that differ from the last confirmed view.
  store.set(myAppConfigState, {
    status,
    configs: {
      ...configs,
      userConfig: applySubKey(configs.userConfig ?? {}, subKey, update),
    },
  });
};

/** Unqueued: callers run it inside `serializeWrite(MY_QUEUE_KEY, …)`. */
const sendMyUserConfigNow = async (
  store: JotaiStore,
  environment: IEnvironment,
) => {
  const sent = store.get(myAppConfigState).configs.userConfig ?? {};
  const confirmed = confirmedUserConfigs.get(store) ?? {};
  if (_.isEqual(sent, confirmed)) return;
  try {
    await commitMyUserConfig(store, environment, confirmed, sent);
    confirmedUserConfigs.set(store, sent);
  } catch (error) {
    // Roll back only what this write carried, and only where nothing changed it since.
    const latest = store.get(myAppConfigState);
    const current = latest.configs.userConfig ?? {};
    const failed = changedPaths(confirmed, sent).filter((path) =>
      _.isEqual(_.get(current, path), _.get(sent, path)),
    );
    store.set(myAppConfigState, {
      ...latest,
      configs: {
        ...latest.configs,
        userConfig: withPaths(current, confirmed, failed),
      },
    });
    throw error;
  }
};

/** Sends the atom's `userConfig` as the USER document, after the writes queued before it. */
export const sendMyUserConfig = (
  store: JotaiStore,
  environment: IEnvironment = RelayEnvironment,
): Promise<void> =>
  serializeWrite(MY_QUEUE_KEY, () => sendMyUserConfigNow(store, environment));

export type MyAppConfigSetter<T> = (
  update: T | undefined | ((current: T | undefined) => T | undefined),
) => Promise<void>;

/**
 * One merged document from the atom, at `subKey` (pass `[domainName, ...]` for
 * a domain's `publicConfigByDomain` slice), with the atom's read status.
 * Only `userConfig` gets `set` (shows the change at once, then writes the USER
 * document; a failed write rolls the change back) and `reset` (removes the key
 * there and reloads, so the DOMAIN-scope default shows again); both reject
 * while the status is not `loaded`.
 */
export function useMyAppConfig<T = unknown>(
  configName: 'userConfig',
  subKey: AppConfigSubKey,
): [
  T | undefined,
  MyAppConfigSetter<T>,
  () => Promise<void>,
  MyAppConfigState['status'],
];
export function useMyAppConfig<T = AppConfigDocument>(
  configName: MergedAppConfigName,
  subKey?: AppConfigSubKey,
): [T | undefined, undefined, undefined, MyAppConfigState['status']];
export function useMyAppConfig(
  configName: AppConfigName,
  subKey?: AppConfigSubKey,
) {
  'use memo';
  const store = useStore();
  const environment = useRelayEnvironment();
  const { status, configs } = useAtomValue(myAppConfigState);
  const doc = configs[configName];
  const value = subKey === undefined ? doc : _.get(doc, subKey);

  if (configName !== 'userConfig' || subKey === undefined) {
    return [value, undefined, undefined, status];
  }

  const set: MyAppConfigSetter<unknown> = (update) => {
    try {
      applyMyUserConfig(store, subKey, update);
    } catch (error) {
      return Promise.reject(error);
    }
    return sendMyUserConfig(store, environment);
  };

  // One queued task: the write, then the reload that brings the DOMAIN default back.
  const reset = () => {
    try {
      applyMyUserConfig(store, subKey, undefined);
    } catch (error) {
      return Promise.reject(error);
    }
    return serializeWrite(MY_QUEUE_KEY, async () => {
      await sendMyUserConfigNow(store, environment);
      await loadMyAppConfig(store, environment);
    });
  };

  return [value, set, reset, status];
}

const queueKeyOf = (scope: AppConfigScope) =>
  scope.type === 'public' ? 'PUBLIC:' : `${scope.type}:${scope.id}`;

type ScopedFragments = NonNullable<
  useAppConfigScopedQuery$data['fragments']
>['items'];

/** The read of one scope: the public scope has its own root field, with the same answer. */
const readOf = (scope: AppConfigScope) =>
  scope.type === 'public'
    ? { query: publicQuery, variables: { limit: FRAGMENT_PAGE_LIMIT } }
    : {
        query: scopedQuery,
        variables: {
          scope:
            scope.type === 'domain'
              ? { domainId: scope.id }
              : { userId: scope.id },
          limit: FRAGMENT_PAGE_LIMIT,
        },
      };

/** Each requested name's document; `undefined` when the scope was not readable. */
const scopedDocumentsOf = (
  fragments: ScopedFragments | undefined,
  names: ReadonlyArray<string>,
): AppConfigDocuments | undefined => {
  if (!fragments) return undefined;
  return Object.fromEntries(
    names.map((name) => {
      const settings = _.find(fragments, { name })?.settings;
      return [
        name,
        _.isPlainObject(settings) ? (settings as AppConfigDocument) : undefined,
      ];
    }),
  );
};

/** The read as the store holds it once a read still in flight lands; from the network when Relay collected it. */
const readCurrentFragments = async (
  environment: IEnvironment,
  operation: OperationDescriptor,
): Promise<useAppConfigScopedQuery$data> => {
  await __internal
    .getPromiseForActiveRequest(environment, operation.request)
    ?.catch(() => undefined);
  const snapshot = environment.lookup(operation.fragment);
  if (!snapshot.isMissingData) {
    return snapshot.data as useAppConfigScopedQuery$data;
  }
  return fetchQuery<useAppConfigScopedQuery>(
    environment,
    operation.request.node,
    operation.request.variables as useAppConfigScopedQuery$variables,
    { fetchPolicy: 'network-only' },
  ).toPromise() as Promise<useAppConfigScopedQuery$data>;
};

const createScopedFragment = (
  environment: IEnvironment,
  scope: AppConfigScope,
  name: string,
  settings: AppConfigDocument,
) => {
  if (scope.type === 'public') {
    return commitCreatePublicFragment(environment, { name, settings });
  }
  return commitCreateFragment(environment, {
    scope:
      scope.type === 'domain' ? { domainId: scope.id } : { userId: scope.id },
    name,
    settings,
  }).then(() => undefined);
};

/**
 * One scope's raw documents, read from the network each time the screen
 * mounts. `upsertScopedAppConfig` writes on the documents read, one fragment
 * per changed name (updated, or created when the scope has none), and
 * resolves with what it wrote; a write to PUBLIC or the signed-in domain
 * reloads `myAppConfigState`. Suspends; post-login only.
 */
export const useScopedAppConfig = (
  scope: AppConfigScope,
  configNames: Array<AppConfigName>,
) => {
  'use memo';
  const environment = useRelayEnvironment();
  const store = useStore();
  const { id: signedInDomainId } = useCurrentDomain();
  const { query, variables } = readOf(scope);
  const data = useLazyLoadQuery<
    useAppConfigScopedQuery | useAppConfigPublicQuery
  >(query, variables as useAppConfigScopedQuery$variables, {
    fetchPolicy: 'network-only',
  });

  const upsertScopedAppConfig = async (
    changes: AppConfigChange | Array<AppConfigChange>,
  ): Promise<AppConfigDocuments> => {
    const list = _.castArray(changes);
    const missing = list.find((c) => !configNames.includes(c.configName));
    if (missing) {
      throw new Error(
        `useScopedAppConfig: ${missing.configName} was not requested`,
      );
    }
    const operation = createOperationDescriptor(getRequest(query), variables);
    const written = await serializeWrite(queueKeyOf(scope), async () => {
      const fragments = (await readCurrentFragments(environment, operation))
        .fragments?.items;
      const docs = scopedDocumentsOf(fragments, configNames);
      // The base would be empty, so the write would erase the stored document.
      if (!docs || !fragments) {
        throw new Error(`useScopedAppConfig: ${scope.type} could not be read`);
      }
      for (const change of list) {
        docs[change.configName] = applySubKey(
          docs[change.configName] ?? {},
          change.subKey,
          change.value,
        );
      }
      const touched = _.uniq(list.map((c) => c.configName));
      let created = false;
      for (const name of touched) {
        const settings = docs[name] ?? {};
        const existing = _.find(fragments, { name });
        if (existing) {
          await commitUpdateFragment(
            environment,
            existing.entityId,
            (existing.settings ?? {}) as AppConfigDocument,
            settings,
          );
        } else {
          await createScopedFragment(environment, scope, name, settings);
          created = true;
        }
      }
      // A created fragment is not in the read yet, and a mount's read sent
      // before the write landed would put the old document back: read once more.
      const lateRead = __internal.getPromiseForActiveRequest(
        environment,
        operation.request,
      );
      if (created || lateRead) {
        await lateRead?.catch(() => undefined);
        await fetchQuery(environment, query, variables, {
          fetchPolicy: 'network-only',
        })
          .toPromise()
          .catch(() => undefined);
      }
      return _.pick(docs, touched);
    });
    if (
      scope.type === 'public' ||
      (scope.type === 'domain' && scope.id === signedInDomainId)
    ) {
      // Not awaited. Queued with the userConfig writes, so its answer cannot
      // replace a `set` that lands while it reads.
      serializeWrite(MY_QUEUE_KEY, () => loadMyAppConfig(store, environment));
    }
    return written;
  };

  return {
    scopedAppConfig: scopedDocumentsOf(data.fragments?.items, configNames),
    upsertScopedAppConfig,
  };
};
