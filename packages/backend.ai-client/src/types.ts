/*
Backend.AI API Library / SDK for Node.JS / Javascript ESModule
==============================================================

(C) Copyright 2016-2026 Lablup Inc.
Licensed under LGPL-3.0-or-later
*/

export interface SessionResources {
  group_name?: string;
  domain?: string;
  /** The project by id; never together with `group_name`. */
  project_id?: string;
  type?: 'interactive' | 'batch' | 'inference' | 'system';
  cluster_mode: 'single-node' | 'multi-node';
  cluster_size: number;
  maxWaitSeconds: number;
  starts_at?: string;
  startupCommand?: string;
  bootstrap_script?: string;
  owner_access_key?: string;
  reuseIfExists?: boolean;
  /** Free-form session tag (Backend.AI session `tag` attribute). */
  tag?: string;
  dependencies?: string[];
  config?: {
    resources?: {
      cpu: number;
      mem: string;
      [key: string]: number | string;
    };
    resource_opts?: {
      shmem?: string;
      allow_fractional_resource_fragmentation?: boolean;
    };
    mounts?: string[];
    mount_ids?: string[];
    mount_map?: {
      [key: string]: string;
    };
    mount_id_map?: {
      [key: string]: string;
    };
    /**
     * Per-mount overrides keyed by vfolder id. `subpath` names the folder
     * inside the vfolder to mount as the source; absent or `.` = its root.
     */
    mount_options?: {
      [key: string]: { permission?: string; subpath?: string };
    };
    environ?: {
      [key: string]: string;
    };
    scaling_group?: string;
    preopen_ports?: number[];
    agent_list?: string[];
  };
}

/**
 * Body shapes accepted by `Client.newSignedRequest()` / `newPublicRequest()`.
 * The serializer treats `null`/`undefined` as an empty body, passes a
 * `FormData` instance through unchanged (multipart), and JSON-stringifies
 * everything else. Therefore the supported shapes are restricted to:
 *
 * - `null` / `undefined` — GET or empty body.
 * - `FormData` — multipart upload (e.g. VFolder upload).
 * - `Record<string, unknown>` — any JSON-serializable object.
 *
 * Pre-serialized strings and binary payloads (`Uint8Array`) are NOT
 * passed through as-is — they would be JSON-stringified, which is
 * almost certainly not the caller's intent. Use `FormData` for binary.
 */
export type RequestBody = Record<string, unknown> | FormData | null | undefined;

/**
 * Description of an HTTP request after the Client has serialized the body
 * (either via JSON.stringify or by accepting a FormData / Uint8Array as-is).
 * `body` must already be a `BodyInit` so that `fetch(rqst.uri, rqst)` is
 * legal — higher-level method parameters should use `RequestBody` instead
 * and let `newSignedRequest` perform the serialization.
 */
export type requestInfo = {
  method: string;
  headers: Headers;
  mode?: RequestMode | undefined;
  body?: BodyInit | null;
  cache?: RequestCache | undefined;
  uri: string;
  credentials?: RequestCredentials | undefined;
  signal?: AbortController['signal'] | undefined;
};

/**
 * Numeric sentinel values for `Client.ERR_*` static constants.
 * Must stay in lockstep with the values written in `client.ts`.
 */
export type ErrorTypeCode = 0 | 1 | 2 | 3 | 4 | 99;

/**
 * The error object shape thrown by `Client._wrapWithPromise` when a request
 * fails (network error, non-2xx response, abort, timeout). Catch sites
 * (across `react/src` and `packages/backend.ai-ui/src`) typically read
 * `type`, `title`, `description`, `status`, `message`.
 */
export interface WrappedError {
  type: string;
  title?: string;
  description?: string;
  status?: number;
  statusText?: string;
  message?: string;
  // Some throw sites also forward the original Response body for inspection.
  [extra: string]: unknown;
}

/** `status` of a `LoginStep`: `authenticated` ends the login, the others ask for input. */
export type LoginStatus =
  | 'authenticated'
  | 'second_factor_required'
  | 'second_factor_setup_required'
  | 'input_required'
  | 'password_change_required'
  | 'link_required'
  | 'session_limit';

/** A login session of the user, listed by the `session_limit` step. */
export interface LoginSessionSummary {
  id: string;
  client_type: string | null;
  client_ip: string | null;
  created_at: string;
  last_accessed_at: string | null;
}

/** A TOTP key to enroll. */
export interface TotpEnrollment {
  secret: string;
  uri: string;
}

/** The answer to every login request (`/api/v2/auth/login`, `login/continue`, `login/state`). */
export interface LoginStep {
  status: LoginStatus;
  challenge: string | null;
  expires_at: string | null;
  fields?: Array<{ name: string; label: string; secret: boolean }>;
  link?: { issuer: string; account_name: string | null } | null;
  prompt?: string | null;
  sessions?: LoginSessionSummary[];
  totp?: TotpEnrollment | null;
}

/** The input of `login/continue`; the status of the step says which field is read. */
export interface LoginContinueInput {
  challenge: string;
  code?: string;
  confirm_link?: boolean;
  end_session_ids?: string[];
  inputs?: Record<string, string>;
  new_password?: string;
}

/** A login method instance of `/api/v2/auth/login-options`. */
export interface LoginOption {
  slug: string;
  name: string;
  form: 'credential' | 'redirect';
  username_label: string | null;
  password_label: string | null;
}

/** Where the browser goes to log in at the IdP: exactly one of the two is set. */
export interface RedirectStart {
  redirect_url: string | null;
  post_form: { action: string; fields: Record<string, string> } | null;
}

/**
 * What `Client.login` and `Client.continueLogin` throw while a login still
 * needs the user, or when it is refused. `data.type` is one of:
 * `auth-failed`, `login-rejected`, `login-session-limit`, `login-blocked`,
 * `bad-gateway`, `invalid-totp`,
 * `require-totp-authentication`, `require-totp-registration`,
 * `password-expired`, `active-login-session-exists`, `unsupported-login-step`.
 */
export interface LoginFlowError {
  isLoginError: true;
  title?: string;
  message?: string;
  data: {
    type: string;
    title?: string;
    details?: string;
    challenge?: string;
    totp_key?: string;
    totp_uri?: string;
    sessions?: LoginSessionSummary[];
    status?: LoginStatus;
  };
}

/**
 * Feature-flag map read by `Client.supports`. Nothing populates it: manager
 * version gates live at the call site (`isManagerVersionCompatibleWith`, ADR 0010).
 */
export type FeatureSet = Record<string, boolean>;

/**
 * Variables object passed as the `variables` field of a GraphQL request.
 * Values can be any JSON-serializable shape.
 */
export type GraphQLVariables = Record<string, unknown>;

/**
 * Standard GraphQL response envelope returned by `/admin/gql`. The shape
 * is unchanged between Backend.AI manager versions.
 */
export interface GraphQLResponse<TData = unknown> {
  data: TData;
  errors?: Array<{
    message: string;
    path?: Array<string | number>;
    locations?: Array<{ line: number; column: number }>;
    extensions?: Record<string, unknown>;
  }>;
}
