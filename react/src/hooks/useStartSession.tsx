/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useStartSessionAgentsQuery } from '../__generated__/useStartSessionAgentsQuery.graphql';
import type {
  CreateSessionInput,
  useStartSessionCreateMutation,
} from '../__generated__/useStartSessionCreateMutation.graphql';
import type { useStartSessionCreationQuery } from '../__generated__/useStartSessionCreationQuery.graphql';
import type { useStartSessionImageIdQuery } from '../__generated__/useStartSessionImageIdQuery.graphql';
import type { useStartSessionImageIdScopedQuery } from '../__generated__/useStartSessionImageIdScopedQuery.graphql';
import type { useStartSessionNamespacesQuery } from '../__generated__/useStartSessionNamespacesQuery.graphql';
import type { useStartSessionResourceGroupQuery } from '../__generated__/useStartSessionResourceGroupQuery.graphql';
import type { useStartSessionReuseQuery } from '../__generated__/useStartSessionReuseQuery.graphql';
import { transformPortValuesToNumbers } from '../components/PortSelectFormItem';
import {
  RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
  UNIFIED_SLOT_TAG_PREFIX,
  isUnifiedAcceleratorSlot,
} from '../components/SessionFormItems/ResourceAllocationFormItems';
import { toSlotQuantity } from '../helper/deploymentRevisionJson';
import type { SessionLauncherFormValue } from '../pages/SessionLauncherPage/SessionLauncherPage';
import { useSetBAINotification } from './useBAINotification';
import {
  useCurrentProjectValue,
  useCurrentResourceGroupState,
} from './useCurrentProject';
import { useResolveImageReference } from './useDefaultImagesWithFallback';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import { generateRandomString, resolveVFolderMounts } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import {
  commitMutation,
  fetchQuery,
  graphql,
  useRelayEnvironment,
} from 'react-relay';
import type { Environment } from 'relay-runtime';

// Type for successful session creation result
type SessionCreationSuccess = {
  kernelId?: string;
  sessionId: string;
  sessionName: string;
  servicePorts: Array<{ name: string }>;
};

