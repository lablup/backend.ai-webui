/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RelayEnvironment } from '../RelayEnvironment';
import { appConfigCreateMutation } from '../__generated__/appConfigCreateMutation.graphql';
import { appConfigLoadQuery } from '../__generated__/appConfigLoadQuery.graphql';
import type { appConfigMyUserQuery } from '../__generated__/appConfigMyUserQuery.graphql';
import { appConfigPublicCreateMutation } from '../__generated__/appConfigPublicCreateMutation.graphql';
import {
  appConfigScopedQuery,
  appConfigScopedQuery$data,
  appConfigScopedQuery$variables,
} from '../__generated__/appConfigScopedQuery.graphql';
import { appConfigUpdateMutation } from '../__generated__/appConfigUpdateMutation.graphql';
import { atom, createStore } from 'jotai';
import * as _ from 'lodash-es';
import { commitMutation, fetchQuery, graphql } from 'react-relay';
import {
  __internal,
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
  query appConfigLoadQuery($input: GetAppConfigsInput!) {
    myAppConfigs(input: $input) {
      items {
        name
        settings
      }
    }
  }
`;

const myUserQuery = graphql`
  query appConfigMyUserQuery {
    myUser {
      id
      entityId
    }
  }
`;

const scopedQuery = graphql`
  query appConfigScopedQuery($scope: AppConfigFragmentScope!, $limit: Int!) {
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
  query appConfigPublicQuery($limit: Int!) {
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
  mutation appConfigCreateMutation($input: CreateAppConfigFragmentInput!) {
    createAppConfigFragment(input: $input) {
      id
      entityId
      name
      settings
    }
  }
`;

const publicCreateMutation = graphql`
  mutation appConfigPublicCreateMutation(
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
  mutation appConfigUpdateMutation(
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

export const commitUpdateFragment = (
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
    commitMutation<appConfigUpdateMutation>(environment, {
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
  input: appConfigCreateMutation['variables']['input'],
) =>
  new Promise<string>((resolve, reject) => {
    commitMutation<appConfigCreateMutation>(environment, {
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
  input: appConfigPublicCreateMutation['variables']['input'],
) =>
  new Promise<void>((resolve, reject) => {
    commitMutation<appConfigPublicCreateMutation>(environment, {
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

export const applySubKey = (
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
export const MY_QUEUE_KEY = 'USER:me';

export const serializeWrite = <T>(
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
  const data = await fetchQuery<appConfigLoadQuery>(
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
  const user = await fetchQuery<appConfigMyUserQuery>(
    environment,
    myUserQuery,
    {},
    { fetchPolicy: 'store-or-network' },
  ).toPromise();
  if (!user) throw new Error('The signed-in user could not be read');
  const userId = user.myUser.entityId;
  const read = await fetchQuery<appConfigScopedQuery>(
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
export const sendMyUserConfigNow = async (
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

export const queueKeyOf = (scope: AppConfigScope) =>
  scope.type === 'public' ? 'PUBLIC:' : `${scope.type}:${scope.id}`;

type ScopedFragments = NonNullable<
  appConfigScopedQuery$data['fragments']
>['items'];

/** The read of one scope: the public scope has its own root field, with the same answer. */
export const readOf = (scope: AppConfigScope) =>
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
export const scopedDocumentsOf = (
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
export const readCurrentFragments = async (
  environment: IEnvironment,
  operation: OperationDescriptor,
): Promise<appConfigScopedQuery$data> => {
  await __internal
    .getPromiseForActiveRequest(environment, operation.request)
    ?.catch(() => undefined);
  const snapshot = environment.lookup(operation.fragment);
  if (!snapshot.isMissingData) {
    return snapshot.data as appConfigScopedQuery$data;
  }
  return fetchQuery<appConfigScopedQuery>(
    environment,
    operation.request.node,
    operation.request.variables as appConfigScopedQuery$variables,
    { fetchPolicy: 'network-only' },
  ).toPromise() as Promise<appConfigScopedQuery$data>;
};

export const createScopedFragment = (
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
