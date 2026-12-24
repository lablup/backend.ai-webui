/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient, useWebUINavigate } from '.';
import { useBackendAIAppLauncherFragment$key } from '../__generated__/useBackendAIAppLauncherFragment.graphql';
import { isActAsDebugMode } from '../helper/actAs';
import { requestLocalProxyToken } from '../helper/localProxyToken';
import { useSetBAINotification } from './useBAINotification';
import { useProjectPath } from './useRouteScope';
import { BAILink, useBAILogger, useErrorMessageResolver } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export const TCP_APPS = ['sshd', 'vscode-desktop', 'xrdp', 'vnc'];

/**
 * Trims the allowed-client-IP entries and drops blank ones, so a trailing
 * token separator cannot produce an empty item in `allowed_client_ips`.
 */
export const normalizeAllowedClientIps = (
  allowedClientIps?: Array<string> | null,
): Array<string> => _.filter(_.map(allowedClientIps ?? [], _.trim), Boolean);

export const useBackendAIAppLauncher = (
  sessionFrgmt?: useBackendAIAppLauncherFragment$key | null,
  debugOptions?: {
    forceUseV1Proxy?: boolean;
    forceUseV2Proxy?: boolean;
    subdomain?: string;
  },
) => {
  'use memo';

  const { t } = useTranslation();
  const { upsertNotification } = useSetBAINotification();
  const { getErrorMessage } = useErrorMessageResolver();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const baiClient = useSuspendedBackendaiClient();
  const isDebugMode = isActAsDebugMode();
  const { logger } = useBAILogger();

  const session = useFragment(
    graphql`
      fragment useBackendAIAppLauncherFragment on ComputeSessionNode {
        name
        row_id @required(action: NONE)
        vfolder_mounts
        scaling_group
        project_id
        service_ports
        commit_status
      }
    `,
    sessionFrgmt,
  );

  const appNotificationKey = `session-app-${session?.row_id}`;

  // Constants for proxy worker connection
  const PERMIT_KEY_STORAGE_KEY = 'backendaiwebui.appproxy-permit-key';
  const MAX_RETRY_ATTEMPTS = 5;
  const RETRY_DELAY_MS = 1000;
  const SERVER_ERROR_CODES = [500, 501, 502];

  /**
   * Maps progress stage to translated description
   */
  const getStageDescription = (stage: string, appName: string): string => {
    const stageKeyMap: Record<string, string> = {
      configuring: t('session.launcher.SettingUpProxyForApp', { appName }),
      connecting: t('session.launcher.AddingKernelToSocketQueue', { appName }),
      connected: t('session.appLauncher.Prepared', { appName }),
    };

    return (
      stageKeyMap[stage] || t('session.appLauncher.LaunchingApp', { appName })
    );
  };

  /**
   * Message for a failure where no server answered, or `undefined` for a
   * failure that carries its own message.
   */
  const getUnresponsiveServerMessage = (
    failure: unknown,
  ): string | undefined => {
    const status = getNonJsonServerFailureStatus(failure);
    if (status !== undefined) {
      return t('session.appLauncher.ServerDidNotRespond', { status });
    }
    return isServerUnresponsiveFailure(failure)
      ? t('session.appLauncher.ServerDidNotRespondInTime')
      : undefined;
  };

  /**
   * Message for a failure that a running image commit can explain, or
   * `undefined` when no commit is known to run or the failure has another cause.
   */
  const getDuringCommitMessage = (failure: unknown): string | undefined => {
    if (session?.commit_status !== COMMIT_STATUS_ONGOING) return undefined;
    if (isServerUnresponsiveFailure(failure)) {
      return t('session.appLauncher.LaunchFailedDuringCommit');
    }
    // The browser reports a gateway's 504 page without CORS headers as a
    // network failure, so the two cannot be told apart here.
    return isProxyNetworkFailure(failure)
      ? t('session.appLauncher.AppMayNotRespondDuringCommit')
      : undefined;
  };

  const getWSProxyVersion = async (): Promise<'v1' | 'v2'> => {
    logger.info('[wsproxy] getWSProxyVersion() called', {
      scaling_group: session?.scaling_group,
      project_id: session?.project_id,
      isElectron: globalThis.isElectron,
      debug: isDebugMode,
      forceUseV1Proxy: debugOptions?.forceUseV1Proxy,
      forceUseV2Proxy: debugOptions?.forceUseV2Proxy,
    });
    if (isDebugMode) {
      if (debugOptions?.forceUseV1Proxy) {
        logger.info('[wsproxy] forced v1 via debugOptions');
        return 'v1';
      } else if (debugOptions?.forceUseV2Proxy) {
        logger.info('[wsproxy] forced v2 via debugOptions');
        return 'v2';
      }
    }
    if (globalThis.isElectron) {
      logger.info('[wsproxy] Electron environment → v1');
      return 'v1';
    }
    try {
      const result: { wsproxy_version: 'v1' | 'v2' } =
        await baiClient.scalingGroup.getWsproxyVersion(
          session?.scaling_group,
          session?.project_id,
        );
      logger.info('[wsproxy] backend reported version:', result);
      return result.wsproxy_version;
    } catch (err) {
      logger.error(
        '[wsproxy] getWsproxyVersion() failed; defaulting to v1',
        err,
      );
      return 'v1';
    }
  };

  /**
   * Get proxy URL with proper trailing slash handling.
   *
   * IMPORTANT: Always returns URL with trailing slash to ensure proper
   * path resolution when used with new URL(relativePath, baseURL).
   * Without trailing slash, new URL() treats the last segment as a file
   * and replaces it instead of appending to it.
   *
   * Example:
   * - new URL('conf', 'http://host/v2/') → 'http://host/v2/conf' ✓
   * - new URL('conf', 'http://host/v2')  → 'http://host/conf' ✗
   */
  const getProxyURL = async (wsproxyVersion: string) => {
    let url = 'http://127.0.0.1:5050/';
    // Truthy check covers undefined, null, and empty string. The
    // Backend.AI client initializes `_config._proxyURL = null` by default,
    // and `config.toml` can ship `wsproxy.proxyURL = ""` for environments
    // that rely on the local default. Both cases must fall through to the
    // default URL above instead of overwriting it with a non-string value
    // (which would later crash on `url.endsWith(...)`).
    if (
      // @ts-ignore
      globalThis.__local_proxy?.url
    ) {
      // @ts-ignore
      url = globalThis.__local_proxy.url;
    } else if (baiClient._config.proxyURL) {
      url = baiClient._config.proxyURL;
    }
    // Normalize base URL (remove trailing slash if exists)
    const baseUrl = url.endsWith('/') ? url.slice(0, -1) : url;
    if (session) {
      if (wsproxyVersion !== 'v1') {
        return `${baseUrl}/${wsproxyVersion}/`;
      }
    }
    return `${baseUrl}/`;
  };

  const _resolveV1ProxyUri = async ({
    proxyURL,
    app,
  }: {
    proxyURL: string;
    app: string;
  }) => {
    const param: {
      endpoint: string;
      mode?: string;
      auth_mode?: string;
      session?: string;
      access_key?: string;
      secret_key?: string;
      api_version?: string;
    } = {
      endpoint: baiClient._config.endpoint,
    };
    if (baiClient._config.connectionMode === 'SESSION') {
      param['mode'] = 'SESSION';
      if (baiClient._loginSessionId) {
        param['auth_mode'] = 'header';
        param['session'] = baiClient._loginSessionId;
      } else {
        param['auth_mode'] = 'cookie';
        param['session'] = baiClient._config._session_id;
      }
    } else {
      param['mode'] = 'API';
      param['access_key'] = baiClient._config.accessKey;
      param['secret_key'] = baiClient._config.secretKey;
    }
    param['api_version'] = baiClient.APIMajorVersion;
    // @ts-ignore
    if (globalThis.isElectron && window.__local_proxy?.url === undefined) {
      throw new AppLaunchError(
        'Proxy is not ready yet. Check proxy settings for detail.',
        'configuring',
      );
    }
    const rqst = {
      method: 'PUT',
      body: JSON.stringify(param),
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      uri: new URL('conf', proxyURL).href,
    };
    const response = await sendRequest(rqst);
    if (response === undefined) {
      throw new AppLaunchError(
        t('session.launcher.ProxyConfiguratorNotResponding'),
        'configuring',
      );
    }
    const token = response.token;
    return new URL(
      `proxy/${token}/${session?.row_id}/add?${new URLSearchParams({ app }).toString()}`,
      proxyURL,
    ).href;
  };

  /**
   * Open V2 WsProxy (direct connection) with session and app and port number.
   *
   * @param {string} sessionUuid
   * @param {string} app
   * @param {number} port
   * @param {object | null} envs
   * @param {object | null} args
   */
  const _resolveV2ProxyUri = async ({
    app,
    port = null,
    envs = null,
    args = null,
  }: {
    app: string;
    port: number | null;
    envs?: Record<string, unknown> | null;
    args?: Record<string, unknown> | null;
  }) => {
    try {
      const loginSessionToken = baiClient._config._session_id;
      const tokenResponse = await baiClient.computeSession.startService(
        loginSessionToken,
        session?.row_id,
        app,
        port,
        envs,
        args,
      );

      if (tokenResponse === undefined) {
        // The manager answered but without a token payload. This is NOT the
        // proxy configurator (v1 `/conf`) case — the AppProxy coordinator has
        // not been contacted at this point in the flow (FR-3478).
        throw new AppLaunchError(
          t('session.appLauncher.FailedToStartAppService'),
          'configuring',
        );
      }
      const token = tokenResponse.token;
      return new URL(
        `v2/proxy/${token}/${session?.row_id}/add?${new URLSearchParams({ app }).toString()}`,
        tokenResponse.wsproxy_addr,
      ).href;
    } catch (err) {
      // Wrap in AppLaunchError if not already
      if (err instanceof AppLaunchError) {
        throw err;
      }
      // Detect "session not accessible" on session lookup. The manager
      // scopes session lookups by the *current* access key; if the
      // session was created under a different AK (or was terminated
      // between page render and click), the lookup returns 404 /
      // "session not found", which is misleading to end users (FR-2586).
      if (isSessionNotFoundError(err)) {
        throw new AppLaunchError(
          t('session.appLauncher.SessionNotAccessible'),
          'configuring',
          err,
        );
      }
      // The Backend.AI client rejects with a plain object
      // (`{ statusCode, title, msg, error_code, ... }`), never an Error, so
      // resolve the manager's own message instead of pattern-matching on
      // `instanceof Error` — that check made every start-service failure
      // surface as "Proxy configurator is not responding." (FR-3478).
      throw new AppLaunchError(
        getUnresponsiveServerMessage(err) ??
          resolveStartServiceErrorMessage(
            err,
            getErrorMessage,
            t('session.appLauncher.FailedToStartAppService'),
          ),
        'configuring',
        err,
      );
    }
  };

  /**
   * Close wsproxy connection for a specific app.
   * Used when re-launching apps like tensorboard that need to be restarted with different args.
   */
  const _close_wsproxy = async (app: string) => {
    const wsproxyVersion = await getWSProxyVersion();
    const proxyURL = await getProxyURL(wsproxyVersion);
    // The local v1 proxy now requires the per-instance secret token returned
    // by /conf for the /delete route (FR-3227). The v2 remote App Proxy keeps
    // using the access key. If the token cannot be obtained (e.g. /conf is
    // rejected), fail the cleanup gracefully rather than hitting
    // `/proxy/undefined/...`.
    let token: string;
    try {
      token =
        wsproxyVersion === 'v1'
          ? await requestLocalProxyToken(baiClient, proxyURL)
          : baiClient._config.accessKey;
    } catch (err) {
      logger.error(
        '[wsproxy] failed to obtain local proxy token for cleanup',
        err,
      );
      return false;
    }

    const uri = new URL(
      `proxy/${token}/${session?.row_id}/delete?${new URLSearchParams({ app }).toString()}`,
      proxyURL,
    );

    const permitKey = localStorage.getItem(PERMIT_KEY_STORAGE_KEY);
    if (permitKey) {
      uri.searchParams.set('permit_key', permitKey);
    }

    const response = await fetch(uri.href, {
      method: 'GET',
      credentials: 'include',
      mode: 'cors',
    });
    return response.ok;
  };

  const _open_wsproxy = async ({
    // sessionUuid,
    app,
    port = null,
    envs,
    args,
    allowedClientIps = [],
    openToPublic = false,
    proxyVersion,
    proxyURL,
  }: {
    app: string;
    port?: number | null;
    envs?: Record<string, unknown>;
    args?: Record<string, unknown>;
    allowedClientIps?: Array<string>;
    openToPublic?: boolean;
    proxyVersion: string;
    proxyURL: string;
  }) => {
    if (!session?.service_ports) {
      return false;
    }

    const uri =
      proxyVersion === 'v1'
        ? await _resolveV1ProxyUri({
            app,
            proxyURL,
          })
        : await _resolveV2ProxyUri({ app, port: null, envs, args });

    const servicePortInfo = JSON.parse(session?.service_ports || '{}').find(
      ({ name }: { name?: string }) => name === app,
    );

    if (_.isEmpty(servicePortInfo)) {
      throw new AppLaunchError(
        `Service port not found for app: ${app}`,
        'configuring',
      );
    }

    if (!uri) {
      throw new AppLaunchError('Failed to resolve proxy URI', 'configuring');
    }

    const searchParams = new URLSearchParams();

    if (port !== null && port > 1024 && port < 65535) {
      searchParams.set('port', port.toString());
    }
    if (openToPublic) {
      searchParams.set('open_to_public', 'true');
      const normalizedClientIps = normalizeAllowedClientIps(allowedClientIps);
      if (normalizedClientIps.length > 0) {
        searchParams.set('allowed_client_ips', normalizedClientIps.join(','));
      }
    }
    if (_.keys(envs).length > 0) {
      searchParams.set('envs', JSON.stringify(envs));
    }
    if (_.keys(args).length > 0) {
      searchParams.set('args', JSON.stringify(args));
    }

    if (debugOptions?.subdomain) {
      searchParams.set('subdomain', debugOptions?.subdomain);
    }
    if (servicePortInfo.is_inference) {
      searchParams.set('is_inference', 'true');
    }
    const getAppProtocol = (appName: string, defaultProtocol: string) => {
      const protocolMap: Record<string, string> = {
        vnc: 'vnc',
        xrdp: 'rdp',
        sshd: 'tcp',
        'vscode-desktop': 'tcp',
      };
      return protocolMap[appName] || defaultProtocol;
    };

    searchParams.set(
      'protocol',
      getAppProtocol(app, servicePortInfo.protocol || 'tcp'),
    );

    const rqst_proxy = {
      method: 'GET',
      app: app,
      uri: `${uri}&${searchParams.toString()}`,
    };

    try {
      return await sendRequest(rqst_proxy);
    } catch (err) {
      throw new AppLaunchError(
        getUnresponsiveServerMessage(err) ??
          getErrorMessage(err, 'Failed to connect to coordinator'),
        'requesting',
        err,
      );
    }
  };

  /**
   * Pure data operation that launches an app by coordinating all proxy operations.
   * @returns Promise that resolves with app connection details
   */
  const _launchApp = async ({
    app,
    port,
    envs,
    args,
    openToPublic,
    allowedClientIps,
    onProgress,
  }: {
    app: string;
    port?: number;
    envs?: Record<string, unknown>;
    args?: Record<string, unknown>;
    openToPublic?: boolean;
    allowedClientIps?: Array<string>;
    onProgress?: (progress: { percent: number; stage: string }) => void;
  }) => {
    logger.info('[_launchApp] start', {
      app,
      port,
      session_row_id: session?.row_id,
      session_name: session?.name,
      scaling_group: session?.scaling_group,
      project_id: session?.project_id,
      service_ports_raw: session?.service_ports,
    });

    // vscode-desktop uses sshd service internally
    // Legacy implementation: sendAppName = 'sshd' when app === 'vscode-desktop'
    const serviceAppName = app === 'vscode-desktop' ? 'sshd' : app;

    // Stage 1: Detecting proxy version (0-20%)
    const proxyVersion = await getWSProxyVersion();
    logger.info('[_launchApp] resolved proxyVersion:', proxyVersion);

    // Stage 2: Getting proxy URL (20-40%)
    onProgress?.({ percent: 20, stage: 'configuring' });
    const proxyURL = await getProxyURL(proxyVersion);
    logger.info('[_launchApp] resolved proxyURL:', proxyURL);

    // Stage 3: Adding to socket queue (40-60%)
    onProgress?.({ percent: 40, stage: 'connecting' });
    logger.info('[_launchApp] calling _open_wsproxy...', {
      app: serviceAppName,
      proxyVersion,
      proxyURL,
    });
    const response = await _open_wsproxy({
      app: serviceAppName, // Use actual service name for API call
      port, // Pass as-is (undefined becomes null in _open_wsproxy)
      envs,
      args,
      openToPublic,
      allowedClientIps,
      proxyVersion,
      proxyURL,
    });
    // Log only a narrow summary of the proxy response. The full payload
    // may contain sensitive fields (proxy tokens, permit keys, internal
    // URLs) that should not land in browser logs.
    logger.debug('[_launchApp] _open_wsproxy returned summary:', {
      url: response && typeof response === 'object' ? response.url : undefined,
      port:
        response && typeof response === 'object' ? response.port : undefined,
      reused:
        response && typeof response === 'object' ? response.reused : undefined,
      reuse:
        response && typeof response === 'object' ? response.reuse : undefined,
      status:
        response && typeof response === 'object' ? response.status : undefined,
    });

    if (isSendRequestErrorResponse(response)) {
      throw new AppLaunchError(
        getUnresponsiveServerMessage(response) ??
          getAppProxyErrorMessage(response, 'Failed to configure proxy'),
        'connecting',
        response,
      );
    }

    if (!response || typeof response === 'boolean') {
      logger.error(
        '[_launchApp] _open_wsproxy returned falsy/boolean — throwing AppLaunchError',
        response,
      );
      throw new AppLaunchError('Failed to configure proxy', 'configuring');
    }

    // Stage 4: Connecting to proxy worker (60-100%)
    onProgress?.({ percent: 60, stage: 'connecting' });
    logger.info('[_launchApp] calling _connectToProxyWorker...', response.url);
    const { appConnectUrl, reused, redirectUrl } = await _connectToProxyWorker(
      response.url,
      '',
      !TCP_APPS.includes(app) || globalThis.isElectron, // Enable direct TCP for non-TCP apps, or when running in Electron
    ).catch((err: unknown) => {
      // A timed-out request rejects with sendRequest's own error.
      const message = getUnresponsiveServerMessage(err);
      throw message === undefined
        ? err
        : new AppLaunchError(message, 'connecting', err);
    });
    logger.info('[_launchApp] _connectToProxyWorker returned:', {
      appConnectUrl: appConnectUrl?.href,
      reused,
      redirectUrl,
    });

    // Initialize TCP connection info variables
    let tcpHost: string | null = null;
    let tcpPort: string | null = null;
    let directTCPSupported = false;

    // Extract TCP connection information for TCP apps
    if (TCP_APPS.includes(app)) {
      if (globalThis.isElectron) {
        // Electron environment: Use local proxy port
        tcpHost = '127.0.0.1';
        tcpPort = response.port?.toString() || null;
      } else {
        // Browser environment: Parse redirectUrl for gateway information
        if (!reused) {
          // New connection: Fetch redirect with do-not-redirect parameter
          const redirectCheckUrl = new URL(appConnectUrl.href);
          redirectCheckUrl.searchParams.set('do-not-redirect', 'true');

          // The worker's /setup endpoint answers TCP circuits with
          // `{ redirectURI: '...?directTCP=true&gateway=tcp://host:port' }`.
          // Any failure here used to be swallowed, letting the launcher render
          // a bogus `127.0.0.1:undefined` connection dialog — surface each
          // failure as a launch error instead, like the Lit-era launcher did.
          // (FR-3359)
          let redirectURI: string | undefined;
          try {
            const result = await sendRequest({
              method: 'GET',
              uri: redirectCheckUrl.href,
            });
            if (isSendRequestErrorResponse(result)) throw result;
            redirectURI = result?.redirectURI;
          } catch (error) {
            logger.error('Failed to fetch TCP connection info:', error);
            throw new AppLaunchError(
              getUnresponsiveServerMessage(error) ??
                t('session.launcher.ProxyNotReady'),
              'connecting',
              error,
            );
          }
          if (!redirectURI) {
            throw new AppLaunchError(
              t('session.launcher.ProxyNotReady'),
              'connecting',
            );
          }

          let redirectURL: URL;
          try {
            redirectURL = new URL(redirectURI);
          } catch (error) {
            throw new AppLaunchError(
              t('session.InvalidRedirectURL'),
              'connecting',
              error instanceof Error ? error : undefined,
            );
          }

          // Check if directTCP is supported
          directTCPSupported =
            redirectURL.searchParams.get('directTCP') === 'true';
          if (!directTCPSupported) {
            throw new AppLaunchError(
              t('session.launcher.ProxyDirectTCPNotSupported'),
              'connecting',
            );
          }

          // Extract gateway URI
          const gatewayURI = redirectURL.searchParams.get('gateway');
          if (!gatewayURI) {
            throw new AppLaunchError(
              t('session.launcher.ProxyNotReady'),
              'connecting',
            );
          }

          try {
            // Parse gateway URL (format: tcp://host:port)
            const gatewayURL = new URL(gatewayURI.replace('tcp', 'http'));
            tcpHost = gatewayURL.hostname;
            tcpPort = gatewayURL.port;
          } catch (error) {
            throw new AppLaunchError(
              t('session.InvalidRedirectURL'),
              'connecting',
              error instanceof Error ? error : undefined,
            );
          }
        } else {
          // Reused connection: Use appConnectUrl directly
          tcpHost = appConnectUrl.hostname;
          tcpPort = appConnectUrl.port;
          directTCPSupported = true; // Assume supported for reused connections
        }
      }
    }

    // Handle generic TCP apps (non-standard protocols). TCP_APPS are already
    // fully resolved above, so skip them here to avoid a redundant fetch.
    if (
      !TCP_APPS.includes(app) &&
      response.url?.includes('protocol=tcp') &&
      redirectUrl
    ) {
      try {
        const redirectBody = await sendRequest({
          method: 'GET',
          uri: redirectUrl,
        });
        if (isSendRequestErrorResponse(redirectBody)) throw redirectBody;
        const finalUrl = redirectBody?.redirect;

        if (finalUrl) {
          const decodedUrl = decodeURIComponent(finalUrl);

          // Extract gateway from URL (format: gateway=tcp://host:port)
          const gatewayMatch = decodedUrl.match(
            /gateway=tcp:\/\/([^:]+):(\d+)/,
          );

          if (gatewayMatch) {
            const [, gatewayHost, gatewayPort] = gatewayMatch;

            if (gatewayHost && gatewayPort) {
              tcpHost = gatewayHost;
              tcpPort = gatewayPort;
              directTCPSupported = true;
            }
          }
        }
      } catch (error) {
        logger.error('Failed to parse generic TCP app URL:', error);
        throw new AppLaunchError(
          getUnresponsiveServerMessage(error) ??
            t('session.launcher.ProxyNotReady'),
          'connecting',
          error,
        );
      }
      // The TCP connection dialog is useless without a resolved gateway —
      // fail the launch instead of showing `127.0.0.1:undefined`. (FR-3359)
      if (!tcpHost || !tcpPort) {
        throw new AppLaunchError(
          t('session.launcher.ProxyNotReady'),
          'connecting',
        );
      }
    }

    // Validate TCP connection info before returning. Reaching this point
    // without a host/port means the connection dialog would render
    // `127.0.0.1:undefined` — fail the launch visibly instead. (FR-3359)
    if (TCP_APPS.includes(app) && (!tcpHost || !tcpPort)) {
      logger.error(`TCP connection info not available for ${app}.`, {
        tcpHost,
        tcpPort,
        directTCPSupported,
        isElectron: globalThis.isElectron,
        reused,
      });
      throw new AppLaunchError(
        t('session.launcher.ProxyNotReady'),
        'connecting',
      );
    }

    onProgress?.({ percent: 100, stage: 'connected' });

    const result = {
      appConnectUrl,
      reused,
      redirectUrl,
      tcpHost,
      tcpPort,
      directTCPSupported,
    };
    logger.info('[_launchApp] resolved final workInfo:', {
      appConnectUrl: appConnectUrl?.href,
      reused,
      redirectUrl,
      tcpHost,
      tcpPort,
      directTCPSupported,
    });
    return result;
  };

  /**
   * Launch an app with full notification integration.
   * This is the main public API that combines data operations with UI feedback.
   */
  const launchAppWithNotification = ({
    app,
    port,
    envs,
    args,
    openToPublic,
    allowedClientIps,
    onPrepared,
  }: {
    app: string;
    port?: number;
    envs?: Record<string, unknown>;
    args?: Record<string, unknown>;
    openToPublic?: boolean;
    allowedClientIps?: Array<string>;
    onPrepared?: (workInfo: Awaited<ReturnType<typeof _launchApp>>) => void;
  }) => {
    const notificationKey = `${appNotificationKey}-${app}`;
    const appName = app === 'ttyd' ? 'Console' : app;

    // Create promise that will drive the notification lifecycle
    const launchPromise = _launchApp({
      app,
      port,
      envs,
      args,
      openToPublic,
      allowedClientIps,
      onProgress: (progress) => {
        // Update notification with progress during stages
        upsertNotification({
          key: notificationKey,
          backgroundTask: {
            status: 'pending',
            percent: progress.percent,
          },
          description: getStageDescription(progress.stage, appName),
          skipDesktopNotification: true,
        });
      },
    });

    // Initial notification with promise-based lifecycle
    upsertNotification({
      key: notificationKey,
      message: (
        <span>
          {t('general.Session')}:&nbsp;
          <BAILink
            style={{ fontWeight: 'normal' }}
            onClick={() => {
              const newSearchParams = new URLSearchParams(location.search);
              newSearchParams.set('sessionDetail', session?.row_id || '');
              webuiNavigate({
                pathname: buildProjectPath('session'),
                search: newSearchParams.toString(),
              });
            }}
          >
            {session?.name}
          </BAILink>
        </span>
      ),
      description: t('session.appLauncher.LaunchingApp', { appName }),
      duration: 0,
      open: true,
      backgroundTask: {
        promise: launchPromise,
        status: 'pending',
        percent: 0,
        onChange: {
          resolved: (data) => {
            onPrepared?.(data);

            return {
              description: t('session.appLauncher.Prepared'),
              backgroundTask: {
                percent: 100,
                status: 'resolved',
              },
              duration: 3,
            };
          },
          rejected: (error: any) => {
            return {
              description:
                getDuringCommitMessage(
                  error instanceof AppLaunchError ? error.originalError : error,
                ) ?? getErrorMessage(error),
              extraDescription: buildAppLaunchFailureExtraDescription(error),
              duration: 0, // Persistent error notification
            };
          },
        },
      },
    });

    return launchPromise;
  };

  const _sleep = async (ms: number) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
  };

  /**
   * Retry a request with backoff for server errors (500, 501, 502).
   *
   * @param request - Request configuration object
   * @param maxRetries - Maximum number of retry attempts
   * @param delayMs - Delay between retries in milliseconds
   * @returns Result of the request
   */
  const _retryRequestWithBackoff = async (
    request: any,
    maxRetries: number = MAX_RETRY_ATTEMPTS,
    delayMs: number = RETRY_DELAY_MS,
  ): Promise<any> => {
    let lastResult;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      lastResult = await sendRequest(request);

      // Check if we got a server error response
      const isServerError =
        typeof lastResult === 'object' &&
        lastResult?.status &&
        SERVER_ERROR_CODES.includes(lastResult.status);

      if (!isServerError) {
        return lastResult;
      }

      // Wait before retrying (but not after the last attempt)
      if (attempt < maxRetries - 1) {
        await _sleep(delayMs);
      }
    }

    // If all retries failed, return last result
    return lastResult;
  };

  /**
   * Add permit key from localStorage to URL if available.
   *
   * @param url - Base URL to add permit key to
   * @returns URL with permit key parameter added (if available)
   */
  const _addPermitKeyToUrl = (url: URL): URL => {
    const permitKey = localStorage.getItem(PERMIT_KEY_STORAGE_KEY);
    if (permitKey) {
      url.searchParams.set('permit_key', permitKey);
    }
    return url;
  };

  /**
   * Extract and save permit key from redirect URL to localStorage.
   *
   * @param redirectUrl - URL containing permit_key parameter
   */
  const _savePermitKey = (redirectUrl: URL): void => {
    const permitKey = redirectUrl.searchParams.get('permit_key');
    if (permitKey && permitKey.length > 0) {
      localStorage.setItem(PERMIT_KEY_STORAGE_KEY, permitKey);
    }
  };

  const _connectToProxyWorker = async (
    url: string,
    urlPostfix: string,
    executeRedirectRequest: boolean = true,
  ) => {
    // Initialize base URL with permit key if available
    let targetUrl = _addPermitKeyToUrl(new URL(url + urlPostfix));

    // Request permit key from proxy
    const permitKeyRequest = {
      method: 'GET',
      uri: targetUrl.href,
      headers: { Accept: 'application/json' },
    };

    const response = await sendRequest(permitKeyRequest);

    if (response.error_code) {
      throw response;
    }

    // The App Proxy Coordinator allocates a worker for the circuit at this
    // `/v2/proxy/auth` (`proxy`) step (`add_circuit` → `pick_worker`). When no
    // worker slot is free — e.g. the TCP worker's port pool is exhausted — it
    // responds with HTTP 503 `WorkerNotAvailable` ("Worker not available.").
    // `sendRequest` returns that as a `{ status, statusText, body }` object (it
    // only throws on network errors), and the `error_code` check above only
    // catches HTTP-200 logical errors, so without this guard the 503 falls
    // through to the fallback request below and the launcher ends up rendering
    // a bogus `127.0.0.1` connection dialog instead of the error. Surface the
    // backend message instead. (FR-3027)
    if (isSendRequestErrorResponse(response)) {
      throw new AppLaunchError(
        getUnresponsiveServerMessage(response) ??
          getAppProxyErrorMessage(
            response,
            'Failed to allocate an app proxy worker.',
          ),
        'connecting',
        response,
      );
    }

    // Handle successful response with redirect_url
    if (response?.redirect_url) {
      const redirectUrl = new URL(response.redirect_url);

      // Save permit key for reuse
      _savePermitKey(redirectUrl);

      const isReused = response.reuse || false;

      // Execute redirect request if needed (for new permits)
      if (executeRedirectRequest && !isReused) {
        const redirectRequest = {
          method: 'GET',
          uri: redirectUrl.href,
          mode: 'no-cors',
          redirect: 'follow',
          credentials: 'include',
        };

        await _retryRequestWithBackoff(redirectRequest);
      }

      // Use redirect URL as final target
      targetUrl = _addPermitKeyToUrl(redirectUrl);

      return {
        appConnectUrl: targetUrl,
        reused: isReused,
        redirectUrl: response.redirect_url,
      };
    }

    // Fallback: No redirect_url, use original URL with retry
    targetUrl = _addPermitKeyToUrl(new URL(url + urlPostfix));

    const fallbackRequest = {
      method: 'GET',
      uri: targetUrl.href,
      mode: 'no-cors',
      redirect: 'follow',
      credentials: 'include',
    };

    await _retryRequestWithBackoff(fallbackRequest);

    return {
      appConnectUrl: targetUrl,
      reused: false,
      redirectUrl: null,
    };
  };

  return {
    /**
     * Convenience method to launch terminal (ttyd) app.
     * Uses the new launchApp() wrapper with full notification integration.
     */
    runTerminal: ({
      openToPublic = false,
      allowedClientIps = [],
    }: {
      openToPublic?: boolean;
      allowedClientIps?: Array<string>;
    }) => {
      return launchAppWithNotification({
        app: 'ttyd',
        openToPublic,
        allowedClientIps,
        onPrepared(workInfo) {
          // Auto-open window after 1 second
          setTimeout(() => {
            globalThis.open(workInfo.appConnectUrl?.href || '', '_blank');
          }, 1000);
        },
      });
    },
    /**
     * Convenience method to launch Jupyter Notebook app.
     * Uses the new launchApp() wrapper with full notification integration.
     */
    runJupyter: ({
      openToPublic = false,
      allowedClientIps = [],
    }: {
      openToPublic?: boolean;
      allowedClientIps?: Array<string>;
    }) => {
      return launchAppWithNotification({
        app: 'jupyter',
        openToPublic,
        allowedClientIps,
      });
    },
    /**
     * Convenience method to launch JupyterLab app.
     * Uses the new launchApp() wrapper with full notification integration.
     */
    runJupyterLab: ({
      openToPublic = false,
      allowedClientIps = [],
    }: {
      openToPublic?: boolean;
      allowedClientIps?: Array<string>;
    }) => {
      return launchAppWithNotification({
        app: 'jupyterlab',
        openToPublic,
        allowedClientIps,
      });
    },
    /**
     * Convenience method to launch VSCode app.
     * Uses the new launchApp() wrapper with full notification integration.
     */
    runVSCode: ({
      openToPublic = false,
      allowedClientIps = [],
    }: {
      openToPublic?: boolean;
      allowedClientIps?: Array<string>;
    }) => {
      return launchAppWithNotification({
        app: 'vscode',
        openToPublic,
        allowedClientIps,
      });
    },
    /**
     * Main API to launch any app with notification integration.
     */
    launchAppWithNotification,
    /**
     * Lower-level launch API that returns the resolved work info via promise
     * without going through the notification lifecycle. Use this where a
     * progress toast would be redundant — e.g. the EduAppLauncher page, whose
     * card UI already shows per-step progress, so driving a toast through the
     * app-wide `NotificationHost` would only duplicate that display.
     *
     * Throws `AppLaunchError` for known failure stages (e.g. service port
     * missing → stage `'configuring'`).
     */
    launchApp: _launchApp,
    /**
     * Close wsproxy connection for a specific app.
     * Used when re-launching apps like tensorboard that need to be restarted with different args.
     */
    closeWsproxy: _close_wsproxy,
  };
};

