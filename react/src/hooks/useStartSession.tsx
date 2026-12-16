/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '.';
import { useStartSessionCreationQuery } from '../__generated__/useStartSessionCreationQuery.graphql';
import { transformPortValuesToNumbers } from '../components/PortSelectFormItem';
import {
  RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
  UNIFIED_SLOT_TAG_PREFIX,
  isUnifiedAcceleratorSlot,
} from '../components/SessionFormItems/ResourceAllocationFormItems';
import type {
  SessionLauncherFormValue,
  SessionResources,
} from '../pages/SessionLauncherPage/SessionLauncherPage';
import { useSetBAINotification } from './useBAINotification';
import {
  useCurrentProjectValue,
  useCurrentResourceGroupState,
} from './useCurrentProject';
import { useResolveImageReference } from './useDefaultImagesWithFallback';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import {
  generateRandomString,
  toGlobalId,
  toMountCreationConfig,
} from 'backend.ai-ui';
import {
  castArray,
  filter,
  fromPairs,
  groupBy,
  isEmpty,
  isEqual,
  isUndefined,
  map,
  merge,
  omit,
  range,
  toString,
} from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

// Type for successful session creation result
type SessionCreationSuccess = {
  kernelId?: string;
  sessionId: string;
  sessionName: string;
  servicePorts: Array<{ name: string }>;
};
interface CreateSessionInfo {
  kernelName: string;
  sessionName: string;
  // Left `undefined` when the image reference carries no `@arch` suffix, so
  // that `createIfNotExists()` applies its own `x86_64` default. Passing an
  // empty string instead would suppress that default and send a blank
  // architecture to the manager.
  architecture: string | undefined;
  batchTimeout?: string;
  resources: SessionResources;
}

export const SESSION_LAUNCHER_NOTI_PREFIX = 'session-launcher:';

// Field names that have default values in SessionLauncherFormValue
type SessionLauncherDefaultFields =
  | 'sessionType'
  | 'allocationPreset'
  | 'hpcOptimization'
  | 'batch'
  | 'envvars'
  | 'resourceGroup';

// Custom type for environments - mutually exclusive fields
type StartSessionEnvironments = {
  environments:
    | {
        version: string;
        environment?: never;
        image?: never;
        manual?: never;
        customizedTag?: never;
      }
    | {
        version?: never;
        environment: string;
        image?: never;
        manual?: never;
        customizedTag?: never;
      }
    | {
        version?: never;
        environment?: never;
        image?: never;
        manual: string;
        customizedTag?: never;
      };
};

// Type that makes certain fields optional while keeping others required
export type StartSessionValue =
  // Required fields (environments with only version required)
  StartSessionEnvironments &
    // Optional fields from SessionLauncherFormValue
    Partial<Omit<SessionLauncherFormValue, 'environments'>> & {
      /**
       * Explicit target project (group) name for the created session
       * (ADR-0001, FR-3412). When set, `group_name` is pinned to exactly
       * this project instead of the ambient current project.
       * Callers that omit it keep the ambient-project fallback — a
       * sanctioned interim state until they are converted.
       */
      projectName?: string;
      /** Id of `projectName`; the manager takes it for a project of any domain. */
      projectId?: string;
    };

// Type for minimum required values (all fields except those with defaults are required)
export type StartSessionWithDefaultValue = Omit<
  StartSessionValue,
  | SessionLauncherDefaultFields
  | keyof typeof RESOURCE_ALLOCATION_INITIAL_FORM_VALUES
> &
  DeepPartial<
    Pick<
      StartSessionValue,
      | SessionLauncherDefaultFields
      | keyof typeof RESOURCE_ALLOCATION_INITIAL_FORM_VALUES
    >
  > & {
    dependencies?: string[];
  };

export type StartSessionResults = {
  fulfilled?: PromiseFulfilledResult<SessionCreationSuccess>[];
  rejected?: PromiseRejectedResult[];
};