const SECONDS_PER_TIMEOUT_UNIT: Record<string, number> = {
  s: 1,
  m: 60,
  h: 60 * 60,
  d: 60 * 60 * 24,
  w: 60 * 60 * 24 * 7,
};
const SESSION_NAME_MAX_LENGTH = 64;
const LOOKUP_LIMIT = 100;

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
    const promises = _.map(successCreations, (creation) => {
      const session = creation.value;
      return fetchQuery<useStartSessionCreationQuery>(
        relayEnv,
        graphql`
          query useStartSessionCreationQuery($id: UUID!) {
            session(id: $id) {
              ...BAINodeNotificationItemFragment
            }
          }
        `,
        {
          id: session.sessionId,
        },
      )
        .toPromise()
        .then((queryResult) => {
          const createdSession = queryResult?.session ?? null;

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
  const relayEnv = useRelayEnvironment();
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
    ..._.omit(RESOURCE_ALLOCATION_INITIAL_FORM_VALUES, ['resource']),
    resourceGroup: currentGlobalResourceGroup || undefined,
  };

  const startSessionWithDefault = (
    minimumValues: StartSessionWithDefaultValue,
  ) => {
    const mergedValue = _.merge({}, defaultFormValues, minimumValues);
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

    const sessionName = _.isEmpty(values.sessionName)
      ? generateSessionId()
      : values.sessionName;

    // `projectName` (explicit project contract, FR-3412) wins over the ambient
    // current project; name and id always come from the same one.
    const targetProjectId =
      values.projectName && values.projectName !== currentProject.name
        ? values.projectId
        : values.projectId || currentProject.id;
    if (!targetProjectId) {
      throw new Error('The project of the session is not known.');
    }

    // The form holds the picked image. A reference typed by hand or read from
    // the config has no id yet.
    const imageId =
      values.environments.image?.id ??
      (imageFullName
        ? await resolveImageId(relayEnv, imageFullName, targetProjectId)
        : undefined);
    if (!imageId) {
      throw new Error(`The image "${imageFullName ?? ''}" was not found.`);
    }
    const resourceGroupId = values.resourceGroup
      ? await resolveResourceGroupId(
          relayEnv,
          values.resourceGroup,
          targetProjectId,
        )
      : undefined;
    const agentNames =
      !loginConfig.hideAgents &&
      values.agent !== undefined &&
      !_.isEqual(_.castArray(values.agent), ['auto'])
        ? _.filter(
            _.castArray(values.agent),
            (agent): agent is string => !!agent,
          )
        : [];
    const agentIds =
      resourceGroupId && !_.isEmpty(agentNames)
        ? await resolveAgentIds(relayEnv, resourceGroupId, agentNames)
        : undefined;

    // No cpu or mem value means the resource slots were not read (the form
    // shows no input for them): stop instead of sending "undefined".
    if (
      values.resource &&
      (_.isNil(values.resource.cpu) || _.isNil(values.resource.mem))
    ) {
      throw new Error(t('resourcePreset.NoResourceSlotsAvailable'));
    }
    const resources = _.compact([
      values.resource && {
        slotName: 'cpu',
        quantity: String(values.resource.cpu),
      },
      values.resource && {
        slotName: 'mem',
        quantity: toSlotQuantity(values.resource.mem),
      },
      // Add accelerator only if specified. Unified-memory slots
      // auto-allocate from the shared host pool, so never send an
      // accelerator quantity for them.
      values.resource?.acceleratorType &&
        values.resource?.accelerator &&
        values.resource?.accelerator > 0 &&
        !isUnifiedAcceleratorSlot(values.resource.acceleratorType) && {
          slotName: values.resource.acceleratorType,
          quantity: String(values.resource.accelerator),
        },
    ]);
    const isBatch = values.sessionType === 'batch';
    const timeoutSec =
      values?.batch?.timeoutEnabled && !_.isUndefined(values?.batch?.timeout)
        ? _.toNumber(values.batch.timeout) *
          (SECONDS_PER_TIMEOUT_UNIT[values.batch.timeoutUnit ?? 's'] ?? 1)
        : undefined;

    const baseInput: Omit<CreateSessionInput, 'name'> = {
      projectId: targetProjectId,
      sessionType: _.toUpper(
        values.sessionType,
      ) as CreateSessionInput['sessionType'],
      imageId,
      resources: values.resource ? resources : undefined,
      shmem: values.resource?.shmem
        ? { expr: values.resource.shmem }
        : undefined,
      environ: _.map(
        {
          ..._.fromPairs(values.envvars.map((v) => [v.variable, v.value])),
          // set hpcOptimization options: "OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"
          ...(values.hpcOptimization.autoEnabled
            ? {}
            : _.omit(values.hpcOptimization, 'autoEnabled')),
        },
        (value, key) => ({ key, value: String(value) }),
      ),
      mounts: _.map(resolveVFolderMounts(values.vfolderMounts), (mount) => ({
        vfolderId: mount.vfolderId,
        mountDestination: mount.mountDestination,
        subpath: mount.subpath || undefined,
      })),
      preopenPorts: transformPortValuesToNumbers(values.ports),
      bootstrapScript: values.bootstrap_script || undefined,
      // Convert multi-node x1 to single-node x1 since they are functionally
      // equivalent but multi-node requires overlay network which may not be
      // configured in all-in-one environments (FR-2381)
      clusterMode:
        values.cluster_mode === 'multi-node' && values.cluster_size !== 1
          ? 'MULTI_NODE'
          : 'SINGLE_NODE',
      clusterSize: values.cluster_size,
      resourceGroupId,
      agentIds: _.isEmpty(agentIds) ? undefined : agentIds,
      agentSelectionPolicy: _.isEmpty(agentIds) ? undefined : 'STRICT',
      dependencies: _.isEmpty(values.dependencies)
        ? undefined
        : values.dependencies,
      // Temporary marker for unified-memory sessions. There is currently no
      // dedicated field to tell from session info alone whether a session
      // uses a unified-memory accelerator, so tag it as
      // `unified-slot:<accelerator slot name>` (e.g. `unified-slot:cuda.unified`).
      tag: isUnifiedAcceleratorSlot(values.resource?.acceleratorType)
        ? `${UNIFIED_SLOT_TAG_PREFIX}${values.resource?.acceleratorType}`
        : undefined,
      batch: isBatch
        ? {
            startupCommand: values.batch.command ?? '',
            startsAt: values.batch.enabled
              ? values.batch.scheduleDate
              : undefined,
            timeoutSec,
          }
        : undefined,
    };

    const sessionPromises = _.map(_.range(values.num_of_sessions || 1), (i) => {
      const formattedSessionName =
        (values.num_of_sessions || 1) > 1
          ? `${sessionName}-${generateRandomString()}-${i}`
          : sessionName;
      return createOrReuseSession(
        relayEnv,
        {
          ...baseInput,
          name: _.truncate(formattedSessionName, {
            length: SESSION_NAME_MAX_LENGTH,
            omission: '',
          }),
        },
        values.reuseIfExists ?? false,
      ).catch((err: unknown) => {
        if (isSessionConflictError(err)) {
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
        const results = _.groupBy(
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

const isSessionConflictError = (error: unknown) => {
  const { message, extensions } = (error ?? {}) as {
    message?: string;
    extensions?: { code?: string };
  };
  return (
    !!extensions?.code?.endsWith('_conflict') ||
    !!message?.includes('already exists')
  );
};

/**
 * Starts the session through `createSession`, which answers with the
 * `PENDING` session at once. `reuseIfExists` has no counterpart in the input,
 * so a live session of the same name is looked up first and handed back.
 */
const createOrReuseSession = async (
  env: Environment,
  input: CreateSessionInput,
  reuseIfExists: boolean,
): Promise<SessionCreationSuccess> => {
  if (reuseIfExists && input.name) {
    const found = await fetchQuery<useStartSessionReuseQuery>(
      env,
      graphql`
        query useStartSessionReuseQuery($name: String!) {
          mySessions(
            filter: {
              name: { equals: $name }
              state: { notIn: [TERMINATED, CANCELLED] }
            }
            limit: 1
          ) {
            items {
              entityId
              name
            }
          }
        }
      `,
      { name: input.name },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    const existing = found?.mySessions.items[0];
    if (existing) {
      return {
        sessionId: existing.entityId,
        sessionName: existing.name,
        servicePorts: [],
      };
    }
  }
  const created = await new Promise<{ entityId: string; name: string }>(
    (resolve, reject) => {
      commitMutation<useStartSessionCreateMutation>(env, {
        mutation: graphql`
          mutation useStartSessionCreateMutation($input: CreateSessionInput!) {
            createSession(input: $input) {
              id
              entityId
              name
            }
          }
        `,
        variables: { input },
        onCompleted: (response, errors) => {
          if (errors && errors.length > 0) {
            reject(errors[0]);
          } else {
            resolve(response.createSession);
          }
        },
        onError: reject,
      });
    },
  );
  return {
    sessionId: created.entityId,
    sessionName: created.name,
    servicePorts: [],
  };
};

/** The image `entityId` of `registry/namespace:tag@architecture`: the public images first, then the project's registry namespaces. */
const resolveImageId = async (
  env: Environment,
  fullName: string,
  projectId: string,
): Promise<string | undefined> => {
  const [name, architecture] = fullName.split('@');
  const filter = {
    name: { equals: name },
    ...(architecture ? { architecture: { equals: architecture } } : {}),
  };
  const publicResult = await fetchQuery<useStartSessionImageIdQuery>(
    env,
    graphql`
      query useStartSessionImageIdQuery($filter: ImageFilter) {
        publicImages(filter: $filter, limit: 1) {
          items {
            entityId
          }
        }
      }
    `,
    { filter },
    { fetchPolicy: 'network-only' },
  ).toPromise();
  const publicId = publicResult?.publicImages.items[0]?.entityId;
  if (publicId) return publicId;

  const namespaces = await fetchQuery<useStartSessionNamespacesQuery>(
    env,
    graphql`
      query useStartSessionNamespacesQuery($projectIds: [UUID!]!) {
        scopedContainerRegistryNamespaces(
          orderBy: [{ namespace: ASC }]
          scope: { projectIds: $projectIds }
          filter: { isGlobal: false }
          limit: 100
        ) {
          items {
            entityId
          }
        }
      }
    `,
    { projectIds: [projectId] },
    { fetchPolicy: 'network-only' },
  ).toPromise();
  const namespaceIds = _.map(
    namespaces?.scopedContainerRegistryNamespaces.items,
    'entityId',
  );
  if (_.isEmpty(namespaceIds)) return undefined;
  const scoped = await fetchQuery<useStartSessionImageIdScopedQuery>(
    env,
    graphql`
      query useStartSessionImageIdScopedQuery(
        $namespaceIds: [UUID!]!
        $filter: ScopedImageFilter
      ) {
        scopedImages(
          scope: { containerRegistryNamespaceIds: $namespaceIds }
          filter: $filter
          limit: 1
        ) {
          items {
            entityId
          }
        }
      }
    `,
    { namespaceIds, filter },
    { fetchPolicy: 'network-only' },
  ).toPromise();
  return scoped?.scopedImages.items[0]?.entityId;
};

/** The form keeps the resource group by name; the input takes its `entityId`. */
const resolveResourceGroupId = async (
  env: Environment,
  name: string,
  projectId: string,
): Promise<string> => {
  const result = await fetchQuery<useStartSessionResourceGroupQuery>(
    env,
    graphql`
      query useStartSessionResourceGroupQuery(
        $projectIds: [UUID!]!
        $name: String!
      ) {
        scopedResourceGroups(
          scope: { projectIds: $projectIds }
          filter: { name: { equals: $name } }
          limit: 1
        ) {
          items {
            entityId
          }
        }
      }
    `,
    { projectIds: [projectId], name },
    { fetchPolicy: 'store-or-network' },
  ).toPromise();
  const id = result?.scopedResourceGroups.items[0]?.entityId;
  // Never let the server pick a resource group in place of the named one.
  if (!id) {
    throw new Error(`The resource group "${name}" was not found.`);
  }
  return id;
};

/** The agent select holds agent names; the input takes their `entityId`s. */
const resolveAgentIds = async (
  env: Environment,
  resourceGroupId: string,
  names: string[],
): Promise<string[]> => {
  const result = await fetchQuery<useStartSessionAgentsQuery>(
    env,
    graphql`
      query useStartSessionAgentsQuery(
        $resourceGroupIds: [UUID!]!
        $filter: ScopedAgentFilter
        $limit: Int!
      ) {
        scopedAgents(
          scope: { resourceGroupIds: $resourceGroupIds }
          filter: $filter
          limit: $limit
        ) {
          items {
            entityId
          }
        }
      }
    `,
    {
      resourceGroupIds: [resourceGroupId],
      filter: { OR: _.map(names, (name) => ({ name: { equals: name } })) },
      limit: LOOKUP_LIMIT,
    },
    { fetchPolicy: 'network-only' },
  ).toPromise();
  const found = _.map(result?.scopedAgents.items, 'entityId');
  if (found.length !== _.uniq(names).length) {
    throw new Error('Some of the selected agents were not found.');
  }
  return found;
};