/**
 * Detect a "session not found" response from the manager.
 *
 * The manager looks up sessions scoped by the *current* access key. The
 * most common cause of a 404 from the `start-service` endpoint is an
 * access-key mismatch — the session was created under a different keypair
 * (e.g. the user switched access keys after creating it), so the lookup
 * returns HTTP 404 even though the session still exists. The same 404
 * also surfaces when the session was genuinely terminated between page
 * render and the user's click; we cannot disambiguate the two cases from
 * the response, so the user-facing copy covers both.
 *
 * Called exclusively from `_resolveV2ProxyUri`'s catch (the `startService`
 * call site). The manager produces a `SessionNotFound` exception there with
 * varying English titles (`"No such session."`, `"Session ... not found"`,
 * etc.), so branching on title wording is fragile — it breaks on wording
 * changes, locale-translated manager responses, and `_wrapWithPromise`
 * reformatting (it concatenates `statusText` into `title`, which is empty
 * on some manager versions).
 *
 * A bare `statusCode === 404` is not enough either: start-service also
 * returns 404 for a missing *app* (`error_code: "backendai_read_not-found"`,
 * e.g. the app name is not in the session's service_ports), which must NOT
 * be presented as "session not accessible". Manager ≥24.09 sends a stable
 * `error_code` ("{domain}_{operation}_{detail}"), so when one is present we
 * exclude that one known app-not-found code; when absent (older managers)
 * we keep the 404-only heuristic from FR-2586.
 */
