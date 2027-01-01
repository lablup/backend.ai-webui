/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useWebUINavigate } from '.';
import { useBackendAIAppLauncherFragment$key } from '../__generated__/useBackendAIAppLauncherFragment.graphql';
import { useBackendAIAppLauncherRequestQuery } from '../__generated__/useBackendAIAppLauncherRequestQuery.graphql';
import { useBackendAIAppLauncherStartMutation } from '../__generated__/useBackendAIAppLauncherStartMutation.graphql';
import { isAppSignInAsAdmin } from '../helper/actAsAppSignIn';
import { useSuspendedAppTemplateConfig } from './useAppTemplate';
import { useSetBAINotification } from './useBAINotification';
import { useProjectPath } from './useRouteScope';
import { BAILink, useErrorMessageResolver } from 'backend.ai-ui';
import { atom, useAtomValue, useStore } from 'jotai';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import {
  commitMutation,
  fetchQuery,
  graphql,
  useFragment,
  useRelayEnvironment,
} from 'react-relay';

const POLL_INTERVAL_MS = 2_000;
// A little longer than the 10 minutes the server retries an unreachable kernel.
const LAUNCH_TIMEOUT_MS = 11 * 60_000;
const MAX_CONSECUTIVE_READ_FAILURES = 5;

/** `<session id>:<app>` of each start in flight, shared by every button. */
const launchingAppsAtom = atom<ReadonlySet<string>>(new Set<string>());

const openInNewTab = (url: string) => {
  globalThis.open(url, '_blank', 'noopener,noreferrer');
};