export const useSessionCreationNotification = () => {
  'use memo';

  const { upsertNotification } = useSetBAINotification();
  const relayEnv = useRelayEnvironment();

  const upsertSessionNotification = async (
    successCreations: PromiseFulfilledResult<SessionCreationSuccess>[],
    upsertNotificationOverrides?: Parameters<typeof upsertNotification>,
  ) => {
    const promises = map(successCreations, (creation) => {
      const session = creation.value;
      return fetchQuery<useStartSessionCreationQuery>(
        relayEnv,
        graphql`
          query useStartSessionCreationQuery($id: GlobalIDField!) {
            compute_session_node(id: $id) {
              ...BAINodeNotificationItemFragment
            }
          }
        `,
        {
          id: toGlobalId('ComputeSessionNode', session.sessionId),
        },
      )
        .toPromise()
        .then((queryResult) => {
          const createdSession = queryResult?.compute_session_node ?? null;

          if (createdSession) {
            upsertNotification(
              {
                key: `${SESSION_LAUNCHER_NOTI_PREFIX}${session.sessionId}`,
                node: createdSession,
                open: true,
                duration: 0,
                ...upsertNotificationOverrides?.[0],
              },
              upsertNotificationOverrides?.[1],
            );
          }
        });
    });
    return Promise.allSettled(promises);
  };

  return { upsertSessionNotification };
};

