// Backward-compatible namespace (global-stores.ts uses ai.backend.Client pattern)
import { Client } from './client';
import { ClientConfig } from './client-config';

export { Client, PUBLIC_APP_CONFIG_PATH } from './client';
export { ClientConfig } from './client-config';
export type {
  LoginContinueInput,
  LoginFlowError,
  LoginOption,
  LoginSessionSummary,
  LoginStatus,
  LoginStep,
  RedirectStart,
  SessionResources,
  TotpEnrollment,
  requestInfo,
} from './types';
export * from './resources';
export {
  MIN_SUPPORTED_MANAGER_LINE,
  isSupportedManagerVersion,
} from './manager-compat';

const backend = { Client, ClientConfig };
export { backend };
