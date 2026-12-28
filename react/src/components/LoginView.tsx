/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * LoginView - React implementation of the Backend.AI login component.
 *
 * Supports SESSION and API connection modes, OTP/TOTP flows,
 * endpoint configuration, and integrates with existing React child components.
 *
 * Config is fetched and parsed entirely within React via useInitializeConfig.
 * Login flow orchestration (auto-logout, tab counting, initial login) is
 * handled by the useLoginOrchestration hook, replacing the Lit shell's
 * firstUpdated() logic.
 */
// to-astryx ticket 04: this screen's `App.useApp()` is served by the Astryx
// app-shim (message → Toast, modal.confirm → AlertDialog) instead of antd.
import { App } from '../app-shim';
// The Form ENGINE is self-hosted (ticket 34, live again since ticket 35), so
// nothing on this screen touches antd's form runtime. Everything else antd
// used to supply here is gone:
//   - `App as AntdApp` — the ticket-11 survivor, kept because SignupModal
//     still read antd's App context. SignupModal is Astryx now (its
//     `App.useApp()` is the app-shim), so the nested provider goes.
//   - `ConfigProvider` — it existed ONLY to raise antd Message's
//     `zIndexPopup` above the block panel. This screen's `App.useApp()` is
//     served by the Astryx app-shim (see the header comment), so no antd
//     Message is rendered here at all and the override was already dead.
import { Form } from '../form-engine';
import { extractErrorType } from '../helper';
import { getActAsTarget } from '../helper/actAs';
import {
  devApiEndpointOverride,
  devEmailOverride,
  devPasswordOverride,
} from '../helper/devLoginOverrides';
import {
  LoginBootstrapIncompleteError,
  SessionAuthFailureError,
  probeLoginSession,
  refusalDetail,
  type LoginBootstrap,
} from '../helper/loginBootstrap';
import {
  getDefaultLoginConfig,
  type LoginConfigState,
} from '../helper/loginConfig';
import { isCredentialMismatchLoginError } from '../helper/loginErrorType';
import {
  LoginProbeCancelledError,
  UnsupportedManagerVersionError,
  connectViaGQL,
  createBackendAIClient,
  escapeLoginProbe,
  loadConfigFromWebServer,
  loginWithOpenID,
  loginWithSAML,
  probeManager,
} from '../helper/loginSessionAuth';
import { resolvePluginScriptUrl } from '../helper/pluginPath';
import { resolveInitialLanguage } from '../helper/resolveInitialLanguage';
import {
  clearUnconfirmedLogout,
  isLogoutUnconfirmed,
  markLogoutUnconfirmed,
} from '../helper/unconfirmedLogout';
import { useElectronEndpointStep } from '../hooks/useElectronEndpointStep';
import { useLoginOrchestration } from '../hooks/useLoginOrchestration';
import { forgetSTokenLogin } from '../hooks/useSToken';
import {
  useInitializeConfig,
  useConfigRefreshPageEffect,
  loginPluginState,
  loginConfigState,
} from '../hooks/useWebUIConfig';
import { pluginApiEndpointState } from '../hooks/useWebUIPluginState';
import { preloadAfterSignIn } from '../preload';
import { jotaiStore } from './DefaultProviders';
import LoginEndpointStep from './LoginEndpointStep';
import LoginFormPanel, { type EndpointHistoryEntry } from './LoginFormPanel';
import { Button } from '@lablup/ui-common/Button';
import { Spinner } from '@lablup/ui-common/Spinner';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIAlert,
  BAIButton,
  BAIFlex,
  BAIMetadataList,
  BAIMetadataListItem,
  BAIModal,
  useBAILogger,
} from 'backend.ai-ui';
import i18n from 'i18next';
import { useAtomValue, useSetAtom } from 'jotai';
import { CircleAlert } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import React, {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

type ConnectionMode = 'SESSION' | 'API';

// Only echo code-shaped `bai_error` values, so a crafted link cannot put prose in the banner.
const DISPLAYABLE_OPENID_ERROR_CODE = /^[A-Za-z0-9_-]{1,64}$/;

const STORED_API_ENDPOINT_KEY = 'backendaiwebui.api_endpoint';
// Electron: the webserver the endpoint step confirmed. API-mode sign-in stores a
// manager in STORED_API_ENDPOINT_KEY, which serves no config.toml to confirm.
const STORED_SERVER_ENDPOINT_KEY = 'backendaiwebui.electron_server_endpoint';
const readStored = (key: string) =>
  (localStorage.getItem(key) ?? '').replace(/^"+|"+$/g, '');

// Logged-out: turn the splash into the login backdrop (keep the weave +
// version/copyright metadata, hide the loader); the login modals render above
// it. Older index.html shells without __enterLoginBackdrop get full dismissal.
function enterLoginBackdrop() {
  const splashApi = globalThis as unknown as {
    __enterLoginBackdrop?: () => void;
    __dismissSplash?: () => void;
  };
  if (typeof splashApi.__enterLoginBackdrop === 'function') {
    splashApi.__enterLoginBackdrop();
  } else {
    splashApi.__dismissSplash?.();
  }
}

const LoginView: React.FC<{
  /**
   * When true, delays closing the login panel until MainLayout signals
   * readiness (`main-layout-ready` event) to prevent a blank screen flash.
   * Set to false for routes without MainLayout (e.g. /interactive-login).
   * @default true
   */
  waitForMainLayout?: boolean;
}> = ({ waitForMainLayout = true }) => {
  'use memo';

  const { t } = useTranslation();
  const { modal } = App.useApp();
  const { logger } = useBAILogger();

  // Initialize config from config.toml (replaces Lit shell's _parseConfig + loadConfig)
  const {
    isLoaded: isConfigLoaded,
    loginConfig: atomLoginConfig,
    loadConfig,
  } = useInitializeConfig();

  // Set up proxy URL on backend client when connected
  useConfigRefreshPageEffect();

  // Login plugin name from config
  const loginPlugin = useAtomValue(loginPluginState);
  const setPluginApiEndpoint = useSetAtom(pluginApiEndpointState);

  // State
  const [loginConfig, setLoginConfig] = useState<LoginConfigState>(() =>
    getDefaultLoginConfig(),
  );
  const [connectionMode, setConnectionMode] =
    useState<ConnectionMode>('SESSION');
  const [apiEndpoint, setApiEndpoint] = useState(() => {
    // A stored endpoint means a session may be live against that backend, so
    // it wins over the dev override: silent re-login then reconnects to the
    // *actual* session server instead of bouncing to the login screen when
    // VITE_DEFAULT_API_ENDPOINT points elsewhere. The override only fills the
    // field here when nothing is stored (a genuinely fresh login) — it is never
    // re-applied after mount, so it can't clobber an endpoint the user types by
    // hand. A dev-only banner (`DevApiEndpointMismatchAlert`) surfaces any
    // mismatch once inside the app so multi-server testing doesn't get confusing.
    const stored = localStorage.getItem(STORED_API_ENDPOINT_KEY);
    const storedEndpoint = stored ? stored.replace(/^"+|"+$/g, '') : '';
    return storedEndpoint || devApiEndpointOverride || '';
  });
  const [serverEndpoint, setServerEndpoint] = useState(
    () => readStored(STORED_SERVER_ENDPOINT_KEY) || apiEndpoint,
  );
  const [otpRequired, setOtpRequired] = useState(false);
  const [needsOtpRegistration, setNeedsOtpRegistration] = useState(false);
  const [totpRegistrationToken, setTotpRegistrationToken] = useState('');
  const [needToResetPassword, setNeedToResetPassword] = useState(false);
  // Use useRef instead of useState to avoid exposing plaintext credentials
  // in React DevTools and to prevent unnecessary re-renders.
  const expiredCredentialsRef = useRef<{
    username: string;
    password: string;
  } | null>(null);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [signupPreloadedToken, setSignupPreloadedToken] = useState<
    string | undefined
  >();
  const [isLoginPanelOpen, setIsLoginPanelOpen] = useState(false);
  const [isBlockPanelOpen, setIsBlockPanelOpen] = useState(false);
  const [blockMessage, setBlockMessage] = useState('');
  const [blockType, setBlockType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // The session is live but the manager could not return the user; the login
  // form would only get "already logged in" back, so offer retry / log out.
  const [sessionLoadError, setSessionLoadError] = useState<string | null>(null);
  const [isSessionLogoutFailed, setIsSessionLogoutFailed] = useState(false);
  const [unsupportedManager, setUnsupportedManager] =
    useState<UnsupportedManagerVersionError | null>(null);
  // A silent login could not reach the manager, so whether the session is
  // live is unknown; offer retry instead of a login form that looks logged out.
  const [serverUnreachableRetry, setServerUnreachableRetry] = useState<
    (() => Promise<void>) | null
  >(null);
  const [loginError, setLoginError] = useState<{
    message: string;
    description?: string;
  } | null>(null);
  const [, setOpenIDLoginErrorParam] = useQueryState(
    'bai_error',
    parseAsString,
  );
  const [endpoints, setEndpoints] = useState<string[]>(() => {
    return (globalThis as any).backendaioptions?.get('endpoints', []) ?? [];
  });
  const [dismissedEnvEndpoints, setDismissedEnvEndpoints] = useState<string[]>(
    () =>
      (globalThis as any).backendaioptions?.get(
        'dismissed_env_endpoints',
        [],
      ) ?? [],
  );
  const [showEndpointInput, setShowEndpointInput] = useState(true);
  const [isEndpointDisabled, setIsEndpointDisabled] = useState(false);

  const [form] = Form.useForm();
  // A config.toml that pins apiEndpoint keeps it fixed: no endpoint step and
  // no "Change endpoint". Without one, the web asks for the server first, as
  // Electron does; it waits for the file so a pinned page never flashes it.
  const isEndpointPinned =
    isConfigLoaded &&
    !!atomLoginConfig?.api_endpoint &&
    !devApiEndpointOverride;
  const usesEndpointStep = (globalThis as Record<string, unknown>).isElectron
    ? !isEndpointPinned
    : isConfigLoaded && !isEndpointPinned;
  const endpointStep = useElectronEndpointStep({
    isEnabled: usesEndpointStep,
    isPanelOpen: isLoginPanelOpen,
    storedEndpoint: serverEndpoint,
    onConfirmed: (endpoint) => {
      setServerEndpoint(endpoint);
      localStorage.setItem(STORED_SERVER_ENDPOINT_KEY, endpoint);
      // Keep the manager an API-mode sign-in last used for the manager field.
      const lastSignIn = readStored(STORED_API_ENDPOINT_KEY);
      const signInEndpoint =
        connectionMode === 'API' && lastSignIn ? lastSignIn : endpoint;
      setApiEndpoint(signInEndpoint);
      form.setFieldValue('api_endpoint', signInEndpoint);
      localStorage.setItem(STORED_API_ENDPOINT_KEY, signInEndpoint);
    },
  });
  const endpointStepErrorMessage = {
    invalidUrl: t('login.EndpointStartWith'),
    unreachable: t('login.EndpointUnreachable'),
    noConfig: t('login.EndpointNoConfig'),
  };
  const clientRef =
    useRef<ReturnType<typeof createBackendAIClient>['client']>(null);
  const configRef = useRef<LoginConfigState>(loginConfig);
  const blockTimerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const connectUsingSessionRef =
    useRef<(showError?: boolean, endpointOverride?: string) => Promise<void>>(
      null,
    );
  // Remembers that the user approved force-login (concurrent session override).
  // Persists across retries (e.g., TOTP expiration after force approval) so
  // the next login attempt automatically includes force=true.
  // Reset when credentials or endpoint change to prevent unintended force-login
  // against a different user/endpoint.
  const forceLoginApprovedRef = useRef(false);
  // One-shot: marks the automatic login fired right after a forced password change.
  const reloginAfterPasswordChangeRef = useRef(false);
  // A session the orchestrator's check already bootstrapped; the silent
  // login that follows connects with it instead of probing again.
  const probedSessionRef = useRef<{
    endpoint: string;
    client: ReturnType<typeof createBackendAIClient>['client'];
    bootstrap: LoginBootstrap;
  } | null>(null);
  // Dev-only Backspace bumps this to cancel the login in flight; each step compares
  // the value it started with after every await and drops a stale result.
  const loginAttemptRef = useRef(0);

  // Reset force-login approval when credentials or endpoint change
  const watchedUserId = Form.useWatch('user_id', form);
  const watchedPassword = Form.useWatch('password', form);
  useEffect(() => {
    forceLoginApprovedRef.current = false;
  }, [apiEndpoint, watchedUserId, watchedPassword]);

  // Trigger config loading on mount
  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const [appliedLoginConfig, setAppliedLoginConfig] = useState<
    typeof atomLoginConfig | null
  >(null);
  if (
    isConfigLoaded &&
    atomLoginConfig &&
    appliedLoginConfig !== atomLoginConfig
  ) {
    setAppliedLoginConfig(atomLoginConfig);

    const newCfg = atomLoginConfig;
    setLoginConfig(newCfg);
    setConnectionMode(newCfg.connection_mode);
    // An already-resolved endpoint (a stored session's server, kept in `prev`)
    // wins so a dev override never clobbers the backend a live session targets
    // — that would re-introduce the login-screen bounce. Fall back to the
    // config.toml value, then the dev override as a last-resort pre-fill for a
    // fresh login.
    setApiEndpoint(
      (prev) => prev || newCfg.api_endpoint || devApiEndpointOverride || '',
    );

    // Handle endpoint visibility
    if (newCfg.api_endpoint === '' || devApiEndpointOverride) {
      setShowEndpointInput(true);
      setIsEndpointDisabled(false);
    } else {
      setShowEndpointInput(false);
      setIsEndpointDisabled(true);
    }
  }

  // Load the login plugin once config is ready; it is served from
  // `/dist/plugins/` like page plugins, never bundled.
  useEffect(() => {
    if (!isConfigLoaded || !loginPlugin) return;

    const pluginUrl = resolvePluginScriptUrl(loginPlugin, apiEndpoint);
    if (!pluginUrl) return;

    // `@vite-ignore` opts out of Vite's static analysis. The URL is an
    // absolute path (no relative `..` traversal), so esbuild's
    // optimizeDeps scanner does not treat it as a module specifier.
    import(/* @vite-ignore */ pluginUrl).catch(() => {
      setLoginError({ message: t('error.LoginPluginLoadFailed') });
    });
  }, [isConfigLoaded, loginPlugin, apiEndpoint, t]);

  // Keep configRef in sync
  useEffect(() => {
    configRef.current = loginConfig;
  }, [loginConfig]);

  // FR-3562: a configured `apiEndpoint` is a webserver (it renders its own
  // origin into `config.toml`), and a webserver cannot serve API-mode sign-in.
  // Derived, never stored: a config refresh re-applies the configured mode at
  // any time, so a value pinned once here would be silently reverted.
  // Electron also signs in by session unless the confirmed server allows API
  // sign-in, so a mode stored from an earlier version cannot strand the user.
  const isApiSigninBlocked =
    !!loginConfig.api_endpoint ||
    (usesEndpointStep && !loginConfig.change_signin_support);
  const effectiveConnectionMode: ConnectionMode = isApiSigninBlocked
    ? 'SESSION'
    : connectionMode;

  // Sync apiEndpoint state changes to the form field.
  // Ant Design's initialValues only applies on first render, so subsequent
  // state updates (from config loading, localStorage restoration, etc.)
  // must be explicitly synced to the form.
  useEffect(() => {
    if (apiEndpoint) {
      form.setFieldsValue({ api_endpoint: apiEndpoint });
    }
  }, [apiEndpoint, form]);

  // Dev-only: pre-fill SESSION credentials from VITE_DEFAULT_EMAIL /
  // VITE_DEFAULT_PASSWORD so local dev sessions log in without retyping test
  // credentials. Runs once on mount; both overrides are `undefined` in
  // production builds, so this is a no-op there.
  useEffect(() => {
    if (devEmailOverride) form.setFieldsValue({ user_id: devEmailOverride });
    if (devPasswordOverride)
      form.setFieldsValue({ password: devPasswordOverride });
    // Mount-only: the override constants are build-time frozen, so no deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Language initialization: bridge selected_language -> general.language
  // (replaces Lit shell's connectedCallback language setup).
  //
  // Shares its supported-language list and detection logic with i18n init
  // in `DefaultProviders.tsx` via `resolveInitialLanguage`, so the login
  // screen renders in the browser's language on first paint even when no
  // value has been persisted yet (incognito / first-visit).
  useEffect(() => {
    // `selected_language` is the "user explicitly chose this" signal that
    // overrides browser detection. If it isn't an explicit supported
    // choice, fall back to browser detection via the shared helper.
    const selectedLang = (globalThis as any).backendaioptions?.get(
      'selected_language',
    );
    const lang = resolveInitialLanguage(selectedLang);

    (globalThis as any).backendaioptions.set('language', lang, 'general');

    // Defensive sync: i18n was already initialized with the same resolver
    // in DefaultProviders.tsx, so this usually matches. Trigger a switch
    // only when it doesn't (e.g. a stored explicit choice was added between
    // init and mount).
    if (i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  }, []);

  const notification = useCallback((text: string, detail?: string) => {
    setLoginError({ message: text, description: detail });
  }, []);

  const open = useCallback(() => {
    // Cancel any pending block timer so the block modal doesn't overlay
    // the login panel (and any error notifications) after a login failure.
    if (blockTimerRef.current) {
      clearTimeout(blockTimerRef.current);
      blockTimerRef.current = null;
    }
    setIsLoginPanelOpen(true);
    setIsBlockPanelOpen(false);
    setServerUnreachableRetry(null);
    enterLoginBackdrop();

    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get('token');
    if (
      loginConfig.signup_support &&
      apiEndpoint !== '' &&
      tokenParam !== undefined &&
      tokenParam !== null
    ) {
      setSignupPreloadedToken(tokenParam);
      setShowSignupModal(true);
    }

    // The manager's OpenID plugin reports a failed login as `?bai_error=`;
    // drop it once shown so a reload does not repeat the message.
    const openIDLoginError = urlParams.get('bai_error')?.trim();
    if (openIDLoginError !== undefined) {
      const descriptions: Record<string, string> = {
        'openid-access-denied': t('login.singleSignOn.OpenIDAccessDenied'),
        'invalid-openid-session': t('login.singleSignOn.OpenIDSessionInvalid'),
        'openid-not-authenticated': t(
          'login.singleSignOn.OpenIDNotAuthenticated',
        ),
        'openid-group-not-allowed': t(
          'login.singleSignOn.OpenIDGroupNotAllowed',
        ),
        'openid-domain-not-found': t('login.singleSignOn.OpenIDDomainNotFound'),
        'openid-provider-misconfigured': t(
          'login.singleSignOn.OpenIDProviderMisconfigured',
        ),
        'openid-provider-unavailable': t(
          'login.singleSignOn.OpenIDProviderUnavailable',
        ),
        'internal-server-error': t(
          'login.singleSignOn.OpenIDInternalServerError',
        ),
      };
      setLoginError({
        message: t('login.singleSignOn.LoginWithRealmFailed', {
          realmName: loginConfig.ssoRealmName || 'OpenID',
        }),
        description: Object.hasOwn(descriptions, openIDLoginError)
          ? descriptions[openIDLoginError]
          : DISPLAYABLE_OPENID_ERROR_CODE.test(openIDLoginError)
            ? t('login.singleSignOn.OpenIDUnknownErrorWithCode', {
                code: openIDLoginError,
              })
            : t('login.singleSignOn.OpenIDUnknownError'),
      });
      setOpenIDLoginErrorParam(null);
    }
  }, [
    loginConfig.signup_support,
    loginConfig.ssoRealmName,
    apiEndpoint,
    setOpenIDLoginErrorParam,
    t,
  ]);

  const close = useCallback(() => {
    // Cancel any pending block timer so a delayed timer from block()
    // doesn't re-open the block panel after a successful login.
    if (blockTimerRef.current) {
      clearTimeout(blockTimerRef.current);
      blockTimerRef.current = null;
    }
    setIsLoginPanelOpen(false);
    setIsBlockPanelOpen(false);
    setServerUnreachableRetry(null);
    setLoginError(null);
  }, []);

  const block = useCallback((message = '', type = '') => {
    setBlockMessage(message);
    setBlockType(type);

    // Clear any existing block timer to prevent a stale timer from firing.
    if (blockTimerRef.current) {
      clearTimeout(blockTimerRef.current);
    }

    blockTimerRef.current = setTimeout(() => {
      blockTimerRef.current = null;
      // Use the functional updater pattern to read the current isLoginPanelOpen
      // value at callback time, avoiding the stale closure that previously caused
      // the block modal to overlay error notifications after a login failure.
      setIsLoginPanelOpen((currentIsLoginPanelOpen) => {
        if (!currentIsLoginPanelOpen) {
          setIsBlockPanelOpen(true);
        }
        // Return unchanged value — this is a read-only check, not a state change.
        return currentIsLoginPanelOpen;
      });
    }, 2000);
  }, []);

  const showSessionLoadError = (err: LoginBootstrapIncompleteError) => {
    if (blockTimerRef.current) {
      clearTimeout(blockTimerRef.current);
      blockTimerRef.current = null;
    }
    setIsBlockPanelOpen(false);
    setIsLoginPanelOpen(false);
    setIsLoading(false);
    setIsSessionLogoutFailed(false);
    setServerUnreachableRetry(null);
    setSessionLoadError(err.message);
  };

  const showServerUnreachable = (retry: () => Promise<void>) => {
    if (blockTimerRef.current) {
      clearTimeout(blockTimerRef.current);
      blockTimerRef.current = null;
    }
    setIsBlockPanelOpen(false);
    setIsLoginPanelOpen(false);
    setIsLoading(false);
    enterLoginBackdrop();
    setServerUnreachableRetry(() => retry);
  };

  const showUnsupportedManager = (err: UnsupportedManagerVersionError) => {
    if (blockTimerRef.current) {
      clearTimeout(blockTimerRef.current);
      blockTimerRef.current = null;
    }
    setIsBlockPanelOpen(false);
    setIsLoginPanelOpen(false);
    setIsLoading(false);
    setServerUnreachableRetry(null);
    setSessionLoadError(null);
    enterLoginBackdrop();
    setUnsupportedManager(err);
  };

  const clearSavedLoginInfo = useCallback(() => {
    localStorage.removeItem('backendaiwebui.login.api_key');
    localStorage.removeItem('backendaiwebui.login.secret_key');
    localStorage.removeItem('backendaiwebui.login.user_id');
    localStorage.removeItem('backendaiwebui.login.password');
  }, []);

  // Shared post-connection setup used by both the regular session login
  // (doGQLConnect) and the sToken SSO path. Keeps the two flows consistent:
  // saved-credentials cleanup, panel close, connected-event dispatch, and
  // endpoint persistence.
  const postConnectSetup = useCallback(
    (client: ReturnType<typeof createBackendAIClient>['client']) => {
      const event = new CustomEvent('backend-ai-connected', {
        detail: client,
      });
      document.dispatchEvent(event);
      // Delay closing the login panel until MainLayout has rendered to avoid
      // a blank screen flash between the login modal and the main UI.
      // Routes without MainLayout (e.g. /interactive-login) pass
      // waitForMainLayout={false} so the panel closes immediately.
      if (!waitForMainLayout || (globalThis as any).__mainLayoutReady) {
        close();
      } else {
        document.addEventListener('main-layout-ready', () => close(), {
          once: true,
        });
      }
      forceLoginApprovedRef.current = false;
      clearSavedLoginInfo();
      // Read the endpoint from the connected client to avoid stale closure
      // values. When handleLogin calls setApiEndpoint(ep) then immediately
      // invokes connectUsingSession, the closure still captures the OLD
      // apiEndpoint (often "" on first launch). The client object always
      // has the correct endpoint that was used for the connection.
      const connectedEndpoint =
        (globalThis as any).backendaiclient?._config?.endpoint || apiEndpoint;
      localStorage.setItem('backendaiwebui.api_endpoint', connectedEndpoint);
      setPluginApiEndpoint(connectedEndpoint);
    },
    [
      close,
      clearSavedLoginInfo,
      apiEndpoint,
      setPluginApiEndpoint,
      waitForMainLayout,
    ],
  );

  /** Resolves false when the manager is unsupported and the app stays closed. */
  const doGQLConnect = useCallback(
    async (
      client: ReturnType<typeof createBackendAIClient>['client'],
      bootstrap?: LoginBootstrap | null,
      attempt = loginAttemptRef.current,
    ) => {
      // Read directly from Jotai store to get the latest config synchronously,
      // including any merged webserver config from loadConfigFromWebServer().
      // Using configRef.current here would return stale config because React
      // hasn't re-rendered yet after the Jotai atom update.
      const cfg = jotaiStore.get(loginConfigState) ?? configRef.current;

      let updatedEndpoints: string[];
      try {
        updatedEndpoints = await connectViaGQL(
          client,
          cfg,
          endpoints,
          bootstrap,
          () => attempt !== loginAttemptRef.current,
          // ADR 0052: the shell downloads only once the manager is supported.
          waitForMainLayout ? preloadAfterSignIn : undefined,
        );
      } catch (err: unknown) {
        if (!(err instanceof UnsupportedManagerVersionError)) throw err;
        // No `backend-ai-connected`: the app stays closed behind this notice.
        showUnsupportedManager(err);
        return false;
      }
      setEndpoints(updatedEndpoints);

      postConnectSetup(client);
      return true;
    },
    [endpoints, postConnectSetup, waitForMainLayout],
  );

  /**
   * Unified login error handler. Classifies errors from client.login() and
   * shows the appropriate notification or opens a dedicated modal.
   *
   * Returns 'keep-open' when a child modal (password reset, TOTP registration)
   * needs the login panel to stay open (to preserve form values). Returns
   * 'reopen' for all other cases so the caller reopens the login panel.
   */
  const handleLoginError = useCallback(
    (
      err: unknown,
      showError: boolean,
      userId: string,
      password: string,
    ): 'keep-open' | 'reopen' => {
      const e = err as {
        isLoginError?: boolean;
        isError?: boolean;
        type?: string;
        title?: string;
        message?: string;
        description?: string;
        statusCode?: number;
        data?: Record<string, unknown>;
      };

      // --- Login errors (envelope responses from /server/login) ---
      if (e.isLoginError && e.data) {
        const errorType = extractErrorType(e.data.type as string);
        const details = ((e.data.details as string) || '') as string;

        switch (errorType) {
          case 'password-expired':
            expiredCredentialsRef.current = { username: userId, password };
            setNeedToResetPassword(true);
            return 'keep-open';

          case 'require-totp-registration':
            setTotpRegistrationToken(
              e.data.two_factor_registration_token as string,
            );
            setNeedsOtpRegistration(true);
            return 'keep-open';

          case 'require-totp-authentication':
            if (showError && otpRequired) {
              notification(t('login.PleaseInputOTPCode'));
            }
            setOtpRequired(true);
            setIsLoading(false);
            return 'reopen';

          case 'rejected-by-hook':
            if (
              details.includes('Invalid TOTP code provided') ||
              details.includes('Failed to validate OTP')
            ) {
              setOtpRequired(true);
              form.setFieldValue('otp', '');
              setIsLoading(false);
              if (showError) {
                notification(t('totp.InvalidTotpCode'));
              }
            } else if (showError) {
              notification(t('error.LoginFailed'), details);
            }
            return 'reopen';

          case 'active-login-session-exists':
            if (forceLoginApprovedRef.current) {
              // Force-login was already approved but server still returned 409.
              logger.error(
                'Force login failed: server returned 409 after force approval',
              );
            }
            if (showError) {
              modal.confirm({
                title: t('login.ConcurrentSessionTitle'),
                content: t('login.ConcurrentSessionDetected'),
                okText: t('login.Login'),
                cancelText: t('button.Cancel'),
                centered: true,
                onOk: () => {
                  forceLoginApprovedRef.current = true;
                  setIsLoading(true);
                  connectUsingSessionRef.current?.();
                },
              });
            }
            return 'reopen';

          case 'login-session-expired':
            if (showError) {
              notification(t('login.SessionExpired'));
            }
            return 'reopen';

          case 'auth-failed':
            if (showError) {
              if (details.toLowerCase().includes('email verification')) {
                notification(t('login.EmailVerificationRequired'));
              } else {
                notification(t('error.LoginInformationMismatch'));
              }
            }
            return 'reopen';

          case 'monitor-role-login-forbidden':
            if (showError) {
              notification(t('login.MonitorRoleLoginForbidden'));
            }
            return 'reopen';

          default:
            // Legacy string-based fallbacks for backward compatibility
            // with older backends that may not send a `type` field.
            if (details.includes('User credential mismatch.')) {
              if (showError) {
                notification(t('error.LoginInformationMismatch'));
              }
            } else if (
              details.includes('You must register Two-Factor Authentication.')
            ) {
              setTotpRegistrationToken(
                e.data.two_factor_registration_token as string,
              );
              setNeedsOtpRegistration(true);
              return 'keep-open';
            } else if (
              details.includes(
                'You must authenticate using Two-Factor Authentication.',
              ) ||
              details.includes('OTP not provided')
            ) {
              if (showError && otpRequired) {
                notification(t('login.PleaseInputOTPCode'));
              }
              setOtpRequired(true);
              setIsLoading(false);
              return 'reopen';
            } else if (
              details.includes('Invalid TOTP code provided') ||
              details.includes('Failed to validate OTP')
            ) {
              setOtpRequired(true);
              form.setFieldValue('otp', '');
              setIsLoading(false);
              if (showError) {
                notification(t('totp.InvalidTotpCode'));
              }
              return 'reopen';
            } else if (details.indexOf('Password expired on ') === 0) {
              expiredCredentialsRef.current = { username: userId, password };
              setNeedToResetPassword(true);
              return 'keep-open';
            } else if (showError) {
              const fallbackMessage =
                (typeof e.title === 'string' && e.title.trim()) ||
                (typeof e.message === 'string' && e.message.trim()) ||
                t('error.UnknownError');
              notification(fallbackMessage);
            }
            return 'reopen';
        }
      }

      // --- Server errors (429, 502, 503, etc. from _wrapWithPromise) ---
      if (e.isError && e.type) {
        const errorType = extractErrorType(e.type);
        if (showError) {
          switch (errorType) {
            case 'login-blocked':
            case 'too-many-requests':
            case 'rate-limit-exceeded':
              notification(t('error.TooManyLoginFailures'));
              break;
            case 'server-frozen':
              notification(t('login.ServerMaintenance'));
              break;
            case 'bad-gateway':
              notification(t('login.ServerUnreachable'));
              break;
            case 'invalid-api-params':
            case 'generic-bad-request':
              notification(e.title || t('error.LoginFailed'));
              break;
            default:
              notification(
                e.title || t('error.LoginFailed'),
                e.description || e.message,
              );
              break;
          }
        }
        return 'reopen';
      }

      // --- A refused post-login query: show the manager's text, not the wrapper's ---
      if (
        err instanceof SessionAuthFailureError ||
        (err as Error | null)?.name === 'AuthorizationError'
      ) {
        if (showError) {
          notification(t('error.LoginFailed'), refusalDetail(err) || undefined);
        }
        return 'reopen';
      }

      // --- Unstructured errors (network failures, etc.) ---
      if (showError) {
        if (e.message) {
          notification(e.title || t('error.LoginFailed'), e.message);
        } else {
          notification(t('error.LoginInformationMismatch'));
        }
      }
      return 'reopen';
    },
    [notification, t, otpRequired, form, modal, logger],
  );

  const handleGQLError = (err: unknown, showError: boolean) => {
    if (err instanceof LoginBootstrapIncompleteError) {
      showSessionLoadError(err);
      return;
    }
    setIsBlockPanelOpen(false);
    if (showError) {
      const e = err as {
        title?: string;
        message?: string;
        status?: number;
      };
      // connectViaGQL rethrows the app environment's AuthorizationError as is.
      if (
        err instanceof SessionAuthFailureError ||
        (err as Error | null)?.name === 'AuthorizationError'
      ) {
        notification(t('error.LoginFailed'), refusalDetail(err) || undefined);
      } else if (e.message) {
        if (e.status === 408) {
          notification(
            t('error.LoginSucceededManagerNotResponding'),
            e.message,
          );
        } else {
          notification(e.title || t('error.LoginFailed'), e.message);
        }
      } else {
        notification(t('error.LoginInformationMismatch'));
      }
    }
    open();
    setIsLoading(false);
  };

  const warnLogoutUnconfirmed = () =>
    document.dispatchEvent(
      new CustomEvent('add-bai-notification', {
        detail: {
          open: true,
          type: 'warning',
          message: t('webui.ServerLogoutFailed'),
        },
      }),
    );

  const connectUsingSession = useCallback(
    async (
      showError = true,
      endpointOverride?: string,
      isReloginAfterPasswordChange = false,
      continuesSession = !showError,
    ) => {
      const ep = (endpointOverride ?? apiEndpoint).trim();
      if (ep === '') {
        setIsBlockPanelOpen(false);
        open();
        return;
      }
      if (!showError && isLogoutUnconfirmed(ep)) {
        setIsBlockPanelOpen(false);
        open();
        setIsLoading(false);
        warnLogoutUnconfirmed();
        return;
      }
      const attempt = loginAttemptRef.current;
      const isCancelled = () => attempt !== loginAttemptRef.current;

      const probed = probedSessionRef.current;
      probedSessionRef.current = null;
      if (!showError && probed?.endpoint === ep) {
        clientRef.current = probed.client;
        try {
          await doGQLConnect(probed.client, probed.bootstrap, attempt);
        } catch (err: unknown) {
          if (!isCancelled()) handleGQLError(err, showError);
        }
        return;
      }

      const userId = (form.getFieldValue('user_id') || '').trim();
      const password = form.getFieldValue('password') || '';
      const otp = form.getFieldValue('otp') || '';

      let { client } = createBackendAIClient(userId, password, ep, 'SESSION');
      clientRef.current = client;

      // The session probe runs alongside the reachability check, which is
      // awaited first so Backspace can still abort it.
      const sessionProbe = probeLoginSession(client).catch((err: unknown) =>
        err instanceof LoginBootstrapIncompleteError ||
        err instanceof UnsupportedManagerVersionError
          ? err
          : null,
      );
      try {
        await probeManager(client);
      } catch (err: unknown) {
        if (isCancelled()) return;
        if (!showError && !(err instanceof LoginProbeCancelledError)) {
          showServerUnreachable(async () => {
            await connectUsingSessionRef.current?.(false, ep);
          });
          return;
        }
        setIsBlockPanelOpen(false);
        open();
        setIsLoading(false);
        if (showError && !(err instanceof LoginProbeCancelledError)) {
          notification(t('error.CannotConnectToServer'));
        }
        return;
      }

      const liveSession = await sessionProbe;
      if (isCancelled()) return;
      if (liveSession instanceof UnsupportedManagerVersionError) {
        showUnsupportedManager(liveSession);
        return;
      }
      let bootstrap: LoginBootstrap | null = null;
      if (!(liveSession instanceof LoginBootstrapIncompleteError)) {
        bootstrap = liveSession;
      } else if (continuesSession) {
        showSessionLoadError(liveSession);
        return;
      }
      // End the current session first, so every sign-in from the panel is a new
      // one (#10667).
      if (!continuesSession && liveSession) {
        // An act-as tab shares the super admin's cookie; never log it out.
        if (getActAsTarget()) {
          open();
          setIsLoading(false);
          // A page load does not continue an unconfirmed logout's session.
          notification(
            t(
              isLogoutUnconfirmed(ep)
                ? 'webui.ServerLogoutFailed'
                : 'login.ReloadToContinue',
            ),
          );
          return;
        }
        markLogoutUnconfirmed(ep);
        try {
          await client.logout();
          clearUnconfirmedLogout(ep);
        } catch (err) {
          // The sign-in below then reports the failure.
          logger.error('[LoginView] logout before sign-in failed', err);
        }
        // Forgotten even when the password below is refused.
        forgetSTokenLogin();
        if (isCancelled()) return;
        client = createBackendAIClient(userId, password, ep, 'SESSION').client;
        clientRef.current = client;
        bootstrap = null;
      }
      if (bootstrap) {
        try {
          await doGQLConnect(client, bootstrap, attempt);
          if (showError) clearUnconfirmedLogout(ep);
        } catch (err: unknown) {
          if (!isCancelled()) handleGQLError(err, showError);
        }
        return;
      }

      // Not yet authenticated. Show block panel while connecting (only for user-initiated login).
      if (showError) {
        block(t('login.PleaseWait'), t('login.ConnectingToCluster'));
      }

      // sToken (SSO) URL entry is handled entirely by STokenLoginBoundary
      // at the route level (see routes.tsx `STokenGuard`). LoginView no
      // longer reads sToken from the URL; when a token is present the
      // boundary mounts LoginView only after authentication succeeds.

      // Do session login
      // client.login() returns only on success (authenticated === true).
      // All failure cases throw: login errors carry `isLoginError: true` with
      // `data.type` for classification; server errors carry `isError: true`
      // with structured info from _wrapWithPromise.
      try {
        await client.login(otp, forceLoginApprovedRef.current);
        clearUnconfirmedLogout(ep);
        // Not in postConnectSetup, which also runs when a live session is reopened.
        forgetSTokenLogin();
        await doGQLConnect(client, undefined, attempt);
        return;
      } catch (err: unknown) {
        if (isCancelled()) return;
        if (err instanceof LoginBootstrapIncompleteError) {
          showSessionLoadError(err);
          return;
        }
        setIsBlockPanelOpen(false);

        // The server can report a password change as applied when it was not
        // (BA-8218); retrying the unapplied password only burns the lockout budget.
        if (
          isReloginAfterPasswordChange &&
          isCredentialMismatchLoginError(err)
        ) {
          form.setFieldValue('password', '');
          notification(
            t('login.NewPasswordMayNotBeApplied'),
            t('login.NewPasswordMayNotBeAppliedDesc'),
          );
        } else {
          const handled = handleLoginError(err, showError, userId, password);
          if (handled === 'keep-open') {
            // A dedicated modal (password reset, TOTP registration) was opened.
            // Keep the login panel open to preserve form values for child modals.
            setIsLoading(false);
            return;
          }
        }
      }

      setIsBlockPanelOpen(false);
      open();
      setIsLoading(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apiEndpoint, form, endpoints, doGQLConnect, block, open, notification, t],
  );
  // The concurrent-session modal's onOk (in handleLoginError) calls this ref.
  useEffect(
    function syncConnectUsingSessionRef() {
      connectUsingSessionRef.current = connectUsingSession;
    },
    [connectUsingSession],
  );

  const connectUsingAPI = useCallback(
    async (_showError = true, endpointOverride?: string) => {
      const ep = (endpointOverride ?? apiEndpoint).trim();
      const apiKey = form.getFieldValue('api_key') || '';
      const secretKey = form.getFieldValue('secret_key') || '';

      const { client } = createBackendAIClient(apiKey, secretKey, ep, 'API');
      clientRef.current = client;
      client.ready = false;
      const attempt = loginAttemptRef.current;

      try {
        await probeManager(client);
        const isConnected = await doGQLConnect(client, undefined, attempt);
        if (isConnected) forgetSTokenLogin();
      } catch (err: unknown) {
        if (attempt !== loginAttemptRef.current) return;
        if (!(err instanceof LoginProbeCancelledError)) {
          notification(t('error.CannotConnectToServer'));
        }
        setIsLoading(false);
      }
    },
    [apiEndpoint, form, doGQLConnect, notification, t],
  );

  const handleLogin = useCallback(async () => {
    setLoginError(null);
    const isReloginAfterPasswordChange = reloginAfterPasswordChangeRef.current;
    reloginAfterPasswordChangeRef.current = false;

    // Electron signs in by session against the confirmed webserver; the form
    // field is the manager for API mode.
    const epInput =
      usesEndpointStep && effectiveConnectionMode === 'SESSION'
        ? serverEndpoint
        : form.getFieldValue('api_endpoint') || apiEndpoint;
    const ep = epInput.replace(/\/+$/, '').trim();
    setApiEndpoint(ep);

    if (ep === '') {
      notification(t('login.APIEndpointEmpty'));
      return;
    }

    setIsLoading(true);

    // Callers do not await this, so a throw here would leave the form locked.
    try {
      if (usesEndpointStep && effectiveConnectionMode === 'SESSION') {
        await loadConfigFromWebServer(ep);
      }

      if (effectiveConnectionMode === 'SESSION') {
        const userId = (form.getFieldValue('user_id') || '').trim();
        const password = form.getFieldValue('password') || '';

        if (
          !userId ||
          userId === 'undefined' ||
          !password ||
          password === 'undefined'
        ) {
          notification(t('login.PleaseInputLoginInfo'));
          setIsLoading(false);
          return;
        }
        await connectUsingSession(true, ep, isReloginAfterPasswordChange);
      } else {
        const apiKey = form.getFieldValue('api_key') || '';
        const secretKey = form.getFieldValue('secret_key') || '';

        if (
          !apiKey ||
          apiKey === 'undefined' ||
          !secretKey ||
          secretKey === 'undefined'
        ) {
          notification(t('login.PleaseInputLoginInfo'));
          setIsLoading(false);
          return;
        }
        await connectUsingAPI(true, ep);
      }
    } catch (err) {
      logger.error('[LoginView] login attempt failed', err);
      open();
      setIsLoading(false);
      notification(t('error.LoginFailed'));
    }
  }, [
    form,
    apiEndpoint,
    serverEndpoint,
    usesEndpointStep,
    effectiveConnectionMode,
    connectUsingSession,
    connectUsingAPI,
    notification,
    open,
    logger,
    t,
  ]);

  // Resolve the effective API endpoint from state or localStorage.
  const resolveEndpoint = useCallback((): string => {
    let ep = apiEndpoint;
    if (ep === '') {
      const stored = localStorage.getItem('backendaiwebui.api_endpoint');
      if (stored) {
        ep = stored.replace(/^"+|"+$/g, '');
        setApiEndpoint(ep);
      }
    }
    return ep.trim().replace(/\/+$/, '');
  }, [apiEndpoint]);

  const openAfterPageLoad = () => {
    open();
    if (isLogoutUnconfirmed(resolveEndpoint())) warnLogoutUnconfirmed();
  };

  // Login method: attempts silent or interactive login depending on mode.
  // Used by the orchestration hook as `onLogin`.
  const login = useCallback(
    async (showError = true) => {
      const ep = resolveEndpoint();
      if (usesEndpointStep && effectiveConnectionMode === 'SESSION') {
        await loadConfigFromWebServer(ep);
      }
      if (effectiveConnectionMode === 'SESSION') {
        await connectUsingSession(showError, ep);
      } else if (effectiveConnectionMode === 'API') {
        await connectUsingAPI(showError, ep);
      } else {
        open();
      }
    },
    [
      resolveEndpoint,
      usesEndpointStep,
      effectiveConnectionMode,
      connectUsingSession,
      connectUsingAPI,
      open,
    ],
  );

  // Check if a session login exists on the server.
  // Used by the orchestration hook as `onCheckLogin`.
  const checkLogin = async (): Promise<
    boolean | 'unreachable' | 'unsupported'
  > => {
    const ep = resolveEndpoint();
    if (usesEndpointStep && effectiveConnectionMode === 'SESSION') {
      await loadConfigFromWebServer(ep);
    }
    if (effectiveConnectionMode === 'SESSION') {
      if (ep === '') return false;
      const { client } = createBackendAIClient('', '', ep, 'SESSION');
      clientRef.current = client;
      const attempt = loginAttemptRef.current;
      const sessionProbe = probeLoginSession(client);
      // Awaited only once the manager answers; keep its rejection handled.
      sessionProbe.catch(() => {});
      try {
        await probeManager(client);
      } catch (err) {
        if (attempt !== loginAttemptRef.current) return false;
        return err instanceof LoginProbeCancelledError ? false : 'unreachable';
      }
      try {
        const bootstrap = await sessionProbe;
        if (attempt !== loginAttemptRef.current) return false;
        probedSessionRef.current = bootstrap
          ? { endpoint: ep, client, bootstrap }
          : null;
        return bootstrap !== null;
      } catch (err) {
        if (err instanceof UnsupportedManagerVersionError) {
          if (attempt !== loginAttemptRef.current) return false;
          showUnsupportedManager(err);
          return 'unsupported';
        }
        // Live, only its user failed to load; the connect step shows the dialog.
        return err instanceof LoginBootstrapIncompleteError;
      }
    }
    return false;
  };

  // Log out the current session on the server.
  // Used by the orchestration hook as `onLogoutSession`.
  const logoutSession = useCallback(async (): Promise<void> => {
    probedSessionRef.current = null;
    // Whatever the server answers, as the menu's logout does.
    forgetSTokenLogin();
    if (clientRef.current) {
      const { endpoint } = clientRef.current._config;
      markLogoutUnconfirmed(endpoint);
      await clientRef.current.logout();
      clearUnconfirmedLogout(endpoint);
    }
  }, []);

  // Orchestrate the initial login flow (auto-logout, tab counting, etc.)
  // This replaces the Lit shell's firstUpdated() login orchestration.
  useLoginOrchestration({
    onLogin: login,
    onOpen: openAfterPageLoad,
    onBlock: block,
    onCheckLogin: checkLogin,
    onServerUnreachable: showServerUnreachable,
    onLogoutSession: logoutSession,
    apiEndpoint,
    connectionMode: effectiveConnectionMode,
  });

  const canChangeSigninMode =
    loginConfig.change_signin_support && !isApiSigninBlocked;

  const handleConnectionModeChange = useCallback(
    (mode: ConnectionMode) => {
      if (!canChangeSigninMode) return;
      setConnectionMode(mode);
      setLoginError(null);
      localStorage.setItem('backendaiwebui.connection_mode', mode);
    },
    [canChangeSigninMode],
  );

  const showSignupDialog = useCallback(
    (preloadToken?: string) => {
      const ep =
        (form.getFieldValue('api_endpoint') || '').replace(/\/+$/, '') ||
        apiEndpoint.trim();
      if (ep === '') {
        notification(t('error.APIEndpointIsEmpty'));
        return;
      }
      setApiEndpoint(ep);
      setSignupPreloadedToken(preloadToken);
      setShowSignupModal(true);
    },
    [form, apiEndpoint, notification, t],
  );

  const deleteEndpoint = useCallback(
    (endpoint: string) => {
      const updated = endpoints.filter((e) => e !== endpoint);
      setEndpoints(updated);
      (globalThis as any).backendaioptions.set('endpoints', updated);

      // The env-pinned row is not in `endpoints`, so dropping it has to be
      // remembered separately or it would reappear on the next load.
      if (devApiEndpointOverride === endpoint) {
        const nextDismissed = Array.from(
          new Set([...dismissedEnvEndpoints, endpoint]),
        );
        setDismissedEnvEndpoints(nextDismissed);
        (globalThis as any).backendaioptions.set(
          'dismissed_env_endpoints',
          nextDismissed,
        );
      }
    },
    [endpoints, dismissedEnvEndpoints],
  );

  // Dev-only: pin the VITE_DEFAULT_API_ENDPOINT value at the top of the history
  // so it is selectable before the first login. It is an ordinary row otherwise
  // — same delete action as the rest. `devApiEndpointOverride` is `undefined` in
  // production builds, so this whole branch is dead-code eliminated there.
  const isEnvEndpointPinned =
    !!devApiEndpointOverride &&
    !endpoints.includes(devApiEndpointOverride) &&
    !dismissedEnvEndpoints.includes(devApiEndpointOverride);

  const selectEndpoint = useCallback(
    (ep: string) => {
      setApiEndpoint(ep);
      form.setFieldValue('api_endpoint', ep);
    },
    [form],
  );

  const endpointHistory: EndpointHistoryEntry[] = [
    ...(isEnvEndpointPinned && devApiEndpointOverride
      ? [{ endpoint: devApiEndpointOverride, isFromEnv: true }]
      : []),
    ...endpoints.map((endpoint) => ({ endpoint })),
  ];

  // Dev-only: Backspace cancels a login stuck on an unreachable endpoint, so the
  // form comes back without waiting out the timeout.
  // The loading splash itself is handled by the inline script in index.html.
  const onDevCancelLogin = useEffectEvent(() => {
    if (escapeLoginProbe()) {
      logger.info('[dev] login probe aborted with Backspace');
      return;
    }
    if (!isLoading || (globalThis as any).backendaiclient?.ready === true) {
      return;
    }
    loginAttemptRef.current += 1;
    probedSessionRef.current = null;
    setIsBlockPanelOpen(false);
    open();
    setIsLoading(false);
    logger.info('[dev] login cancelled with Backspace');
  });
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') onDevCancelLogin();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  const changeEndpoint = () => {
    setLoginError(null);
    setOtpRequired(false);
    setNeedsOtpRegistration(false);
    setNeedToResetPassword(false);
    expiredCredentialsRef.current = null;
    form.setFieldValue('otp', '');
    endpointStep.changeEndpoint();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Buttons, links and list rows in the form keep Enter for their own action.
    if (!(e.target instanceof HTMLInputElement)) return;
    // Safari reports the Enter that commits an IME composition with
    // `isComposing: false`; only its keyCode 229 marks it.
    const isComposing = e.nativeEvent.isComposing || e.keyCode === 229;
    // A disabled Astryx input keeps focus, so Enter still reaches here mid-login.
    if (e.key === 'Enter' && !e.repeat && !isComposing && !isLoading) {
      handleLogin();
    }
  };

  // An SSO sign-in comes back as a page load, which an unconfirmed logout would
  // stop at the login panel, so do not leave for one until it is confirmed.
  const confirmLogoutBeforeSSO = async (
    client: ReturnType<typeof createBackendAIClient>['client'],
  ): Promise<boolean> => {
    const { endpoint } = client._config;
    if (!isLogoutUnconfirmed(endpoint)) return true;
    try {
      await client.logout();
      clearUnconfirmedLogout(endpoint);
      return true;
    } catch (err) {
      logger.warn('[LoginView] logout before the SSO sign-in failed', err);
      warnLogoutUnconfirmed();
      return false;
    }
  };

  const handleSAMLLogin = async () => {
    const ep = apiEndpoint.trim();
    const { client } = createBackendAIClient('', '', ep, 'SESSION');
    if (await confirmLogoutBeforeSSO(client)) loginWithSAML(client);
  };

  const handleOpenIDLogin = async () => {
    const ep = apiEndpoint.trim();
    const { client } = createBackendAIClient('', '', ep, 'SESSION');
    if (await confirmLogoutBeforeSSO(client)) loginWithOpenID(client);
  };

  // Credentials are intentionally held in a ref (not state) to keep plaintext
  // out of React state/DevTools; the ref is set alongside setNeedToResetPassword
  // which drives the render that reads it here.
  // eslint-disable-next-line react-hooks/refs -- see comment above
  const expiredCredentials = expiredCredentialsRef.current;

  // The login screen background (Diagonal Weave + version/copyright metadata)
  // is the persisted splash from index.html, switched to backdrop mode by
  // __enterLoginBackdrop().
  return (
    <>
      <LoginFormPanel
        isOpen={isLoginPanelOpen}
        isLoading={isLoading}
        loginError={loginError}
        onClearLoginError={() => setLoginError(null)}
        connectionMode={effectiveConnectionMode}
        signinModeDisabled={
          isApiSigninBlocked
            ? { reason: t('login.APISigninNeedsManagerEndpoint') }
            : false
        }
        loginConfig={loginConfig}
        apiEndpoint={apiEndpoint}
        otpRequired={otpRequired}
        needsOtpRegistration={needsOtpRegistration}
        totpRegistrationToken={totpRegistrationToken}
        needToResetPassword={needToResetPassword}
        expiredCredentials={expiredCredentials}
        showSignupModal={showSignupModal}
        signupPreloadedToken={signupPreloadedToken}
        showEndpointInput={showEndpointInput}
        isEndpointDisabled={isEndpointDisabled}
        form={form}
        endpointHistory={endpointHistory}
        onSelectEndpoint={selectEndpoint}
        onDeleteEndpoint={deleteEndpoint}
        onKeyDown={handleKeyDown}
        onLogin={handleLogin}
        onReloginAfterPasswordChange={() => {
          reloginAfterPasswordChangeRef.current = true;
          handleLogin();
        }}
        onConnectionModeChange={handleConnectionModeChange}
        onShowSignupDialog={showSignupDialog}
        onSAMLLogin={handleSAMLLogin}
        onOpenIDLogin={handleOpenIDLogin}
        onSetApiEndpoint={setApiEndpoint}
        onSetOtpRequired={setOtpRequired}
        onSetNeedsOtpRegistration={setNeedsOtpRegistration}
        onSetNeedToResetPassword={(v: boolean) => {
          setNeedToResetPassword(v);
          if (!v) expiredCredentialsRef.current = null;
        }}
        onSetShowSignupModal={setShowSignupModal}
        endpointStep={
          endpointStep.isCheckingStored ? (
            <BAIFlex justify="center" style={{ padding: 'var(--spacing-6)' }}>
              <Spinner size="lg" />
            </BAIFlex>
          ) : endpointStep.isStepOpen ? (
            <LoginEndpointStep
              defaultEndpoint={serverEndpoint}
              history={endpointHistory}
              onDeleteEndpoint={deleteEndpoint}
              isConnecting={endpointStep.isConnecting}
              error={
                endpointStep.error
                  ? endpointStepErrorMessage[endpointStep.error]
                  : null
              }
              onContinue={endpointStep.continueWith}
            />
          ) : undefined
        }
        onChangeEndpoint={usesEndpointStep ? changeEndpoint : undefined}
        serverEndpoint={usesEndpointStep ? serverEndpoint : undefined}
        endpointNotice={
          usesEndpointStep && endpointStep.hasNoDomain
            ? t('login.EndpointNoDomain')
            : null
        }
      />

      {/* Block/Error Panel */}
      <BAIModal
        open={isBlockPanelOpen && blockMessage !== ''}
        title={blockType || undefined}
        footer={
          <Button
            width="100%"
            onClick={() => {
              // Drop the attempt still in flight so its result cannot reopen a panel.
              loginAttemptRef.current += 1;
              setIsBlockPanelOpen(false);
              open();
              setIsLoading(false);
            }}
            label={t('login.CancelLogin')}
          />
        }
        closable={false}
        mask={{ closable: false }}
      >
        <div style={{ textAlign: 'center', paddingTop: 15 }}>
          {blockMessage}
        </div>
      </BAIModal>

      <BAIModal
        open={sessionLoadError !== null}
        title={t('login.AccountInfoLoadFailed')}
        footer={
          <BAIFlex gap="xs" justify="end">
            {/* An act-as tab shares the super admin's cookie; never log it out. */}
            {!getActAsTarget() && (
              <Button
                onClick={async () => {
                  try {
                    await logoutSession();
                  } catch (err) {
                    // The cookie is still live, so the login form would be refused.
                    logger.error('[LoginView] logout failed', err);
                    setIsSessionLogoutFailed(true);
                    return;
                  }
                  setSessionLoadError(null);
                  open();
                }}
                label={t('webui.menu.LogOut')}
              />
            )}
            <Button
              variant="primary"
              onClick={() => {
                setSessionLoadError(null);
                setIsLoading(true);
                connectUsingSession(true, undefined, false, true);
              }}
              label={t('button.Retry')}
            />
          </BAIFlex>
        }
        closable={false}
        mask={{ closable: false }}
      >
        <BAIFlex direction="column" align="stretch" gap="xs">
          <Text as="p" display="block" style={{ margin: 0 }}>
            {t('login.AccountInfoLoadFailedDesc')}
          </Text>
          {sessionLoadError ? (
            <Text
              as="p"
              display="block"
              type="supporting"
              style={{ margin: 0, whiteSpace: 'pre-wrap' }}
            >
              {sessionLoadError}
            </Text>
          ) : null}
          {isSessionLogoutFailed ? (
            <BAIAlert type="error" showIcon title={t('error.UnknownError')} />
          ) : null}
        </BAIFlex>
      </BAIModal>

      <BAIModal
        open={serverUnreachableRetry !== null}
        title={t('login.CannotReachServer')}
        footer={
          <BAIFlex gap="xs" justify="end">
            <Button
              onClick={() => {
                // Drop a Retry still in flight, or its failure reopens this dialog over the form.
                loginAttemptRef.current += 1;
                probedSessionRef.current = null;
                open();
                notification(t('error.CannotConnectToServer'));
              }}
              label={t('login.GoToLogin')}
            />
            <BAIButton
              type="primary"
              action={async () => {
                try {
                  await serverUnreachableRetry?.();
                } catch (err) {
                  logger.error('[LoginView] retry after unreachable', err);
                  open();
                }
              }}
            >
              {t('button.Retry')}
            </BAIButton>
          </BAIFlex>
        }
        closable={false}
        mask={{ closable: false }}
      >
        <Text as="p" display="block" style={{ margin: 0 }}>
          {t('login.CannotReachServerDesc')}
        </Text>
      </BAIModal>

      {/* ADR 0052: no way past this notice but another server. */}
      <BAIModal
        open={unsupportedManager !== null}
        title={t('login.UnsupportedManagerVersion')}
        footer={
          usesEndpointStep ? (
            <BAIFlex justify="end">
              <Button
                variant="primary"
                onClick={() => {
                  setUnsupportedManager(null);
                  changeEndpoint();
                  open();
                }}
                label={t('login.ChangeEndpoint')}
              />
            </BAIFlex>
          ) : null
        }
        closable={false}
        mask={{ closable: false }}
      >
        <BAIFlex direction="column" align="stretch" gap="md">
          <Text as="p" display="block" style={{ margin: 0 }}>
            {t('login.UnsupportedManagerVersionDesc', {
              minVersion: unsupportedManager?.minManagerLine,
            })}
          </Text>
          <BAIMetadataList columns="single" bordered size="small">
            <BAIMetadataListItem label={t('login.WebUIVersion')}>
              {globalThis.packageVersion}
            </BAIMetadataListItem>
            <BAIMetadataListItem
              label={t('login.MinCompatibleBackendAIVersion')}
            >
              {unsupportedManager?.minManagerLine}
            </BAIMetadataListItem>
            <BAIMetadataListItem label={t('login.CurrentManagerVersion')}>
              <BAIFlex gap="xs" align="center">
                <CircleAlert
                  size="1em"
                  style={{ color: 'var(--color-error)' }}
                />
                {unsupportedManager?.managerVersion}
              </BAIFlex>
            </BAIMetadataListItem>
          </BAIMetadataList>
        </BAIFlex>
      </BAIModal>
    </>
  );
};

export default LoginView;