export function isSessionNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { statusCode?: unknown; error_code?: unknown };
  if (e.statusCode !== 404) return false;
  if (typeof e.error_code === 'string') {
    // `backendai_read_not-found` means the *app* is absent from service_ports,
    // not the session. Deliberately a denylist rather than an allowlist on the
    // `session_` domain: this backend contract cannot be verified from the
    // frontend, so an unrecognized code must keep the FR-2586 behaviour instead
    // of silently dropping the localized recovery guidance.
    return e.error_code !== 'backendai_read_not-found';
  }
  return true;
}

// Custom error class for app launch errors
export class AppLaunchError extends Error {
  stage: 'detecting' | 'configuring' | 'requesting' | 'connecting';
  // The Backend.AI client rejects with a plain object, not an Error
  // (see `_wrapWithPromise` in packages/backend.ai-client), so this must be
  // `unknown` — typing it `Error` silently dropped the manager's payload
  // (statusCode/error_code/traceback) at wrap time (FR-3478).
  originalError?: unknown;

  constructor(
    message: string,
    stage: 'detecting' | 'configuring' | 'requesting' | 'connecting',
    originalError?: unknown,
  ) {
    super(message);
    this.name = 'AppLaunchError';
    this.stage = stage;
    this.originalError = originalError;
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppLaunchError);
    }
  }
}

