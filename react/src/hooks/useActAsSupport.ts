/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getActAsTarget } from '../helper/actAs';
import { fetchActAsSupport } from '../helper/actAsRefusal';
import { useSuspendedBackendaiClient } from './index';
import { useTanQuery } from './reactQueryAlias';

const clientIds = new WeakMap<object, number>();
let lastClientId = 0;
const getClientId = (client: object) => {
  if (!clientIds.has(client)) clientIds.set(client, ++lastClientId);
  return clientIds.get(client);
};

/**
 * Whether to offer "use as this user": false until the server showed that it
 * reads the header. Asked only for a superadmin outside an act-as tab, and once
 * per client; only a request without an answer is asked again, on the next mount.
 */
export const useActAsSupport = (isSuperAdmin: boolean): boolean => {
  'use memo';
  const client = useSuspendedBackendaiClient();
  const isEnabled = isSuperAdmin && !getActAsTarget();
  const { data } = useTanQuery({
    queryKey: ['actAsSupport', getClientId(client)],
    queryFn: () => fetchActAsSupport(client),
    enabled: isEnabled,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  return isEnabled && data === true;
};
