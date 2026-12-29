/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/** Hooks over the app config documents of `helper/appConfig` (ADR 0033). */
import type { appConfigPublicQuery } from '../__generated__/appConfigPublicQuery.graphql';
import type {
  appConfigScopedQuery,
  appConfigScopedQuery$variables,
} from '../__generated__/appConfigScopedQuery.graphql';
import {
  applyMyUserConfig,
  applySubKey,
  commitUpdateFragment,
  createScopedFragment,
  loadMyAppConfig,
  MY_QUEUE_KEY,
  myAppConfigState,
  queueKeyOf,
  readCurrentFragments,
  readOf,
  scopedDocumentsOf,
  sendMyUserConfig,
  sendMyUserConfigNow,
  serializeWrite,
  type AppConfigChange,
  type AppConfigDocument,
  type AppConfigDocuments,
  type AppConfigName,
  type AppConfigScope,
  type AppConfigSubKey,
  type MergedAppConfigName,
  type MyAppConfigSetter,
  type MyAppConfigState,
} from '../helper/appConfig';
import { useCurrentDomain } from './index';
import { useAtomValue, useStore } from 'jotai';
import * as _ from 'lodash-es';
import { fetchQuery, useLazyLoadQuery, useRelayEnvironment } from 'react-relay';
import {
  __internal,
  createOperationDescriptor,
  getRequest,
} from 'relay-runtime';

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
  const data = useLazyLoadQuery<appConfigScopedQuery | appConfigPublicQuery>(
    query,
    variables as appConfigScopedQuery$variables,
    {
      fetchPolicy: 'network-only',
    },
  );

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