/**
 * Resolve the user-facing message for a start-service rejection.
 *
 * The client's `message` is a debug string ("server responded failure:
 * 503 Service Unavailable - …") and its `msg` is always undefined —
 * `_wrapWithPromise` copies it off the fetch `Response`, which never carries
 * one. The clean manager text lives in `description` / `response.msg`, so
 * slot it into the resolver's preferred field before delegating.
 */
export function resolveStartServiceErrorMessage(
  err: unknown,
  getErrorMessage: (error: unknown, defaultMessage?: string) => string,
  fallback: string,
): string {
  if (err && typeof err === 'object' && !(err instanceof Error)) {
    const e = err as {
      msg?: unknown;
      description?: unknown;
      response?: { msg?: unknown; title?: unknown } | null;
    };
    const clean = [
      e.msg,
      e.description,
      e.response?.msg,
      e.response?.title,
    ].find((v): v is string => typeof v === 'string' && v.length > 0);
    if (clean) {
      return getErrorMessage({ ...e, msg: clean }, fallback);
    }
  }
  return getErrorMessage(err, fallback);
}

/**
 * Diagnostic payload for the failure notification's copyable details.
 * Prefers the original rejection (manager problem+json with
 * statusCode/error_code/traceback) over the AppLaunchError wrapper stack.
 * `requestParameters` is omitted: it echoes the raw start-service request
 * body — login_session_token and possibly secret-bearing app envs/args.
 * A {@link sendRequest} error response keeps its `body` only when it is JSON:
 * a gateway's error page can quote the request URL and its proxy token.
 */
