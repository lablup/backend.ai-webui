/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/**
 * Finds or creates the session a launcher link asks for, waits until it runs and
 * opens the app.
 */
import type { EduAppLauncherCreateMutation } from '../../../__generated__/EduAppLauncherCreateMutation.graphql';
import type { EduAppLauncherMyTemplateQuery } from '../../../__generated__/EduAppLauncherMyTemplateQuery.graphql';
import type { EduAppLauncherProjectTemplateQuery } from '../../../__generated__/EduAppLauncherProjectTemplateQuery.graphql';
import type { EduAppLauncherReasonQuery } from '../../../__generated__/EduAppLauncherReasonQuery.graphql';
import type { EduAppLauncherSessionQuery } from '../../../__generated__/EduAppLauncherSessionQuery.graphql';
import type { EduAppLauncherSessionsQuery } from '../../../__generated__/EduAppLauncherSessionsQuery.graphql';
import type { EduAppLauncherStateQuery } from '../../../__generated__/EduAppLauncherStateQuery.graphql';
import type {
  EduAppLauncherTemplateFragment$data,
  EduAppLauncherTemplateFragment$key,
} from '../../../__generated__/EduAppLauncherTemplateFragment.graphql';
import { toResourceSlotQuantityInput } from '../../../helper/resourceSlotFormValues';
import { useSetBAINotification } from '../../../hooks/useBAINotification';
import { useBackendAIAppLauncher } from '../../../hooks/useBackendAIAppLauncher';
import { useCurrentProjectValue } from '../../../hooks/useCurrentProject';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { Link } from '@lablup/ui-common/Link';
import { Step, Stepper } from '@lablup/ui-common/Stepper';
import {
  BAICard,
  BAIFlex,
  generateRandomString,
  thrownPermissionDeniedCode,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import {
  commitMutation,
  fetchQuery,
  graphql,
  readInlineData,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';

const POLL_INTERVAL_MS = 2_000;
const WAIT_TIMEOUT_MS = 30 * 60_000;
const MAX_CONSECUTIVE_READ_FAILURES = 5;

type LaunchStep = 'session' | 'launch';

type LaunchStage =
  | { name: 'session' }
  | {
      name: 'launching';
      sessionId: string;
      requestedApp: string;
      isReadFailed?: boolean;
    }
  | { name: 'done'; appConnectUrl: string }
  | { name: 'error'; step: LaunchStep; title: string; detail?: string };

/**
 * The resource list to send for the link's `cpu`, `mem`, `cuda-shares` and
 * `cuda-device`, or `undefined` to keep the template's. The server replaces the
 * whole list, so the template's other slots are sent along.
 */
const toRequestedResources = (
  templateSlots: ReadonlyArray<{ slotName: string; quantity: string }>,
  params: Record<string, string>,
) => {
  const requested = _.compact([
    params.cpu ? { slotName: 'cpu', quantity: params.cpu } : null,
    params.mem
      ? // Text that is not a size goes as typed, for the server to reject.
        (toResourceSlotQuantityInput('mem', params.mem, {}) ?? {
          slotName: 'mem',
          quantity: params.mem,
        })
      : null,
    params['cuda-shares']
      ? { slotName: 'cuda.shares', quantity: params['cuda-shares'] }
      : null,
    params['cuda-device']
      ? { slotName: 'cuda.device', quantity: params['cuda-device'] }
      : null,
  ]);
  if (requested.length === 0) return undefined;
  // The server takes one kind of GPU request only.
  const asksGpu = requested.some((slot) => slot.slotName.startsWith('cuda.'));
  const kept = templateSlots.filter(
    (slot) =>
      !(asksGpu && slot.slotName.startsWith('cuda.')) &&
      !_.some(requested, { slotName: slot.slotName }),
  );
  return [
    ...kept.map((slot) => _.pick(slot, 'slotName', 'quantity')),
    ...requested,
  ];
};

const templateFragment = graphql`
  fragment EduAppLauncherTemplateFragment on SessionTemplate @inline {
    entityId
    kernelGroups {
      role
      replicaCount
      bootstrapScript
      environ {
        key
        value
      }
      resourceSlots {
        slotName
        quantity
      }
      shmem {
        expr
      }
      vfolderMounts {
        subpath
        mountDestination
        mountPermission
        vfolder {
          entityId
        }
      }
      image {
        entityId
      }
    }
  }
`;

/**
 * The template's groups to send with the link's values on `main` only, or `null`
 * when an image or a mounted folder of the template is gone. Top level values
 * would replace those of every group.
 */
const toKernelGroups = (
  groups: EduAppLauncherTemplateFragment$data['kernelGroups'],
  params: Record<string, string>,
) => {
  const isGone = groups.some(
    (group) =>
      !group.image || group.vfolderMounts.some((mount) => !mount.vfolder),
  );
  if (isGone) return null;
  return groups.map((group) => {
    const isMain = group.role === 'main';
    const shmem = (isMain && params.shmem) || group.shmem?.expr;
    return {
      role: group.role,
      replicaCount: group.replicaCount,
      imageId: group.image?.entityId,
      resources:
        (isMain && toRequestedResources(group.resourceSlots, params)) ||
        group.resourceSlots.map((slot) => _.pick(slot, 'slotName', 'quantity')),
      shmem: shmem ? { expr: shmem } : undefined,
      environ: group.environ.map((env) => _.pick(env, 'key', 'value')),
      mounts: group.vfolderMounts.map((mount) => ({
        vfolderId: mount.vfolder?.entityId as string,
        subpath: mount.subpath,
        mountDestination: mount.mountDestination,
        mountPermission: mount.mountPermission,
      })),
      bootstrapScript: group.bootstrapScript,
    };
  });
};

const LaunchErrorBanner: React.FC<{ title: string; detail?: string }> = ({
  title,
  detail,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <Banner
      role="alert"
      style={{ marginTop: 16 }}
      status="error"
      title={title}
      description={
        <span style={{ whiteSpace: 'pre-line' }}>
          {_.compact([detail, t('eduapi.RefreshToRetry')]).join('\n')}
        </span>
      }
      endContent={
        <Button
          size="sm"
          variant="destructive"
          onClick={() => window.location.reload()}
          label={t('eduapi.RefreshPage')}
        />
      }
    />
  );
};

const EduAppLauncher: React.FC<{
  /** The link's query parameters, without the token. */
  extraParams: Record<string, string>;
}> = ({ extraParams }) => {
  'use memo';

  const { t } = useTranslation();
  const { upsertNotification } = useSetBAINotification();
  const { getErrorMessage } = useErrorMessageResolver();
  const relayEnvironment = useRelayEnvironment();
  const currentProject = useCurrentProjectValue();
  const hasLaunchedRef = useRef(false);
  const isMountedRef = useRef(false);
  const [stage, setStage] = useState<LaunchStage>({ name: 'session' });

  const notifyFailure = (title: string, detail?: string) =>
    upsertNotification({
      open: true,
      type: 'error',
      message: title,
      description: detail,
      duration: 0,
    });

  const fail = (step: LaunchStep, title: string, detail?: string) => {
    // The page may have been left while a read was in flight.
    if (!isMountedRef.current) return;
    setStage({ name: 'error', step, title, detail });
    notifyFailure(title, detail);
  };

  const handleLaunchSuccess = (appConnectUrl: string) => {
    // A popup blocker can stop this tab: the card keeps a link.
    window.open(appConnectUrl, '_blank', 'noopener,noreferrer');
    setStage({ name: 'done', appConnectUrl });
  };

  const findTemplate = async (name: string) => {
    const filter = { name: { equals: name } };
    const mine = await fetchQuery<EduAppLauncherMyTemplateQuery>(
      relayEnvironment,
      graphql`
        query EduAppLauncherMyTemplateQuery(
          $filter: ScopedSessionTemplateFilter
        ) {
          mySessionTemplates(filter: $filter, limit: 1) {
            items {
              ...EduAppLauncherTemplateFragment
            }
          }
        }
      `,
      { filter },
    ).toPromise();
    const myTemplate = mine?.mySessionTemplates.items[0];
    if (myTemplate || !currentProject.id) return myTemplate;
    try {
      // A document of its own: a refusal answers with no data at all.
      const shared = await fetchQuery<EduAppLauncherProjectTemplateQuery>(
        relayEnvironment,
        graphql`
          query EduAppLauncherProjectTemplateQuery(
            $projectIds: [UUID!]!
            $filter: ScopedSessionTemplateFilter
          ) {
            scopedSessionTemplates(
              scope: { projectIds: $projectIds }
              filter: $filter
              limit: 1
            ) {
              items {
                ...EduAppLauncherTemplateFragment
              }
            }
          }
        `,
        { projectIds: [currentProject.id], filter },
      ).toPromise();
      return shared?.scopedSessionTemplates.items[0];
    } catch (error) {
      if (thrownPermissionDeniedCode(error)) return undefined;
      throw error;
    }
  };

  const createSession = (
    input: EduAppLauncherCreateMutation['variables']['input'],
  ) =>
    new Promise<string>((resolve, reject) => {
      commitMutation<EduAppLauncherCreateMutation>(relayEnvironment, {
        mutation: graphql`
          mutation EduAppLauncherCreateMutation($input: CreateSessionInput!) {
            createSession(input: $input) {
              entityId
            }
          }
        `,
        variables: { input },
        onCompleted: (response, errors) => {
          if (errors?.length) {
            reject(new Error(_.map(errors, 'message').join('\n')));
          } else {
            resolve(response.createSession.entityId);
          }
        },
        onError: reject,
      });
    });

  /**
   * The session of the link: a running or starting one of the same image that
   * has the app, else a new one. `undefined` once `fail` has said why not.
   */
  const findOrCreateSession = async (requestedApp: string) => {
    const templateName =
      extraParams.session_template ||
      extraParams.sessionTemplate ||
      requestedApp;
    const templateRef = await findTemplate(templateName);
    if (!templateRef) {
      fail('session', t('eduapi.NoSessionTemplate'));
      return;
    }
    const template = readInlineData<EduAppLauncherTemplateFragment$key>(
      templateFragment,
      templateRef,
    );
    const mainGroup =
      _.find(template.kernelGroups, { role: 'main' }) ??
      template.kernelGroups[0];

    const found = await fetchQuery<EduAppLauncherSessionsQuery>(
      relayEnvironment,
      graphql`
        query EduAppLauncherSessionsQuery {
          mySessions(
            filter: {
              state: { notIn: [TERMINATED, CANCELLED, STOPPED] }
              sessionType: { in: [INTERACTIVE, BATCH] }
            }
            orderBy: [{ createdAt: DESC }]
            limit: 100
          ) {
            items {
              entityId
              state
              mainKernelGroup {
                imageId
              }
              apps {
                name
              }
            }
          }
        }
      `,
      {},
    ).toPromise();
    const imageId = mainGroup?.image?.entityId;
    // A purged image compares with nothing: the server says why it refuses.
    const sessions = imageId ? (found?.mySessions.items ?? []) : [];
    const sameImage = sessions.filter(
      (session) => session.mainKernelGroup?.imageId === imageId,
    );
    const isEnding = (state: string) =>
      state === 'STOPPING' || state === 'TERMINATING';
    const reusable = sameImage.find(
      (session) =>
        !isEnding(session.state) &&
        _.some(session.apps, { name: requestedApp }),
    );
    if (reusable) return reusable.entityId;
    if (sameImage.length < sessions.length) {
      fail('session', t('eduapi.CannotCreateSessionWithDifferentImage'));
      return;
    }
    const ending = sameImage.find((session) => isEnding(session.state));
    if (ending) {
      fail(
        'session',
        t('eduapi.SessionStatusIsWithReload', { status: ending.state }),
      );
      return;
    }
    if (!currentProject.id) {
      fail('session', t('eduapi.SessionCreationFailed'));
      return;
    }
    const resources = toRequestedResources(
      mainGroup?.resourceSlots ?? [],
      extraParams,
    );
    const kernelGroups =
      template.kernelGroups.length > 1 && (resources || extraParams.shmem)
        ? toKernelGroups(template.kernelGroups, extraParams)
        : undefined;
    if (kernelGroups === null) {
      fail(
        'session',
        t('eduapi.SessionCreationFailed'),
        t('eduapi.TemplateImageOrFolderUnavailable'),
      );
      return;
    }
    return createSession({
      projectId: currentProject.id,
      sessionTemplateId: template.entityId,
      name: `${generateRandomString()}${generateRandomString()}-session`,
      ...(kernelGroups
        ? { kernelGroups }
        : {
            resources,
            shmem: extraParams.shmem ? { expr: extraParams.shmem } : undefined,
          }),
    });
  };

  const readState = async (id: string) => {
    const data = await fetchQuery<EduAppLauncherStateQuery>(
      relayEnvironment,
      graphql`
        query EduAppLauncherStateQuery($id: UUID!) {
          session(id: $id) @catch(to: RESULT) {
            state
          }
        }
      `,
      { id },
    ).toPromise();
    const result = data?.session;
    if (result?.ok) return { session: result.value };
    const [error] = (result?.errors ?? []) as Array<{
      extensions?: { code?: string; rawErrorMessage?: string };
    }>;
    const { code, rawErrorMessage } = error?.extensions ?? {};
    // A refusal stays one however often it is read.
    if (code?.endsWith('_not-found') || code?.endsWith('_forbidden')) {
      return { session: null, refusal: rawErrorMessage };
    }
    throw new Error(rawErrorMessage);
  };

  /** Why the session failed, when the server tells. */
  const readReason = async (id: string) => {
    try {
      const data = await fetchQuery<EduAppLauncherReasonQuery>(
        relayEnvironment,
        graphql`
          query EduAppLauncherReasonQuery($id: UUID!) {
            scopedTransitionHistories(
              target: { type: "session", id: $id }
              filter: { result: { equals: FAILURE } }
              limit: 1
            ) {
              items {
                message
                errorCode
              }
            }
          }
        `,
        { id },
      ).toPromise();
      const latest = data?.scopedTransitionHistories.items[0];
      return latest?.message || latest?.errorCode || undefined;
    } catch {
      return undefined;
    }
  };

  /** `true` once the session runs. */
  const waitUntilRunning = async (id: string) => {
    const deadline = Date.now() + WAIT_TIMEOUT_MS;
    let readFailures = 0;
    while (isMountedRef.current && Date.now() < deadline) {
      try {
        const { session, refusal } = await readState(id);
        readFailures = 0;
        if (!session) {
          fail('session', t('eduapi.SessionNotFound'), refusal);
          return false;
        }
        const { state } = session;
        if (state === 'RUNNING') return true;
        if (
          [
            'STOPPING',
            'STOPPED',
            'TERMINATING',
            'TERMINATED',
            'CANCELLED',
          ].includes(state)
        ) {
          // A failure while preparing is recorded on the way to `TERMINATING`.
          const reason = ['TERMINATING', 'TERMINATED', 'CANCELLED'].includes(
            state,
          )
            ? await readReason(id)
            : undefined;
          fail(
            'session',
            t('eduapi.SessionStatusIsWithReload', { status: state }),
            reason,
          );
          return false;
        }
      } catch (error) {
        readFailures += 1;
        if (readFailures >= MAX_CONSECUTIVE_READ_FAILURES) throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }
    if (isMountedRef.current) {
      fail('session', t('eduapi.SessionStillPreparing'));
    }
    return false;
  };

  const launch = async () => {
    const requestedApp = extraParams.app || 'jupyter';
    try {
      const sessionId =
        extraParams.session_id || (await findOrCreateSession(requestedApp));
      if (sessionId && (await waitUntilRunning(sessionId))) {
        setStage({ name: 'launching', sessionId, requestedApp });
      }
    } catch (error) {
      fail(
        'session',
        t('eduapi.SessionCreationFailed'),
        getErrorMessage(error),
      );
    }
  };

  const onMount = useEffectEvent(() => {
    // StrictMode runs the effect twice; a second run would create a session.
    if (hasLaunchedRef.current) return;
    hasLaunchedRef.current = true;
    launch();
  });
  useEffect(() => {
    isMountedRef.current = true;
    onMount();
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // `Stepper` derives completed/active/upcoming from `activeStep`, so only the
  // error state is passed as an explicit `Step.status`.
  const errorStep =
    stage.name === 'error'
      ? stage.step
      : stage.name === 'launching' && stage.isReadFailed
        ? 'launch'
        : null;
  const currentStep =
    stage.name === 'session' || errorStep === 'session' ? 0 : 1;

  return (
    <BAIFlex
      direction="column"
      align="center"
      justify="center"
      style={{ minHeight: '100vh', padding: 24 }}
    >
      <BAICard
        title={t('eduapi.AppLaunch')}
        style={{ width: '100%', maxWidth: 560 }}
      >
        <Stepper
          orientation="vertical"
          activeStep={currentStep}
          label={t('eduapi.AppLaunch')}
        >
          <Step
            step={0}
            // Only `auto` draws the error glyph on a step not yet reached.
            indicator={errorStep === 'session' ? 'auto' : 'number'}
            label={t('eduapi.PreparingSession')}
            status={errorStep === 'session' ? 'error' : undefined}
          />
          <Step
            step={1}
            indicator={errorStep === 'launch' ? 'auto' : 'number'}
            label={t('eduapi.LaunchingAppStep')}
            status={errorStep === 'launch' ? 'error' : undefined}
          />
        </Stepper>
        {stage.name === 'error' ? (
          <LaunchErrorBanner title={stage.title} detail={stage.detail} />
        ) : null}
        {stage.name === 'launching' ? (
          <ErrorBoundary
            fallbackRender={({ error }) => (
              <LaunchErrorBanner title={getErrorMessage(error)} />
            )}
            onError={(error) => {
              setStage({ ...stage, isReadFailed: true });
              notifyFailure(getErrorMessage(error));
            }}
          >
            <React.Suspense fallback={null}>
              <EduAppSessionLauncher
                sessionId={stage.sessionId}
                requestedApp={stage.requestedApp}
                onLaunched={handleLaunchSuccess}
                onError={(error) => fail('launch', getErrorMessage(error))}
              />
            </React.Suspense>
          </ErrorBoundary>
        ) : null}
        {stage.name === 'done' ? (
          <Banner
            role="status"
            style={{ marginTop: 16 }}
            status="success"
            title={t('eduapi.LaunchCompleted')}
            // `window.open` runs long after any click and may be blocked; this
            // link is a fresh user gesture.
            endContent={
              <Link
                href={stage.appConnectUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('eduapi.OpenAppInNewWindow')}
              </Link>
            }
          />
        ) : null}
      </BAICard>
    </BAIFlex>
  );
};

/**
 * Reads the running session and starts the app once. `launchApp` is not
 * idempotent, so a ref guards StrictMode's second effect run.
 */
const EduAppSessionLauncher: React.FC<{
  sessionId: string;
  requestedApp: string;
  onLaunched: (appConnectUrl: string) => void;
  onError: (error: unknown) => void;
}> = ({ sessionId, requestedApp, onLaunched, onError }) => {
  'use memo';

  const data = useLazyLoadQuery<EduAppLauncherSessionQuery>(
    graphql`
      query EduAppLauncherSessionQuery($id: UUID!) {
        session(id: $id) {
          ...useBackendAIAppLauncherFragment
        }
      }
    `,
    { id: sessionId },
    // The stored record predates `RUNNING`.
    { fetchPolicy: 'network-only' },
  );
  const { launchApp } = useBackendAIAppLauncher(data.session);
  const hasLaunchedRef = useRef(false);

  const onMount = useEffectEvent(() => {
    if (hasLaunchedRef.current) return;
    hasLaunchedRef.current = true;
    launchApp({ app: requestedApp })
      .then(({ url }) => onLaunched(url))
      .catch(onError);
  });
  useEffect(() => {
    onMount();
  }, []);

  return null;
};

export default EduAppLauncher;