export const useStartSession = () => {
  'use memo';

  const { t } = useTranslation();
  const currentProject = useCurrentProjectValue();
  const { upsertSessionNotification } = useSessionCreationNotification();

  const resolveImageReference = useResolveImageReference();
  const baiClient = useSuspendedBackendaiClient();
  const loginConfig = useEffectiveLoginConfig();

  const [currentGlobalResourceGroup] = useCurrentResourceGroupState();

  const defaultFormValues: DeepPartial<SessionLauncherFormValue> = {
    sessionType: 'interactive',
    // If you set `allocationPreset` to 'custom', `allocationPreset` is not changed automatically any more.
    allocationPreset: 'auto-select',
    hpcOptimization: {
      autoEnabled: true,
    },
    batch: {
      enabled: false,
      command: undefined,
      scheduleDate: undefined,
      timeoutEnabled: false,
      timeout: undefined,
      timeoutUnit: 's',
    },
    envvars: [],
    // set default_session_environment only if set
    ...(loginConfig.default_session_environment && {
      environments: normalizeEnvironmentFormat(
        loginConfig.default_session_environment,
      ),
    }),
    ...omit(RESOURCE_ALLOCATION_INITIAL_FORM_VALUES, ['resource']),
    resourceGroup: currentGlobalResourceGroup || undefined,
  };

  const startSessionWithDefault = (
    minimumValues: StartSessionWithDefaultValue,
  ) => {
    const mergedValue = merge({}, defaultFormValues, minimumValues);
    return startSession(
      mergedValue as SessionLauncherFormValue & {
        dependencies?: string[];
        projectName?: string;
        projectId?: string;
      },
    );
  };
  const startSession = async (
    values: SessionLauncherFormValue & {
      dependencies?: string[];
      projectName?: string;
      projectId?: string;
    },
  ) => {
    // A manual image (the `allowManualImageNameForSession` escape hatch) is
    // used verbatim — the user explicitly typed it, so it must not be
    // rewritten by resolution. `environment` holds a name-only reference (see
    // `normalizeEnvironmentFormat`); config values such as
    // `defaultImportEnvironment` may omit the tag and/or the architecture, so
    // resolve them against the registered image list here to make every
    // caller of `startSession` behave like the launcher form (FR-3462).
    const imageFullName =
      values.environments.manual ||
      (await resolveImageReference(
        values.environments.version || values.environments.environment,
      ));
    // `architecture` stays `undefined` for a reference without `@arch` on
    // purpose — see the note on `CreateSessionInfo.architecture`.
    const [kernelName = '', architecture] = imageFullName?.split('@') ?? [];

    const sessionName = isEmpty(values.sessionName)
      ? generateSessionId()
      : values.sessionName;

    // `projectName` (explicit project contract, FR-3412) wins over the ambient
    // current project; name and id always come from the same one.
    const targetProject =
      values.projectName && values.projectName !== currentProject.name
        ? { name: values.projectName, id: values.projectId }
        : {
            name: values.projectName || currentProject.name,
            id: values.projectId || currentProject.id,
          };
    // The manager refuses a request that names the project both ways.
    const projectParams = targetProject.id
      ? { project_id: targetProject.id }
      : {
          group_name: targetProject.name || undefined,
          domain: baiClient._config.domainName,
        };

    const sessionInfo: CreateSessionInfo = {
      // Basic session information
      sessionName: sessionName,
      kernelName,
      architecture,
      resources: {
        enqueueOnly: true,
        ...projectParams,

        // Session configuration
        type: values.sessionType,
        // Convert multi-node x1 to single-node x1 since they are functionally
        // equivalent but multi-node requires overlay network which may not be
        // configured in all-in-one environments (FR-2381)
        cluster_mode:
          values.cluster_mode === 'multi-node' && values.cluster_size === 1
            ? 'single-node'
            : values.cluster_mode,
        cluster_size: values.cluster_size,
        maxWaitSeconds: 15,
        reuseIfExists: values.reuseIfExists ?? false,

        // Batch mode settings (optional)
        ...(values.sessionType === 'batch'
          ? {
              starts_at: values.batch.enabled
                ? values.batch.scheduleDate
                : undefined,
              startupCommand: values.batch.command,
            }
          : {}),

        // Bootstrap script (optional)
        ...(values.bootstrap_script
          ? { bootstrap_script: values.bootstrap_script }
          : {}),

        // Batch timeout configuration (optional)
        ...(values?.batch?.timeoutEnabled &&
        !isUndefined(values?.batch?.timeout)
          ? {
              batchTimeout:
                toString(values.batch.timeout) + values?.batch?.timeoutUnit,
            }
          : undefined),

        // Session dependencies
        ...(values.dependencies && values.dependencies.length > 0
          ? { dependencies: values.dependencies }
          : {}),

        // Temporary marker for unified-memory sessions. There is currently no
        // dedicated field to tell from session info alone whether a session
        // uses a unified-memory accelerator, so tag it as
        // `unified-slot:<accelerator slot name>` (e.g. `unified-slot:cuda.unified`).
        ...(isUnifiedAcceleratorSlot(values.resource?.acceleratorType)
          ? {
              tag: `${UNIFIED_SLOT_TAG_PREFIX}${values.resource?.acceleratorType}`,
            }
          : {}),

        config: {
          // Resource allocation
          ...(values?.resource && {
            resources: {
              cpu: values?.resource?.cpu,
              mem: values?.resource?.mem,
              // Add accelerator only if specified. Unified-memory slots
              // auto-allocate from the shared host pool, so never send an
              // accelerator quantity for them.
              ...(values.resource?.acceleratorType &&
              values.resource?.accelerator &&
              values.resource?.accelerator > 0 &&
              !isUnifiedAcceleratorSlot(values.resource.acceleratorType)
                ? {
                    [values.resource.acceleratorType]:
                      values.resource.accelerator,
                  }
                : undefined),
            },
          }),
          scaling_group: values.resourceGroup,
          ...(values?.resource && {
            resource_opts: {
              shmem: values?.resource?.shmem,
              // allow_fractional_resource_fragmentation can be added here if needed
            },
          }),

          ...toMountCreationConfig(values.vfolderMounts),

          // Environment variables
          environ: {
            ...fromPairs(values.envvars.map((v) => [v.variable, v.value])),
            // set hpcOptimization options: "OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"
            ...(values.hpcOptimization.autoEnabled
              ? {}
              : omit(values.hpcOptimization, 'autoEnabled')),
          },

          // Networking
          preopen_ports: transformPortValuesToNumbers(values.ports),

          // Agent selection (optional)
          ...(!loginConfig.hideAgents &&
          values.agent !== undefined &&
          !isEqual(castArray(values.agent), ['auto'])
            ? {
                // Filter out undefined values
                agent_list: filter(
                  castArray(values.agent),
                  (agent): agent is string => !!agent,
                ),
              }
            : undefined),
        },
      },
    };
    const sessionPromises = map(range(values.num_of_sessions || 1), (i) => {
      const formattedSessionName =
        (values.num_of_sessions || 1) > 1
          ? `${sessionInfo.sessionName}-${generateRandomString()}-${i}`
          : sessionInfo.sessionName;
      return baiClient
        .createIfNotExists(
          sessionInfo.kernelName,
          formattedSessionName,
          sessionInfo?.resources,
          undefined,
          sessionInfo.architecture,
        )
        .then(
          (res: { created: boolean; status: string; sessionId: string }) => {
            return res;
          },
        )
        .catch((err: any) => {
          if (err?.message?.includes('The session already exists')) {
            throw new Error(t('session.launcher.SessionAlreadyExists'));
          } else {
            throw err;
          }
        });
    });

    return Promise.allSettled(sessionPromises).then(
      async (
        sessionCreations: PromiseSettledResult<SessionCreationSuccess>[],
      ) => {
        // Group session creations by their status
        const results = groupBy(
          sessionCreations,
          'status',
        ) as StartSessionResults;
        return results;
      },
    );
  };

  return {
    startSession,
    startSessionWithDefault,
    defaultFormValues,
    upsertSessionNotification,
  };
};

const generateSessionId = () => {
  let text = '';
  const possible =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 8; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text + '-session';
};

const normalizeEnvironmentFormat = (environment: string) => {
  if (environment.includes(':')) {
    return {
      version: environment,
    };
  } else {
    return {
      environment: environment,
    };
  }
};