export function buildAppLaunchFailureExtraDescription(
  error: unknown,
): string | undefined {
  const original =
    error && typeof error === 'object' && 'originalError' in error
      ? (error as { originalError?: unknown }).originalError
      : undefined;
  if (original instanceof Error) {
    return original.stack;
  }
  if (original && typeof original === 'object') {
    const omitted =
      'body' in original && !_.isPlainObject(original.body)
        ? ['requestParameters', 'body']
        : ['requestParameters'];
    return JSON.stringify(_.omit(original, omitted), null, 2);
  }
  if (original) {
    return JSON.stringify(original, null, 2);
  }
  const e = error as { stack?: string } | null | undefined;
  return e?.stack || JSON.stringify(error, null, 2);
}

/**
 * Detect the error-object shape that {@link sendRequest} resolves to for non-OK
 * HTTP responses (`{ status, statusText, body }`). It returns this object
 * instead of throwing so retry logic can inspect the status code; call sites
 * that are not retrying must check for it explicitly, otherwise an error
 * response (which carries no success payload) flows downstream as a
 * pseudo-success. (FR-3027)
 */
export function isSendRequestErrorResponse(
  response: unknown,
): response is { status: number; statusText?: string; body?: unknown } {
  return (
    typeof response === 'object' &&
    response !== null &&
    typeof (response as { status?: unknown }).status === 'number' &&
    (response as { status: number }).status >= 400
  );
}

