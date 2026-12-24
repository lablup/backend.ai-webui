/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '.';
import { useBaiSignedRequestWithPromise } from '../helper';
import {
  INITIAL_FETCH_KEY,
  useIntervalValue,
  useSuspenseTanQuery,
  useTanQuery,
  useUpdatableState,
} from 'backend.ai-ui';
import { atom, useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useState, useTransition } from 'react';

/** The `BackendAIWebUI.login.` prefix makes `useLogout` drop it on logout. */
export const LOGIN_SESSION_EXPIRY_STORAGE_KEY =
  'BackendAIWebUI.login.sessionExpiry';

/** The webserver drops a session only after its last second has passed. */
const EXPIRY_GRACE_MS = 1_000;
const RECHECK_MS = 5_000;
/** After the countdown, this many checks in a row without an answer end it. */
const MAX_UNANSWERED_CHECKS = 3;

interface LoginSessionExpiry {
  /** Which login session it belongs to, see `getLoginSessionFingerprint`. */
  session: string;
  /** Epoch milliseconds. */
  expiresAt: number;
}

const loginSessionExpiryState = atom<LoginSessionExpiry | null>(null);

export const isLoginSessionExpiredState = atom(false);

const learnLoginSessionExpiryState = atom(
  null,
  (_get, set, expiry: LoginSessionExpiry) => {
    set(loginSessionExpiryState, expiry);
    set(isLoginSessionExpiredState, false);
  },
);

/** One-way (djb2), so the record is no second copy of the id that signs requests. */
export const getLoginSessionFingerprint = (sessionId?: string | null) => {
  if (!sessionId) return '';
  let hash = 5381;
  for (let i = 0; i < sessionId.length; i++) {
    hash = ((hash << 5) + hash + sessionId.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
};

const parseSharedExpiry = (raw: string | null): LoginSessionExpiry | null => {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<LoginSessionExpiry> | null;
    return typeof value?.session === 'string' &&
      typeof value.expiresAt === 'number'
      ? { session: value.session, expiresAt: value.expiresAt }
      : null;
  } catch {
    return null;
  }
};

/** What a tab of the same login session shared, or null. */
const readSharedExpiry = (session: string): LoginSessionExpiry | null => {
  if (!session) return null;
  try {
    const shared = parseSharedExpiry(
      localStorage.getItem(LOGIN_SESSION_EXPIRY_STORAGE_KEY),
    );
    return shared?.session === session ? shared : null;
  } catch {
    // Storage is blocked: this tab counts on its own.
    return null;
  }
};

/** The next page load then extends the session instead of reading its expiry. */
export const forgetSharedLoginSessionExpiry = () => {
  try {
    localStorage.removeItem(LOGIN_SESSION_EXPIRY_STORAGE_KEY);
  } catch {
    // Storage is blocked.
  }
};

const shareExpiry = (expiry: LoginSessionExpiry) => {
  if (!expiry.session) return;
  try {
    localStorage.setItem(
      LOGIN_SESSION_EXPIRY_STORAGE_KEY,
      JSON.stringify(expiry),
    );
  } catch {
    // Storage is full: a new tab must not start from the older expiry.
    forgetSharedLoginSessionExpiry();
  }
};

/**
 * The expiry of this tab's login session, shared by every tab of that session.
 * A tab ends its session when the server says it is over; the local clock
 * decides when to ask, and decides alone when the server keeps not answering.
 */
export const useLoginSessionExpiration = () => {
  const baiClient = useSuspendedBackendaiClient();
  const request = useBaiSignedRequestWithPromise();
  const session = getLoginSessionFingerprint(baiClient._config._session_id);

  const expiry = useAtomValue(loginSessionExpiryState);
  const learnExpiry = useSetAtom(learnLoginSessionExpiryState);
  const isExpired = useAtomValue(isLoginSessionExpiredState);
  const setIsExpired = useSetAtom(isLoginSessionExpiredState);
  const expiresAt = expiry?.session === session ? expiry.expiresAt : null;

  const [isExtending, startTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useUpdatableState(INITIAL_FETCH_KEY);

  useSuspenseTanQuery({
    queryKey: ['TimeContainerExpires', session, fetchKey],
    queryFn: async () => {
      // The endpoint always extends and nothing else reports the expiry, so a
      // new tab reads what its sibling shared instead of extending again.
      const shared =
        fetchKey === INITIAL_FETCH_KEY ? readSharedExpiry(session) : null;
      if (shared && shared.expiresAt > Date.now()) {
        learnExpiry(shared);
        return true;
      }
      try {
        const { expires } = await request<{ expires?: string }>({
          method: 'POST',
          url: `/server/extend-login-session`,
        });
        const extended = { session, expiresAt: Date.parse(expires ?? '') };
        if (Number.isNaN(extended.expiresAt)) return false;
        learnExpiry(extended);
        shareExpiry(extended);
        return true;
      } catch (error) {
        const { statusCode } = error as { statusCode?: number };
        // A webserver without the endpoint: its GET catch-all answers 405.
        if (statusCode === 404 || statusCode === 405) return false;
        throw error;
      }
    },
    staleTime: 1000,
    // A refetch would extend the session without the user asking for it.
    refetchOnReconnect: false,
  });

  const [sessionChangeCount, setSessionChangeCount] = useState(0);
  useEffect(() => {
    // A renewal between the query above and this listener fires no event here.
    const shared = readSharedExpiry(session);
    if (shared) learnExpiry(shared);

    const handleStorage = (event: StorageEvent) => {
      // A null key is `localStorage.clear()`.
      if (
        event.key !== null &&
        event.key !== LOGIN_SESSION_EXPIRY_STORAGE_KEY
      ) {
        return;
      }
      // Not `event.newValue`: when two tabs write at once, the last write counts.
      const current = readSharedExpiry(session);
      if (current) {
        learnExpiry(current);
      } else {
        // Another tab logged out or signed in: this session may be over.
        setSessionChangeCount((count) => count + 1);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [session, learnExpiry]);

  const isCountdownOver = useIntervalValue(
    () => expiresAt !== null && expiresAt + EXPIRY_GRACE_MS <= Date.now(),
    1000,
    String(expiresAt),
  );

  useTanQuery({
    queryKey: [
      'LoginSessionCheck',
      session,
      expiresAt,
      isCountdownOver,
      sessionChangeCount,
    ],
    /** Resolves to how many checks in a row got no answer. */
    queryFn: async ({ client, queryKey, signal }) => {
      const shared = readSharedExpiry(session);
      if (isCountdownOver && shared && shared.expiresAt > Date.now()) {
        learnExpiry(shared);
        return 0;
      }
      const answer = await request<{ authenticated?: boolean } | null>({
        method: 'POST',
        url: `/server/login-check`,
      }).catch(() => null);
      if (answer?.authenticated === true) return 0;

      const unanswered = (client.getQueryData<number>(queryKey) ?? 0) + 1;
      const isOver =
        answer?.authenticated === false ||
        (isCountdownOver && unanswered >= MAX_UNANSWERED_CHECKS);
      if (isOver && !signal.aborted) setIsExpired(true);
      return unanswered;
    },
    enabled: isCountdownOver || sessionChangeCount > 0,
    refetchInterval: ({ state }) =>
      isCountdownOver || state.data ? RECHECK_MS : false,
    refetchIntervalInBackground: true,
    // Offline is one more way to get no answer; a paused query would never end.
    networkMode: 'always',
  });

  return {
    /** Epoch milliseconds, or null when the server cannot extend a session. */
    expiresAt,
    isExpired,
    isExtending,
    extend: () => startTransition(() => updateFetchKey()),
  };
};