export const useBackendAIAppLauncher = (
  sessionFrgmt?: useBackendAIAppLauncherFragment$key | null,
) => {
  'use memo';

  const { t } = useTranslation();
  const { upsertNotification, clearNotification } = useSetBAINotification();
  const { getErrorMessage } = useErrorMessageResolver();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const relayEnvironment = useRelayEnvironment();
  const { appTemplate } = useSuspendedAppTemplateConfig();
  const store = useStore();
  const launchingApps = useAtomValue(launchingAppsAtom);

  const session = useFragment(
    graphql`
      fragment useBackendAIAppLauncherFragment on Session {
        entityId @required(action: NONE)
        name
      }
    `,
    sessionFrgmt,
  );

  const findTemplate = (app: string) =>
    _.find(_.flatten(Object.values(appTemplate)), { name: app });

  const startApp = (sessionId: string, app: string) =>
    new Promise<string>((resolve, reject) => {
      commitMutation<useBackendAIAppLauncherStartMutation>(relayEnvironment, {
        mutation: graphql`
          mutation useBackendAIAppLauncherStartMutation(
            $sessionId: UUID!
            $input: StartSessionAppInput!
          ) {
            startSessionApp(sessionId: $sessionId, input: $input) {
              fieldId
            }
          }
        `,
        variables: { sessionId, input: { name: app } },
        onCompleted: (response, errors) => {
          if (errors?.length) {
            reject(new Error(_.map(errors, 'message').join('\n')));
          } else {
            resolve(response.startSessionApp.fieldId);
          }
        },
        onError: reject,
      });
    });

  const readRequest = async (id: string) => {
    const data = await fetchQuery<useBackendAIAppLauncherRequestQuery>(
      relayEnvironment,
      graphql`
        query useBackendAIAppLauncherRequestQuery($id: UUID!) {
          sessionAppRequest(id: $id) {
            status
            errorMessage
            ingress {
              id
              frontends {
                state
                url
                failureReason
                ingressGatewayGroupPurpose
                previousAddress {
                  port
                  ingressGatewayGroupPurpose
                }
              }
            }
          }
        }
      `,
      { id },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    if (!data?.sessionAppRequest) {
      throw new Error(t('session.appLauncher.FailedToStartAppService'));
    }
    return data.sessionAppRequest;
  };

  /** Resolves with the address of the app once it is open. */
  const waitForAddress = async (requestId: string) => {
    const deadline = Date.now() + LAUNCH_TIMEOUT_MS;
    let readFailures = 0;
    while (Date.now() < deadline) {
      let request: Awaited<ReturnType<typeof readRequest>> | null = null;
      try {
        request = await readRequest(requestId);
        readFailures = 0;
      } catch (error) {
        readFailures += 1;
        if (readFailures >= MAX_CONSECUTIVE_READ_FAILURES) throw error;
      }
      if (request?.status === 'FAILED') {
        throw new Error(
          request.errorMessage ||
            t('session.appLauncher.FailedToStartAppService'),
        );
      }
      if (request?.status === 'SUPERSEDED') {
        throw new Error(t('session.appLauncher.RequestSuperseded'));
      }
      if (request?.status === 'SUCCEEDED') {
        const frontends = request.ingress?.frontends ?? [];
        const open = frontends.find(
          (frontend) =>
            frontend.state !== 'RELEASING' &&
            frontend.url &&
            (frontend.state === 'APPLIED' || frontend.previousAddress),
        );
        if (open?.url) {
          if (isAppSignInAsAdmin(open)) {
            throw new Error(t('actAs.AppSignsInAsAdmin'));
          }
          return open.url;
        }
        if (!_.some(frontends, { state: 'PENDING' })) {
          const failed = _.find(frontends, { state: 'FAILED' });
          throw new Error(
            failed?.failureReason || t('session.appLauncher.NoOpenableAddress'),
          );
        }
      }
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }
    throw new Error(t('session.appLauncher.LaunchTimedOut'));
  };

  /**
   * Starts the app and resolves with the URL to open. `path` is the page of the
   * app to land on; without one the app template's `redirect` decides it.
   */
  const launchApp = async ({ app, path }: { app: string; path?: string }) => {
    if (!session) {
      throw new Error(t('session.appLauncher.FailedToStartAppService'));
    }
    // A Relay or client error carries the server response: keep the sentence only.
    const address = await startApp(session.entityId, app)
      .then(waitForAddress)
      .catch((error) => {
        throw new Error(getErrorMessage(error));
      });
    const url = new URL(address);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error(t('session.appLauncher.ConnectUrlIsNotValid'));
    }
    // The templates keep the path in the `&redirect=<path>` form.
    const [pathname, search] = (
      path ??
      findTemplate(app)?.redirect.replace(/^&redirect=/, '') ??
      ''
    ).split('?');
    if (pathname) {
      url.pathname = url.pathname.replace(/\/$/, '') + pathname;
    }
    if (search) url.search = search;
    return { url: url.href };
  };

  const launchAppWithNotification = ({
    app,
    path,
  }: {
    app: string;
    path?: string;
  }) => {
    if (!session) return;
    const launchKey = `${session.entityId}:${app}`;
    if (store.get(launchingAppsAtom).has(launchKey)) return;
    store.set(
      launchingAppsAtom,
      new Set([...store.get(launchingAppsAtom), launchKey]),
    );

    const appName = findTemplate(app)?.title ?? app;
    const promise = launchApp({ app, path })
      .then(({ url }) => {
        openInNewTab(url);
        return { url };
      })
      .finally(() => {
        store.set(
          launchingAppsAtom,
          new Set(
            [...store.get(launchingAppsAtom)].filter((k) => k !== launchKey),
          ),
        );
      });

    const key = `session-app-${launchKey}`;
    // An upsert merges, so the previous run's link and message must go first.
    clearNotification(key);
    upsertNotification({
      key,
      message: (
        <span>
          {t('general.Session')}:&nbsp;
          <BAILink
            style={{ fontWeight: 'normal' }}
            onClick={() => {
              const searchParams = new URLSearchParams(location.search);
              searchParams.set('sessionDetail', session.entityId);
              webuiNavigate({
                pathname: buildProjectPath('session'),
                search: searchParams.toString(),
              });
            }}
          >
            {session.name}
          </BAILink>
        </span>
      ),
      description: t('session.appLauncher.LaunchingApp', { appName }),
      duration: 0,
      open: true,
      backgroundTask: {
        promise,
        status: 'pending',
        onChange: {
          // A popup blocker can stop the tab after the wait: keep a link.
          resolved: ({ url }) => ({
            description: t('session.appLauncher.Prepared'),
            toText: t('eduapi.OpenAppInNewWindow'),
            onAction: () => openInNewTab(url),
            backgroundTask: { status: 'resolved', percent: 100 },
            duration: 0,
          }),
          rejected: (error: unknown) => ({
            description: getErrorMessage(error),
            duration: 0,
          }),
        },
      },
    });
  };

  return {
    launchApp,
    launchAppWithNotification,
    isLaunching: (app: string) =>
      !!session && launchingApps.has(`${session.entityId}:${app}`),
  };
};