/** `commit_status` of a session whose image commit is running. */
const COMMIT_STATUS_ONGOING = 'ongoing';

/**
 * The HTTP status of a 5xx failure whose body is not a JSON object (e.g. a
 * gateway's 504 page, HTML or plain text), or `undefined` for any other failure.
 * Takes either the Backend.AI client's rejection (`statusCode`, `response`)
 * or a {@link sendRequest} error response (`status`, `body`).
 */
export function getNonJsonServerFailureStatus(
  failure: unknown,
): number | undefined {
  if (!failure || typeof failure !== 'object' || failure instanceof Error) {
    return undefined;
  }
  const f = failure as {
    statusCode?: unknown;
    response?: unknown;
    status?: unknown;
    body?: unknown;
  };
  const isClientRejection = 'statusCode' in f;
  const status = isClientRejection ? f.statusCode : f.status;
  const body = isClientRejection ? f.response : f.body;
  if (typeof status !== 'number' || status < 500) return undefined;
  return _.isPlainObject(body) ? undefined : status;
}

/**
 * Whether a launch failure is one a server under an image commit produces:
 * a 5xx without a JSON body, a {@link sendRequest} timeout, or the client's
 * own timeout (408).
 */
export function isServerUnresponsiveFailure(failure: unknown): boolean {
  if (failure instanceof Error) {
    return failure.name === PROXY_REQUEST_TIMEOUT_ERROR_NAME;
  }
  if (getNonJsonServerFailureStatus(failure) !== undefined) return true;
  return (
    _.isPlainObject(failure) &&
    (failure as { statusCode?: unknown }).statusCode === 408
  );
}

