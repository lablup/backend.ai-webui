/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ingressTokenFetchIssueMutation } from '../__generated__/ingressTokenFetchIssueMutation.graphql';
import type { ingressTokenFetchPurgeMutation } from '../__generated__/ingressTokenFetchPurgeMutation.graphql';
import { getActAsTarget } from './actAs';
import { getErrorCode } from './forbiddenError';
import { isPermissionDeniedCode } from 'backend.ai-ui';
import { commitMutation, graphql, type IEnvironment } from 'relay-runtime';

// ADR 0077: personal ingress tokens live in this module's memory only.
const TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000;
/** A token this close to its expiry is replaced before it is sent. */
const RENEW_MARGIN_MS = 5 * 60 * 1000;

export interface IngressAccess {
  ingressId: string;
  /** The only origin the token is sent to. */
  origin: string;
}

/** What the user reads when the server forbids the issue. */
export interface IngressTokenMessages {
  forbidden: string;
  /** Running as another user, which the server forbids the same way. */
  actingAs: string;
}

/** The token was not issued; `message` is what the user reads. */
export class IngressTokenError extends Error {
  override name = 'IngressTokenError';
  constructor(
    message: string,
    readonly isForbidden: boolean,
  ) {
    super(message);
  }
}

/**
 * The token access of a deployment address, by the group of the address that is
 * open. `undefined` sends no token: a public address hands `Authorization` to
 * the app, and an address that matches no frontend has an unknown purpose.
 */
export const ingressAccessOf = (
  url: string | null | undefined,
  frontends:
    | ReadonlyArray<{
        ingressId: string;
        url: string | null | undefined;
        ingressGatewayGroupPurpose: string;
        /** The address `url` still is, while it is being replaced. */
        previousAddress:
          { ingressGatewayGroupPurpose: string } | null | undefined;
      }>
    | null
    | undefined,
): IngressAccess | undefined => {
  const frontend = url ? frontends?.find((f) => f.url === url) : undefined;
  const open = frontend?.previousAddress ?? frontend;
  if (
    !url ||
    !frontend ||
    open?.ingressGatewayGroupPurpose !== 'AUTHENTICATED'
  ) {
    return undefined;
  }
  try {
    return { ingressId: frontend.ingressId, origin: new URL(url).origin };
  } catch {
    return undefined;
  }
};

interface IssuedToken {
  id: string;
  token: string;
  renewAt: number;
  environment: IEnvironment;
}

interface TokenEntry {
  issued?: IssuedToken;
  pending?: Promise<IssuedToken>;
}

const entries = new Map<string, TokenEntry>();
// The signed-in client the tokens belong to; another one starts empty.
let owner: unknown;

const issueToken = (
  environment: IEnvironment,
  ingressId: string,
  messages: IngressTokenMessages,
) =>
  new Promise<IssuedToken>((resolve, reject) => {
    const issuedAt = Date.now();
    let token = '';
    const fail = (error: unknown, message: string) => {
      const isForbidden = isPermissionDeniedCode(getErrorCode(error));
      reject(
        new IngressTokenError(
          !isForbidden
            ? message
            : getActAsTarget()
              ? messages.actingAs
              : messages.forbidden,
          isForbidden,
        ),
      );
    };
    commitMutation<ingressTokenFetchIssueMutation>(environment, {
      mutation: graphql`
        mutation ingressTokenFetchIssueMutation(
          $ingressId: UUID!
          $input: CreateIngressAccessTokenInput!
        ) {
          createMyIngressAccessToken(ingressId: $ingressId, input: $input) {
            token
            accessToken {
              fieldId
            }
          }
        }
      `,
      variables: {
        ingressId,
        input: {
          expiresAt: new Date(issuedAt + TOKEN_LIFETIME_MS).toISOString(),
        },
      },
      // The token text must not stay in the Relay store.
      updater: (store) => {
        const payload = store.getRootField('createMyIngressAccessToken');
        token = String(payload?.getValue('token') ?? '');
        payload?.setValue('', 'token');
      },
      onCompleted: (response, errors) => {
        if (errors?.length) {
          fail(errors[0], errors[0].message);
          return;
        }
        resolve({
          id: response.createMyIngressAccessToken.accessToken.fieldId,
          token,
          renewAt: issuedAt + TOKEN_LIFETIME_MS - RENEW_MARGIN_MS,
          environment,
        });
      },
      onError: (error) => {
        const { source } = error as {
          source?: { errors?: Array<{ message?: string }> };
        };
        fail(error, source?.errors?.[0]?.message ?? error.message);
      },
    });
  });

/** Best effort: a failure leaves a token that expires by itself. */
const purgeToken = ({ environment, id }: IssuedToken) => {
  commitMutation<ingressTokenFetchPurgeMutation>(environment, {
    mutation: graphql`
      mutation ingressTokenFetchPurgeMutation($id: UUID!) {
        purgeIngressAccessToken(id: $id) {
          fieldId
        }
      }
    `,
    variables: { id },
    onError: () => {},
  });
};

/** Purges every token issued on this page, without waiting; for logout. */
export const purgeIngressTokens = () => {
  entries.forEach(({ issued }) => {
    if (issued) purgeToken(issued);
  });
  entries.clear();
};

/** The ingress's token; `rejected` is one the app answered 401 to. */
const tokenOf = (
  environment: IEnvironment,
  ingressId: string,
  messages: IngressTokenMessages,
  rejected?: string,
): Promise<IssuedToken> => {
  const client = (globalThis as { backendaiclient?: unknown }).backendaiclient;
  if (owner !== client) {
    entries.clear();
    owner = client;
  }
  const entry = entries.get(ingressId) ?? {};
  entries.set(ingressId, entry);
  if (entry.pending) return entry.pending;
  const current = entry.issued;
  if (current && current.token !== rejected && Date.now() < current.renewAt) {
    return Promise.resolve(current);
  }
  entry.pending = issueToken(environment, ingressId, messages)
    .then((next) => {
      // Logged out while it was issued: not kept.
      if (entries.get(ingressId) !== entry) {
        purgeToken(next);
        return next;
      }
      entry.issued = next;
      if (current) purgeToken(current);
      return next;
    })
    .finally(() => {
      entry.pending = undefined;
    });
  return entry.pending;
};

/**
 * `fetch` that adds the ingress token to requests of `access.origin`, and on a
 * 401 issues a new one and sends the request once more. Without `access` it is
 * `fetch`. A cross-origin redirect drops `Authorization` (Fetch standard).
 */
export const createIngressFetch =
  (
    environment: IEnvironment,
    access: IngressAccess | undefined,
    messages: IngressTokenMessages,
  ): typeof fetch =>
  async (input, init) => {
    const url = input instanceof Request ? input.url : input;
    if (
      !access ||
      new URL(url, window.location.href).origin !== access.origin
    ) {
      return fetch(input, init);
    }
    const send = (token: string) => {
      const headers = new Headers(init?.headers);
      headers.set('Authorization', `Bearer ${token}`);
      return fetch(input, { ...init, headers });
    };
    const issued = await tokenOf(environment, access.ingressId, messages);
    const response = await send(issued.token);
    if (response.status !== 401) return response;
    const next = await tokenOf(
      environment,
      access.ingressId,
      messages,
      issued.token,
    );
    return send(next.token);
  };