/** Whether {@link sendRequest} failed without the browser seeing a response. */
function isProxyNetworkFailure(failure: unknown): boolean {
  return failure instanceof Error && failure.name === PROXY_NETWORK_ERROR_NAME;
}

/**
 * Extract a human-readable message from a {@link sendRequest} error response.
 *
 * App Proxy errors are Backend.AI problem+json bodies
 * (`{ type, title, error_code, msg? }`), e.g. HTTP 503 `WorkerNotAvailable`
 * with `title: "Worker not available."`. Prefer `msg` / `title` / `message`
 * from the parsed body, then fall back to `statusText`, then the default.
 * A text body is a gateway's page, which can quote the request URL and its
 * proxy token, so it is never the message.
 */
export function getAppProxyErrorMessage(
  response: { status: number; statusText?: string; body?: unknown },
  fallback: string,
): string {
  const body = response.body;
  if (body && typeof body === 'object') {
    const { msg, title, message } = body as {
      msg?: unknown;
      title?: unknown;
      message?: unknown;
    };
    const candidate = msg ?? title ?? message;
    if (typeof candidate === 'string' && candidate.length > 0) {
      return candidate;
    }
  }
  if (response.statusText && response.statusText.length > 0) {
    return response.statusText;
  }
  return fallback;
}

// A stale or dead local wsproxy gateway (see `manager.js`'s `/add` route)
// can hand back a port whose redirect target never responds — without a
// timeout, `fetch()` hangs indefinitely and the launcher's progress UI is
// stuck on "Adding kernel to socket queue..." forever. Bound every proxy
// request so a dead target fails visibly instead.
const PROXY_REQUEST_TIMEOUT_MS = 30000;
const PROXY_REQUEST_TIMEOUT_ERROR_NAME = 'ProxyRequestTimeoutError';
const PROXY_NETWORK_ERROR_NAME = 'ProxyNetworkError';

/**
 * Send a request and return the response body.
 * For error status codes, returns an object with status information for retry logic.
 *
 * @param request - Request configuration object
 * @returns Parsed response body or error object with status
 */
interface SendRequestConfig extends RequestInit {
  uri: string;
  method?: string;
}
export async function sendRequest(request: SendRequestConfig) {
  try {
    if (request.method === 'GET') {
      request.body = undefined;
    }

    const resp = await fetch(request.uri, {
      ...request,
      signal: request.signal ?? AbortSignal.timeout(PROXY_REQUEST_TIMEOUT_MS),
    });
    const contentType = resp.headers.get('Content-Type');

    let body;
    if (contentType === null) {
      body = resp.ok;
    } else if (
      contentType.startsWith('application/json') ||
      contentType.startsWith('application/problem+json')
    ) {
      body = await resp.json();
    } else if (contentType.startsWith('text/')) {
      body = await resp.text();
    } else {
      body = await resp.blob();
    }

    // For error status codes, return an object with status for retry logic
    if (!resp.ok) {
      return {
        status: resp.status,
        statusText: resp.statusText,
        body: body,
      };
    }

    return body;
  } catch (e) {
    if (e instanceof DOMException && e.name === 'TimeoutError') {
      // request.uri carries the proxy token and permit_key, so it is not
      // repeated (#11956).
      const timeoutError = new Error(
        `Request timed out after ${PROXY_REQUEST_TIMEOUT_MS / 1000} seconds.`,
        { cause: e },
      );
      timeoutError.name = PROXY_REQUEST_TIMEOUT_ERROR_NAME;
      throw timeoutError;
    }
    if (e instanceof TypeError) {
      // fetch's TypeError can quote the request URL, which carries the proxy
      // token and permit_key, so its message is not repeated (#11960).
      const networkError = new Error('Request failed: network error.', {
        cause: e,
      });
      networkError.name = PROXY_NETWORK_ERROR_NAME;
      throw networkError;
    }
    throw new Error(
      `Request failed: ${e instanceof Error ? e.message : 'Unknown error'}`,
      { cause: e },
    );
  }
}
