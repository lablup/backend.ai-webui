/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { GeneralDeploymentModalAddMutation } from '../../../__generated__/GeneralDeploymentModalAddMutation.graphql';
import type { GeneralDeploymentModalCreateMutation } from '../../../__generated__/GeneralDeploymentModalCreateMutation.graphql';
import type { GeneralDeploymentModalManualImageQuery } from '../../../__generated__/GeneralDeploymentModalManualImageQuery.graphql';
import type { GeneralDeploymentModalMountFolderQuery } from '../../../__generated__/GeneralDeploymentModalMountFolderQuery.graphql';
import type { GeneralDeploymentModalPresetsQuery } from '../../../__generated__/GeneralDeploymentModalPresetsQuery.graphql';
import type { GeneralDeploymentModalResourceGroupQuery } from '../../../__generated__/GeneralDeploymentModalResourceGroupQuery.graphql';
import type { GeneralDeploymentModalResourceGroupsQuery } from '../../../__generated__/GeneralDeploymentModalResourceGroupsQuery.graphql';
import type { GeneralDeploymentModal_deployment$key } from '../../../__generated__/GeneralDeploymentModal_deployment.graphql';
import type {
  DeploymentPortProtocol,
  GeneralDeploymentModal_revision$key,
} from '../../../__generated__/GeneralDeploymentModal_revision.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import CreationRefusalBanner from '../../../components/CreationRefusalBanner';
import type { DeploymentAddRevisionModalCreatedRevision } from '../../../components/DeploymentAddRevisionModal';
import DeploymentPortAccessField from '../../../components/DeploymentPortAccessField';
import EnvVarFormList from '../../../components/EnvVarFormList';
import { useFolderExplorerOpener } from '../../../components/FolderExplorerOpener';
import ImageEnvironmentSelectFormItems from '../../../components/ImageEnvironmentSelectFormItems';
import ResourceAllocationFormItems from '../../../components/SessionFormItems/ResourceAllocationFormItems';
import {
  getSupportedAcceleratorTypes,
  type RuleContext,
} from '../../../components/SessionFormItems/resourceAllocationRules';
import { Form, type FormInstance } from '../../../form-engine';
import { getImageFullName, isPrivateImage } from '../../../helper';
import { DEPLOYMENT_NAME_MAX_LENGTH } from '../../../helper/deploymentName';
import {
  entriesToJson,
  jsonToEntries,
} from '../../../helper/deploymentRevisionJson';
import {
  defaultPortAccess,
  REFUSED_ADDRESS_FIELDS,
  type PortAccessValue,
  toIngressFrontends,
} from '../../../helper/portAccess';
import {
  AUTOMATIC_DEFAULT_SHMEM,
  RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
} from '../../../helper/resourceAllocationDefaults';
import {
  toResourceSlotFormValue,
  toResourceSlotQuantityInput,
  toSharedMemoryBytes,
  toSharedMemoryFormValue,
} from '../../../helper/resourceSlotFormValues';
import { useSuspendedBackendaiClient, useWebUINavigate } from '../../../hooks';
import { useDefaultIngressGatewayGroups } from '../../../hooks/useDefaultIngressGatewayGroups';
import { useMountableStorageHosts } from '../../../hooks/useMountableStorageHosts';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { useCommonEnvVarConfigs } from '../../../hooks/useVariantConfigs';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import type { EnvVarFormListValue } from '../../../types/envVar';
import type { ImageEnvironmentFormInput } from '../../../types/image';
import type { ProjectContext } from '../../../types/projectContext';
import type { ResourceAllocationFormValue } from '../../../types/resourceAllocation';
import { Banner } from '@lablup/ui-common/Banner';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICheckboxInput,
  BAIDynamicList,
  BAIFlex,
  BAIModal,
  type BAIModalProps,
  BAINumberInput,
  BAIScopedResourceGroupSelect,
  BAISelect,
  BAISkeleton,
  BAITagsInput,
  BAITextInput,
  BAIVFolderMountConfigInput,
  mountDestinationToInput,
  mountableVFolderScope,
  resolveVFolderMounts,
  safeDecodeUuid,
  useBAILogger,
  useErrorMessageResolver,
  useSuspendedAutoMountedVFolders,
  useVFolderMountConfigFormRule,
  type VFolderMountConfigValue,
  formatResourceSlotAmount,
  getInputValidationErrors,
  isBytesResourceSlot,
  resourceSlotUnit,
  useBAIResourceSlots,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';
import type { Subscription } from 'relay-runtime';

// The values `DeploymentPortProtocol` of the schema holds.
const PORT_PROTOCOLS: DeploymentPortProtocol[] = [
  'HTTP',
  'TCP',
  'PREOPEN',
  'VNC',
  'RDP',
];

interface PortFormValue {
  port?: number;
  protocol: DeploymentPortProtocol;
  /** A create only. */
  address?: PortAccessValue;
}

type FormValues = ImageEnvironmentFormInput &
  ResourceAllocationFormValue & {
    name: string;
    resourceGroupId?: string;
    replicaCount: number;
    tags: string[];
    startupCommand?: string;
    ports: PortFormValue[];
    healthCheckPath?: string;
    environ: EnvVarFormListValue[];
    vfolderMounts?: VFolderMountConfigValue[];
    replacementImageAccepted?: boolean;
  };

export type GeneralDeploymentModalProps = Omit<
  BAIModalProps,
  'open' | 'onOk' | 'onCancel'
> & {
  open: boolean;
  onRequestClose: (
    success?: boolean,
    createdRevision?: DeploymentAddRevisionModalCreatedRevision | null,
  ) => void;
} & (
    | {
        /** Creates a deployment in this project (ADR 0001). */
        project: ProjectContext;
        deploymentFrgmt?: never;
        sourceRevisionFrgmt?: never;
      }
    | {
        /** Adds a revision to this deployment, in its own project. */
        project?: never;
        deploymentFrgmt: GeneralDeploymentModal_deployment$key;
        /** The revision to start from, instead of the deployment's current one. */
        sourceRevisionFrgmt?: GeneralDeploymentModal_revision$key | null;
      }
  );

/** Lays the boolean value of `Form.Item` on the checkbox's `value`. */
const FormCheckbox: React.FC<{
  checked?: boolean;
  onChange?: (next: boolean) => void;
  label: string;
}> = ({ checked, onChange, label }) => {
  'use memo';
  return (
    <BAICheckboxInput
      value={checked ?? false}
      onChange={(next) => onChange?.(next)}
    >
      {label}
    </BAICheckboxInput>
  );
};

/** The folders to mount. Suspends on the mountable hosts and folders. */
const VFolderMountsFormItem: React.FC<{ projectId: string }> = ({
  projectId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { generateFolderPath } = useFolderExplorerOpener();
  const baiClient = useSuspendedBackendaiClient();
  const { isDirectorySizeVisible } = useEffectiveLoginConfig();
  const scope = mountableVFolderScope(baiClient.user_uuid, projectId);
  const mountableHosts = useMountableStorageHosts();
  const { autoMountedFolders } = useSuspendedAutoMountedVFolders({
    scope,
    mountableHosts,
  });
  const mountConfigRule = useVFolderMountConfigFormRule({ autoMountedFolders });
  return (
    <BAIFormItem
      name="vfolderMounts"
      label={t('deployment.FolderMounts')}
      tooltip={t('deployment.FolderMountsTooltip')}
      extra={t('deployment.FolderMountsReadOnly')}
      rules={[mountConfigRule]}
    >
      <BAIVFolderMountConfigInput
        scope={scope}
        mountableHosts={mountableHosts}
        isDirectorySizeVisible={isDirectorySizeVisible}
        folderExplorerPath={generateFolderPath}
        // Model folders are not data mounts.
        filter={{ usageMode: { notEquals: 'MODEL' } }}
      />
    </BAIFormItem>
  );
};

/**
 * The window of a general deployment: it creates one from an image, or adds a
 * revision to one. It sends no model field, so the deployment stays general.
 * The screen opening it places the Suspense boundary.
 */
const GeneralDeploymentModal: React.FC<GeneralDeploymentModalProps> = ({
  open,
  onRequestClose,
  project,
  deploymentFrgmt,
  sourceRevisionFrgmt,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const { mergedResourceSlots } = useBAIResourceSlots();
  const { getErrorMessage, getFormFieldErrors } = useErrorMessageResolver();
  const relayEnvironment = useRelayEnvironment();
  const navigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const commonEnvVars = useCommonEnvVarConfigs();
  const formRef = useRef<FormInstance<FormValues>>(null);
  const [refusal, setRefusal] = useState<unknown>(null);
  // The port row of each entry of the `ingressFrontends` last sent.
  const sentPortRows = useRef<number[]>([]);
  const [addressErrors, setAddressErrors] = useState<
    Array<{ name: Array<string | number>; errors: string[] }>
  >([]);
  // After the render that mounts the fields of the settings just opened.
  useEffect(() => {
    formRef.current?.setFields(addressErrors);
  }, [addressErrors]);
  const gatewayGroups = useDefaultIngressGatewayGroups(
    open ? project?.id : undefined,
  );
  const [autoActivate, setAutoActivate] = useState(true);
  // From the click to the mutation: validation and the lookups before it.
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const isOpenRef = useRef(open);
  useLayoutEffect(() => {
    isOpenRef.current = open;
    return () => {
      isOpenRef.current = false;
    };
  }, [open]);
  // What the accelerator fields held right after the user last chose one.
  const [pickedAccelerator, setPickedAccelerator] = useState<{
    slotName?: string;
    quantity?: number;
  }>();
  // Tells a late answer about an earlier choice from the last one.
  const acceleratorChoice = useRef(0);
  const [isImagePicked, setIsImagePicked] = useState(false);
  const resourceGroupNameRead = useRef<Subscription>(null);

  const deployment = useFragment(
    graphql`
      fragment GeneralDeploymentModal_deployment on Deployment {
        entityId
        projectId
        resourceGroupId
        project {
          name
        }
        resourceGroup {
          name
        }
        currentRevision {
          ...GeneralDeploymentModal_revision
        }
        targetRevision {
          ...GeneralDeploymentModal_revision
        }
      }
    `,
    deploymentFrgmt ?? null,
  );
  const liveSource = useFragment<GeneralDeploymentModal_revision$key>(
    graphql`
      fragment GeneralDeploymentModal_revision on DeploymentRevision {
        imageId
        image {
          architecture
          registryHost
          image
          tag
          labels {
            key
            value
          }
        }
        startupCommand
        ports {
          port
          protocol
        }
        healthCheck {
          port
          path
          interval
          maxRetries
          initialDelay
          maxWaitTime
          expectedStatusCode
        }
        metricsEndpoint {
          port
          path
        }
        environ
        mounts {
          vfolderId
          mountDestination
          mountPermission
          subpath
        }
        clusterMode
        clusterSize
        resourceSlots {
          slotName
          quantity
        }
        resourceOpts
        bootstrapScript
        callbackUrl
        terminationGracePeriod
      }
    `,
    sourceRevisionFrgmt ??
      deployment?.currentRevision ??
      deployment?.targetRevision ??
      null,
  );
  // The values of the revision the window opened with: a refresh that moves the
  // current revision does not reach the fields the form does not hold.
  const [source] = useState(() => liveSource);

  const projectContext: ProjectContext | null =
    project ??
    (deployment?.projectId && deployment.project?.name
      ? { id: deployment.projectId, name: deployment.project.name }
      : null);

  const sourceSlots = source?.resourceSlots ?? [];
  const cpuSlot = sourceSlots.find((s) => s.slotName === 'cpu');
  const memSlot = sourceSlots.find((s) => s.slotName === 'mem');
  // The window edits one accelerator; the rest go on as the revision wrote them.
  const [acceleratorSlot, ...otherAcceleratorSlots] = sourceSlots.filter(
    (s) => s.slotName !== 'cpu' && s.slotName !== 'mem',
  );
  const sourceShmem = jsonToEntries(source?.resourceOpts).find(
    (entry) => entry.name === 'shmem',
  )?.value;
  // The value the image selector gives this image. `Image.name` need not be
  // `registry/namespace:tag`, so it is built from the parts the list uses.
  const previousImage = getImageFullName(
    source?.image && {
      registry: source.image.registryHost,
      namespace: source.image.image,
      tag: source.image.tag ?? '',
      architecture: source.image.architecture,
    },
  );
  // True while the window selected another image than the revision ran.
  const isImageReplaced = (environments?: FormValues['environments']) => {
    const selected = environments?.manual || environments?.version;
    return (
      !!source?.imageId &&
      !isImagePicked &&
      !!selected &&
      selected !== previousImage
    );
  };
  /**
   * The accelerators to send. Until the user chooses one, the previous
   * revision's go as it wrote them, without what another image cannot use: the
   * resource form zeroes or switches its own value with the image's labels.
   */
  const planAccelerators = ({
    environments,
    resource,
  }: Partial<Pick<FormValues, 'environments' | 'resource'>>) => {
    const selected = environments?.manual || environments?.version;
    const isImageChanged = !!selected && selected !== previousImage;
    const slotNames = [
      ...sourceSlots.map((s) => s.slotName),
      ...(pickedAccelerator?.slotName ? [pickedAccelerator.slotName] : []),
    ];
    // Undefined while unknown; a typed name counts as supporting every one.
    const supported = getSupportedAcceleratorTypes({
      slotsInRG: slotNames,
      acceleratorSlotsInRG: slotNames,
      image: environments?.image,
      manualImage: environments?.manual,
      // It reads these four of the context only.
    } as unknown as RuleContext);
    const isUsable = (slotName: string) =>
      !supported || supported.includes(slotName);
    const followsPrevious = !pickedAccelerator && !!acceleratorSlot;
    const fromForm =
      !followsPrevious &&
      resource?.acceleratorType &&
      (resource.accelerator ?? 0) > 0
        ? (toResourceSlotQuantityInput(
            resource.acceleratorType,
            resource.accelerator,
            mergedResourceSlots,
          ) ?? undefined)
        : undefined;
    const previous = [
      ...(followsPrevious && acceleratorSlot ? [acceleratorSlot] : []),
      ...otherAcceleratorSlots,
      // A kind chosen in the field follows the screen, also at 0.
    ].filter(
      (s) =>
        s.slotName !== fromForm?.slotName &&
        s.slotName !== pickedAccelerator?.slotName,
    );
    const lost = isImageChanged
      ? previous.filter((s) => !isUsable(s.slotName))
      : [];
    // The user's choice the form took back. It stays at 0 when a supporting
    // image follows, so support now says nothing about it.
    const { slotName, quantity } = pickedAccelerator ?? {};
    const lostChoice =
      slotName && slotName !== fromForm?.slotName && (quantity ?? 0) > 0
        ? [{ slotName, quantity }]
        : [];
    return {
      fromForm,
      kept: previous.filter((s) => !lost.includes(s)),
      dropped: [...lostChoice, ...lost],
    };
  };
  const slotList = (
    slots: ReadonlyArray<{ slotName: string; quantity?: unknown }>,
  ) =>
    slots
      .map((s) =>
        isBytesResourceSlot(s.slotName, mergedResourceSlots)
          ? `${s.slotName} ${formatResourceSlotAmount(s.slotName, String(s.quantity), mergedResourceSlots)} ${resourceSlotUnit(s.slotName, mergedResourceSlots)}`
          : `${s.slotName} ${Number(s.quantity)}`,
      )
      .join(', ');
  // A purged folder has no id to mount again.
  const purgedMounts = (source?.mounts ?? []).filter(
    (mount) => !mount.vfolderId,
  );
  const sourceMounts = (source?.mounts ?? []).flatMap((mount) =>
    mount.vfolderId ? [{ ...mount, vfolderId: mount.vfolderId }] : [],
  );

  const initialValues = _.merge(
    {},
    RESOURCE_ALLOCATION_INITIAL_FORM_VALUES,
    {
      replicaCount: 1,
      tags: [],
      ports: [{ protocol: 'HTTP' }],
      environ: [],
      vfolderMounts: [],
      allocationPreset: 'auto-select',
      resourceGroup: deployment?.resourceGroup?.name,
    },
    source
      ? {
          startupCommand: source.startupCommand ?? undefined,
          healthCheckPath: source.healthCheck?.path,
          environ: jsonToEntries(source.environ).map((entry) => ({
            variable: entry.name,
            value: entry.value,
          })),
          environments: previousImage ? { version: previousImage } : undefined,
          cluster_mode:
            source.clusterMode === 'SINGLE_NODE' ? 'single-node' : 'multi-node',
          cluster_size: source.clusterSize,
          // `custom` keeps the preset auto pick off these values.
          allocationPreset: 'custom',
          resource: {
            cpu: cpuSlot ? Number(cpuSlot.quantity) : 0,
            mem:
              toResourceSlotFormValue(
                { slotName: 'mem', quantity: memSlot?.quantity ?? '0' },
                mergedResourceSlots,
              ) ?? '0g',
            // The automatic rule writes `AUTOMATIC_DEFAULT_SHMEM` itself, so an
            // untouched field still equals this.
            shmem:
              toSharedMemoryFormValue(sourceShmem) ?? AUTOMATIC_DEFAULT_SHMEM,
            ...(acceleratorSlot
              ? {
                  acceleratorType: acceleratorSlot.slotName,
                  accelerator:
                    toResourceSlotFormValue(
                      acceleratorSlot,
                      mergedResourceSlots,
                    ) ?? 0,
                }
              : {}),
          },
          enabledAutomaticShmem: !sourceShmem,
        }
      : {},
    // Arrays replace the defaults above rather than merge into them.
    source
      ? {
          ports: source.ports.length
            ? source.ports.map(({ port, protocol }) => ({ port, protocol }))
            : [{ protocol: 'HTTP' }],
          vfolderMounts: sourceMounts.map((mount) => ({
            vfolderId: mount.vfolderId,
            name: mount.vfolderId,
            mountDestination: mountDestinationToInput(
              mount.vfolderId,
              mount.mountDestination ?? undefined,
            ),
            subpath: mount.subpath ?? '',
          })),
        }
      : {},
  );

  // A revision mount carries the folder id only; put the folder names in the rows.
  const mountIds = sourceMounts.map((mount) => mount.vfolderId).join();
  useEffect(() => {
    if (!mountIds) return;
    const subscriptions = mountIds.split(',').map((id) =>
      fetchQuery<GeneralDeploymentModalMountFolderQuery>(
        relayEnvironment,
        graphql`
          query GeneralDeploymentModalMountFolderQuery($id: UUID!) {
            vfolder(id: $id) {
              entityId
              name
            }
          }
        `,
        { id },
      ).subscribe({
        next: ({ vfolder }) => {
          if (!vfolder) return;
          const rows: VFolderMountConfigValue[] =
            formRef.current?.getFieldValue('vfolderMounts') ?? [];
          formRef.current?.setFieldValue(
            'vfolderMounts',
            rows.map((row) =>
              row.vfolderId === id && row.name === id
                ? {
                    ...row,
                    name: vfolder.name,
                    mountDestination: row.mountDestination?.startsWith('/')
                      ? mountDestinationToInput(
                          vfolder.name,
                          row.mountDestination,
                        )
                      : row.mountDestination,
                  }
                : row,
            ),
          );
        },
        // The id stays as the row name; an unchanged row is still sent as read.
        error: (error: Error) =>
          logger.error('Failed to read a mounted folder name', error),
      }),
    );
    return () => subscriptions.forEach((s) => s.unsubscribe());
  }, [mountIds, relayEnvironment, logger]);

  // The resource form reads the group by name; the create input takes its id.
  const setResourceGroupName = (id: string) => {
    // A late answer for a group chosen before must not replace this one.
    resourceGroupNameRead.current?.unsubscribe();
    formRef.current?.setFieldValue('resourceGroup', undefined);
    const fail = (error?: Error) => {
      if (error) logger.error('Failed to read the resource group', error);
      message.error(t('deployment.ResourceGroupNameNotRead'));
    };
    resourceGroupNameRead.current =
      fetchQuery<GeneralDeploymentModalResourceGroupQuery>(
        relayEnvironment,
        graphql`
          query GeneralDeploymentModalResourceGroupQuery($id: UUID!) {
            resourceGroup(id: $id) {
              name
            }
          }
        `,
        { id },
      ).subscribe({
        next: ({ resourceGroup }) => {
          if (!resourceGroup?.name) return fail();
          formRef.current?.setFieldValue('resourceGroup', resourceGroup.name);
        },
        error: fail,
      });
  };

  // A project with a single resource group gets it chosen on a create.
  const createProjectId = open ? project?.id : undefined;
  const chooseSingleGroup = useEffectEvent((id: string) => {
    if (formRef.current?.getFieldValue('resourceGroupId')) return;
    formRef.current?.setFieldValue('resourceGroupId', id);
    setResourceGroupName(id);
  });
  useEffect(() => {
    if (!createProjectId) return;
    const subscription = fetchQuery<GeneralDeploymentModalResourceGroupsQuery>(
      relayEnvironment,
      graphql`
        query GeneralDeploymentModalResourceGroupsQuery($projectId: UUID!) {
          scopedResourceGroups(
            scope: { projectIds: [$projectId] }
            filter: { isActive: true }
            limit: 2
          ) {
            items {
              entityId
            }
          }
        }
      `,
      { projectId: createProjectId },
    ).subscribe({
      next: (response) => {
        const items = response.scopedResourceGroups?.items ?? [];
        if (items.length === 1) chooseSingleGroup(items[0].entityId);
      },
      // Without the answer the user picks the group.
      error: () => {},
    });
    return () => subscription.unsubscribe();
  }, [createProjectId, relayEnvironment]);

  const [commitCreate, isCreating] =
    useMutation<GeneralDeploymentModalCreateMutation>(graphql`
      mutation GeneralDeploymentModalCreateMutation(
        $input: CreateDeploymentInput!
      ) {
        createDeployment(input: $input) {
          id
          entityId
        }
      }
    `);
  const [commitAdd, isAdding] = useMutation<GeneralDeploymentModalAddMutation>(
    graphql`
      mutation GeneralDeploymentModalAddMutation(
        $deploymentId: UUID!
        $input: AddDeploymentRevisionInput!
      ) {
        addDeploymentRevision(deploymentId: $deploymentId, input: $input) {
          id
          ...DeploymentRevisionDetail_revision
          deployment {
            id
            currentRevisionId
            targetRevisionId
            desiredState
            currentRevision {
              id
              ...DeploymentRevisionDetail_revision
              ...GeneralDeploymentModal_revision
            }
            targetRevision {
              id
              ...DeploymentRevisionDetail_revision
              ...GeneralDeploymentModal_revision
            }
          }
        }
      }
    `,
  );

  // The window stays open with what was entered.
  const refuse = (error: unknown) => {
    setRefusal(error);
    setAddressErrors(
      getInputValidationErrors(error).flatMap(({ field, rule }) => {
        const [, index, key] =
          /^ingressFrontends\[(\d+)\](?:\.(\w+))?$/.exec(field) ?? [];
        const row = sentPortRows.current[Number(index)];
        if (row === undefined) return [];
        const open = () =>
          formRef.current?.setFieldValue(
            ['ports', row, 'address', 'isDetailed'],
            true,
          );
        // No field: the whole entry is refused, for instance its group.
        if (!key) {
          open();
          formRef.current?.setFieldValue(
            ['ports', row, 'address', 'refusal'],
            getErrorMessage(error),
          );
          return [];
        }
        const isInUse = rule === 'in_use';
        if (key === 'targetPort') {
          const text = isInUse
            ? t('appAddress.PortHasApp')
            : t('appAddress.TargetPortRefused');
          return [{ name: ['ports', row, 'port'], errors: [text] }];
        }
        const at = REFUSED_ADDRESS_FIELDS[key];
        if (!at) return [];
        const [name, inUse] = at;
        open();
        return [
          {
            name: ['ports', row, 'address', name],
            errors: [isInUse ? t(inUse) : getErrorMessage(error)],
          },
        ];
      }),
    );
    formRef.current?.setFields(
      getFormFieldErrors(error, {
        mapPath: (path) => {
          const [head, ...rest] =
            path[0] === 'initialRevision' ? path.slice(1) : path;
          if (head === 'ingressFrontends') return null;
          if (head === 'imageId') return ['environments', 'version'];
          if (head === 'healthCheck') return ['healthCheckPath'];
          if (head === 'mounts') return ['vfolderMounts'];
          return [head, ...rest];
        },
      }),
    );
  };

  // A refusal is about the port and protocol sent, so it goes with them.
  const clearRowRefusal = (row: number) => {
    if (formRef.current?.getFieldValue(['ports', row, 'address', 'refusal'])) {
      formRef.current.setFieldValue(
        ['ports', row, 'address', 'refusal'],
        undefined,
      );
    }
  };

  const resolveImageId = async (
    values: FormValues,
  ): Promise<string | undefined> => {
    const manualName = values.environments?.manual?.trim();
    if (values.environments?.image?.id || !manualName) {
      return values.environments?.image?.id;
    }
    const [reference, architecture] = manualName.split('@');
    const result = await fetchQuery<GeneralDeploymentModalManualImageQuery>(
      relayEnvironment,
      graphql`
        query GeneralDeploymentModalManualImageQuery(
          $projectId: UUID!
          $filter: ImageFilter
        ) {
          project(id: $projectId) {
            images(filter: $filter, limit: 1) {
              items {
                entityId
              }
            }
          }
        }
      `,
      {
        projectId: projectContext?.id ?? '',
        filter: {
          name: { equals: reference },
          ...(architecture ? { architecture: { equals: architecture } } : {}),
        },
      },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    return result?.project?.images.items[0]?.entityId;
  };

  const fetchPresets = (resourceGroupId: string) =>
    fetchQuery<GeneralDeploymentModalPresetsQuery>(
      relayEnvironment,
      graphql`
        query GeneralDeploymentModalPresetsQuery(
          $projectId: UUID!
          $resourceGroupId: UUID!
        ) {
          resourcePresetAvailabilities(
            input: { projectId: $projectId, resourceGroupId: $resourceGroupId }
          ) {
            presets {
              presetId: id
              resourceSlots {
                slotName
                quantity
              }
            }
          }
        }
      `,
      { projectId: projectContext?.id ?? '', resourceGroupId },
    ).toPromise();

  /**
   * A preset chosen by the user: its accelerator is the choice, also when the
   * form takes it back at once, so it is read from the preset itself.
   */
  const recordPresetAccelerator = async (presetId: string) => {
    const request = ++acceleratorChoice.current;
    setPickedAccelerator({});
    const resourceGroupId = project
      ? formRef.current?.getFieldValue('resourceGroupId')
      : deployment?.resourceGroupId;
    try {
      const answer = await fetchPresets(resourceGroupId ?? '');
      const slot = answer?.resourcePresetAvailabilities?.presets
        .find((preset) => preset.presetId === presetId)
        ?.resourceSlots.find(
          (s) =>
            s.slotName !== 'cpu' &&
            s.slotName !== 'mem' &&
            Number(s.quantity) > 0,
        );
      if (slot && request === acceleratorChoice.current) {
        setPickedAccelerator({
          slotName: slot.slotName,
          quantity: Number(slot.quantity),
        });
      }
    } catch (error) {
      // Only the warning about a left-out accelerator depends on it.
      logger.error('Failed to read the resource presets', error);
    }
  };

  // An untouched field sends what the revision had, or nothing. Without one, a
  // manual size is the user's choice even when it equals the initial default.
  const resolveShmem = (values: FormValues) => {
    if (
      source &&
      values.resource.shmem === initialValues.resource?.shmem &&
      (sourceShmem || values.enabledAutomaticShmem)
    ) {
      return sourceShmem;
    }
    const { shmem } = values.resource;
    return shmem ? String(toSharedMemoryBytes(shmem) ?? shmem) : undefined;
  };

  const submit = async (values: FormValues) => {
    setRefusal(null);
    // The last answer about the addresses is not about what is sent now.
    values.ports.forEach((_port, index) => {
      const path = ['ports', index, 'address'];
      formRef.current?.setFields(
        ['group', 'subdomain', 'port'].map((key) => ({
          name: [...path, key],
          errors: [],
        })),
      );
      if (values.ports[index]?.address?.refusal) {
        formRef.current?.setFieldValue([...path, 'refusal'], undefined);
      }
    });
    let imageId: string | null | undefined;
    try {
      imageId = safeDecodeUuid((await resolveImageId(values)) ?? '');
    } catch (error) {
      logger.error('Failed to resolve the image name', error);
      message.error(t('general.ErrorOccurred'));
      return;
    }
    if (!imageId) {
      const manual = !!values.environments?.manual?.trim();
      formRef.current?.setFields([
        {
          name: ['environments', manual ? 'manual' : 'version'],
          errors: [
            t(
              manual
                ? 'modelService.ManualImageNotFound'
                : 'modelService.ImageRequired',
            ),
          ],
        },
      ]);
      return;
    }

    const ports = values.ports.map(({ port, protocol }) => ({
      port: port as number,
      protocol,
    }));
    const hasPort = (port: number) => ports.some((p) => p.port === port);
    const healthPath = values.healthCheckPath?.trim();
    const previousHealthCheck = source?.healthCheck;
    const metricsEndpoint = source?.metricsEndpoint;
    const environ = entriesToJson(
      (values.environ ?? []).map((entry) => ({
        name: entry?.variable,
        value: entry?.value ?? '',
      })),
    );
    // A folder can be mounted more than once, so each row takes its own previous
    // mount: unchanged rows first, then the rest in order.
    const unpaired = [...sourceMounts];
    const takeMount = (isMatch: (m: (typeof unpaired)[number]) => boolean) => {
      const index = unpaired.findIndex(isMatch);
      return index < 0 ? undefined : unpaired.splice(index, 1)[0];
    };
    const resolvedMounts = resolveVFolderMounts(values.vfolderMounts);
    const unchangedMounts = resolvedMounts.map((mount) =>
      takeMount(
        (m) =>
          m.vfolderId === mount.vfolderId &&
          (m.mountDestination
            ? m.mountDestination === mount.mountDestination
            : mount.isDefaultAlias) &&
          (m.subpath ?? '') === mount.subpath,
      ),
    );
    const mounts = resolvedMounts.map((mount, index) => {
      const unchanged = unchangedMounts[index];
      const previous =
        unchanged ?? takeMount((m) => m.vfolderId === mount.vfolderId);
      const destination = unchanged
        ? unchanged.mountDestination
        : mount.mountDestination;
      const subpath = unchanged ? unchanged.subpath : mount.subpath;
      return {
        vfolderId: mount.vfolderId,
        ...(destination ? { mountDestination: destination } : {}),
        ...(subpath ? { subpath } : {}),
        // Sent only for a mount read from a revision: a new one is read-only.
        ...(previous ? { mountPermission: previous.mountPermission } : {}),
      };
    });
    const { resource } = values;
    // Until the resource form shows its fields, the amounts are the initial
    // zeros. A revision read from the previous one has its own.
    if (!source && !_.has(formRef.current?.getFieldsValue(), 'resource.mem')) {
      message.error(t('deployment.ResourcesNotReady'));
      return;
    }
    // Text that is not a size goes as typed, for the server to reject.
    const memory =
      toResourceSlotQuantityInput('mem', resource.mem, mergedResourceSlots)
        ?.quantity ?? String(resource.mem);
    const shmem = resolveShmem(values);
    // Closed while the lookups ran: nothing is sent.
    if (!isOpenRef.current) return;
    const accelerators = planAccelerators(values);
    const resourceOpts = {
      ...(_.isPlainObject(source?.resourceOpts)
        ? _.omit(source?.resourceOpts as Record<string, unknown>, 'shmem')
        : {}),
      ...(shmem ? { shmem } : {}),
    };
    const revision = {
      imageId,
      ...(values.startupCommand?.trim()
        ? { startupCommand: values.startupCommand }
        : {}),
      ports,
      ...(healthPath
        ? {
            healthCheck: {
              ...previousHealthCheck,
              // The port it checked before while still open, else the first.
              port:
                previousHealthCheck && hasPort(previousHealthCheck.port)
                  ? previousHealthCheck.port
                  : ports[0].port,
              path: healthPath,
            },
          }
        : {}),
      ...(_.isEmpty(environ) ? {} : { environ }),
      ...(mounts.length ? { mounts } : {}),
      clusterMode:
        values.cluster_mode === 'single-node' || values.cluster_size === 1
          ? ('SINGLE_NODE' as const)
          : ('MULTI_NODE' as const),
      clusterSize: values.cluster_size,
      resourceSlots: [
        { slotName: 'cpu', quantity: String(resource.cpu) },
        { slotName: 'mem', quantity: memory },
        ...(accelerators.fromForm ? [accelerators.fromForm] : []),
        ...accelerators.kept.map(({ slotName, quantity }) => ({
          slotName,
          quantity: String(quantity),
        })),
      ],
      ...(_.isEmpty(resourceOpts) ? {} : { resourceOpts }),
    };

    if (project) {
      const { ingressFrontends, rows } = toIngressFrontends(
        values.ports,
        gatewayGroups,
      );
      sentPortRows.current = rows;
      commitCreate({
        variables: {
          input: {
            projectId: project.id,
            resourceGroupId: values.resourceGroupId ?? '',
            name: values.name,
            tags: values.tags?.length ? values.tags : null,
            ...(ingressFrontends ? { ingressFrontends } : {}),
            replicaCount: values.replicaCount,
            initialRevision: revision,
          },
        },
        onCompleted: (response, errors) => {
          if (errors && errors.length > 0) {
            refuse(errors[0]);
            return;
          }
          message.success(t('deployment.DeploymentCreated'));
          onRequestClose(true);
          navigate(
            buildProjectPath(
              `deployments/${response.createDeployment.entityId}`,
            ),
          );
        },
        onError: refuse,
      });
      return;
    }

    commitAdd({
      variables: {
        deploymentId: deployment?.entityId ?? '',
        input: {
          ...revision,
          // Not in this window: the previous revision's values go on.
          ...(source?.bootstrapScript
            ? { bootstrapScript: source.bootstrapScript }
            : {}),
          ...(source?.callbackUrl ? { callbackUrl: source.callbackUrl } : {}),
          ...(source
            ? { terminationGracePeriod: source.terminationGracePeriod }
            : {}),
          ...(metricsEndpoint && hasPort(metricsEndpoint.port)
            ? { metricsEndpoint }
            : {}),
          activate: autoActivate,
        },
      },
      onCompleted: (response, errors) => {
        if (errors && errors.length > 0) {
          refuse(errors[0]);
          return;
        }
        message.success(t('deployment.RevisionAdded'));
        onRequestClose(true, response.addDeploymentRevision);
      },
      onError: refuse,
    });
  };

  const title = project
    ? t('deployment.CreateGeneralDeployment')
    : t('deployment.AddRevision');

  return (
    <BAIModal
      {...modalProps}
      open={open}
      title={title}
      width={800}
      maxHeight="calc(100dvh - var(--spacing-12) * 2)"
      okText={project ? t('button.Create') : t('deployment.AddRevision')}
      okButtonProps={{
        disabled:
          !projectContext ||
          (!!deployment && !deployment.resourceGroup?.name) ||
          // What a create sends depends on the groups.
          (!!project && gatewayGroups.status === 'loading'),
      }}
      confirmLoading={isCreating || isAdding || isSubmitting}
      onOk={() => {
        const form = formRef.current;
        if (!form || isSubmittingRef.current) return;
        isSubmittingRef.current = true;
        setIsSubmitting(true);
        // The whole store, not only the mounted fields: a part of the form
        // still loading must not drop the values read from the revision.
        form
          .validateFields()
          .then(
            () => submit(form.getFieldsValue(true)),
            ({ errorFields }) => {
              // The resource group name is a hidden field: say why nothing
              // happens, and on a create read it again for the group chosen.
              if (_.some(errorFields, { name: ['resourceGroup'] })) {
                const id = form.getFieldValue('resourceGroupId');
                if (!project) {
                  message.error(t('deployment.ResourceGroupUnreadable'));
                } else if (id) {
                  setResourceGroupName(id);
                  message.error(t('deployment.ResourceGroupNameNotRead'));
                }
              }
              form.scrollToField(errorFields[0].name);
            },
          )
          .finally(() => {
            isSubmittingRef.current = false;
            setIsSubmitting(false);
          });
      }}
      onCancel={() => onRequestClose()}
      footer={(_originNode, { OkBtn, CancelBtn }) => (
        <BAIFlex direction="row" align="center" justify="between" gap="sm">
          {/* The first revision of a new deployment is always applied. */}
          {project ? (
            <span />
          ) : (
            <BAICheckboxInput value={autoActivate} onChange={setAutoActivate}>
              {t('deployment.AutoApply')}
            </BAICheckboxInput>
          )}
          <BAIFlex direction="row" align="center" gap="xs">
            <CancelBtn />
            <OkBtn />
          </BAIFlex>
        </BAIFlex>
      )}
    >
      {refusal ? (
        <CreationRefusalBanner
          error={refusal}
          kind={project ? 'deployment' : 'revision'}
        />
      ) : null}
      {deployment && !deployment.resourceGroup?.name ? (
        <Banner
          status="error"
          title={t('deployment.ResourceGroupUnreadable')}
          style={{ marginBottom: token('--spacing-5') }}
        />
      ) : null}
      {purgedMounts.length ? (
        <Banner
          status="warning"
          title={t('deployment.PurgedFolderMountDropped', {
            destinations: purgedMounts
              .map((mount) => mount.mountDestination ?? '-')
              .join(', '),
          })}
          style={{ marginBottom: token('--spacing-5') }}
        />
      ) : null}
      <Form<FormValues>
        ref={formRef}
        layout="vertical"
        initialValues={initialValues}
        onValuesChange={(changed) => {
          // Only what the user does comes here, not what the selector writes.
          if (changed.environments) {
            // Emptying the typed name picks nothing: the selector fills in the
            // first listed image, which the user has to accept.
            const isCleared =
              'manual' in changed.environments && !changed.environments.manual;
            setIsImagePicked(!isCleared);
            formRef.current?.setFieldValue('replacementImageAccepted', false);
          }
          const preset: string | undefined = changed.allocationPreset;
          // `custom` only unlocks the fields; it chooses no value.
          const computed = ['minimum-required', 'auto-select'].includes(
            preset ?? '',
          );
          if (preset && preset !== 'custom' && !computed) {
            recordPresetAccelerator(preset);
          } else if (
            computed ||
            _.has(changed, 'resource.accelerator') ||
            _.has(changed, 'resource.acceleratorType')
          ) {
            const request = ++acceleratorChoice.current;
            // Read once the form's own rules for this change have run.
            queueMicrotask(() => {
              if (request !== acceleratorChoice.current) return;
              const resource = formRef.current?.getFieldValue('resource');
              const slotName = resource?.acceleratorType;
              const amount = resource?.accelerator;
              const input = slotName
                ? toResourceSlotQuantityInput(
                    slotName,
                    amount,
                    mergedResourceSlots,
                  )
                : null;
              // Kept as the server's quantity, as a preset's is.
              setPickedAccelerator({
                slotName,
                quantity: input ? Number(input.quantity) : undefined,
              });
            });
          }
          if (changed.resourceGroupId) {
            setResourceGroupName(changed.resourceGroupId);
          }
        }}
        style={{ marginTop: token('--spacing-2') }}
      >
        {project ? (
          <>
            <BAIFormItem
              name="name"
              label={t('deployment.DeploymentName')}
              tooltip={t('deployment.DeploymentNameTooltip')}
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: t('deployment.NameRequired'),
                },
                {
                  validator: (_rule: unknown, value?: string) =>
                    [...(value ?? '')].length <= DEPLOYMENT_NAME_MAX_LENGTH
                      ? Promise.resolve()
                      : Promise.reject(
                          t('deployment.NameMaxLength', {
                            max: DEPLOYMENT_NAME_MAX_LENGTH,
                          }),
                        ),
                },
              ]}
            >
              <BAITextInput
                aria-label={t('deployment.DeploymentName')}
                placeholder={t('deployment.NamePlaceholder')}
              />
            </BAIFormItem>
            <BAIFormItem
              name="resourceGroupId"
              label={t('modelStore.ResourceGroup')}
              tooltip={t('modelStore.ResourceGroupTooltip')}
              rules={[{ required: true }]}
              extra={t('deployment.ResourceGroupCannotBeChanged')}
            >
              <BAIScopedResourceGroupSelect
                label={t('modelStore.ResourceGroup')}
                isLabelHidden
                scope={{ projectIds: [project.id] }}
                filter={{ isActive: true }}
              />
            </BAIFormItem>
          </>
        ) : null}
        <Suspense fallback={<BAISkeleton rows={2} />}>
          <ImageEnvironmentSelectFormItems
            projectId={projectContext?.id}
            // A private image is listed only when the revision already runs it.
            showPrivate={isPrivateImage(source?.image)}
          />
        </Suspense>
        <BAIFormItem noStyle shouldUpdate>
          {({ getFieldValue }) =>
            isImageReplaced(getFieldValue('environments')) ? (
              <>
                <Banner
                  status="warning"
                  title={t('deployment.PreviousImageUnavailable')}
                  style={{ marginBottom: token('--spacing-2') }}
                />
                <BAIFormItem
                  name="replacementImageAccepted"
                  valuePropName="checked"
                  rules={[
                    {
                      validator: (_rule: unknown, value?: boolean) =>
                        value
                          ? Promise.resolve()
                          : Promise.reject(
                              t('deployment.ConfirmReplacementImage'),
                            ),
                    },
                  ]}
                >
                  <FormCheckbox label={t('deployment.UseSelectedImage')} />
                </BAIFormItem>
              </>
            ) : null
          }
        </BAIFormItem>
        <BAIFormItem
          name="startupCommand"
          label={t('deployment.StartCommand')}
          extra={t('deployment.StartCommandImageDefault')}
        >
          <BAITextInput aria-label={t('deployment.StartCommand')} />
        </BAIFormItem>
        <Form.List
          name="ports"
          rules={[
            {
              validator: (_rule: unknown, value?: PortFormValue[]) =>
                value?.length
                  ? Promise.resolve()
                  : Promise.reject(new Error(t('deployment.PortRequired'))),
            },
          ]}
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              <BAIFormItem
                label={t(
                  project ? 'deployment.PortsAndAccess' : 'deployment.Ports',
                )}
                required
              >
                <BAIDynamicList
                  items={fields}
                  addButton={{
                    onClick: () => add({ protocol: 'HTTP' }),
                    label: t('deployment.AddPort'),
                  }}
                  onRemove={(field) => remove(field.name)}
                  columns={[
                    {
                      key: 'port',
                      header: t('deployment.Port'),
                      render: ({ key: _key, name, ...rest }, index) => (
                        <Form.Item
                          {...rest}
                          name={[name, 'port']}
                          style={{ marginBottom: 0 }}
                          rules={[
                            ({ getFieldValue }) => ({
                              validator: (_rule, value?: number | null) => {
                                if (value === undefined || value === null) {
                                  return Promise.reject(
                                    new Error(t('deployment.PortRequired')),
                                  );
                                }
                                if (
                                  !Number.isInteger(value) ||
                                  value < 1 ||
                                  value > 65535
                                ) {
                                  return Promise.reject(
                                    new Error(t('deployment.PortRange')),
                                  );
                                }
                                const ports: PortFormValue[] =
                                  getFieldValue('ports') ?? [];
                                return ports.filter((p) => p?.port === value)
                                  .length > 1
                                  ? Promise.reject(
                                      new Error(t('deployment.PortDuplicate')),
                                    )
                                  : Promise.resolve();
                              },
                            }),
                          ]}
                        >
                          <BAINumberInput
                            width="100%"
                            aria-label={`${t('deployment.Port')} ${index + 1}`}
                            onChange={() => clearRowRefusal(name)}
                          />
                        </Form.Item>
                      ),
                    },
                    {
                      key: 'protocol',
                      header: t('deployment.Protocol'),
                      render: ({ key: _key, name, ...rest }, index) => (
                        <Form.Item
                          {...rest}
                          name={[name, 'protocol']}
                          style={{ marginBottom: 0 }}
                        >
                          <BAISelect
                            aria-label={`${t('deployment.Protocol')} ${index + 1}`}
                            onChange={() => clearRowRefusal(name)}
                            options={PORT_PROTOCOLS.map((value) => ({
                              value,
                              label: value,
                            }))}
                          />
                        </Form.Item>
                      ),
                    },
                  ]}
                />
                <Form.ErrorList errors={errors} />
              </BAIFormItem>
              {/* Outside that item, whose label would name the controls. */}
              {project ? (
                <Form.Item noStyle shouldUpdate>
                  {({ getFieldValue }) => {
                    const ports: PortFormValue[] = getFieldValue('ports') ?? [];
                    return (
                      <BAIFlex
                        direction="column"
                        align="stretch"
                        gap="md"
                        style={{ marginTop: token('--spacing-4') }}
                      >
                        {fields.map(({ key, name }) => (
                          <DeploymentPortAccessField
                            key={key}
                            projectId={project.id}
                            name={[name, 'address']}
                            path={['ports', name, 'address']}
                            port={ports[name]?.port}
                            protocol={ports[name]?.protocol}
                            defaultAccess={defaultPortAccess(
                              ports,
                              name,
                              gatewayGroups,
                            )}
                            groups={gatewayGroups}
                          />
                        ))}
                      </BAIFlex>
                    );
                  }}
                </Form.Item>
              ) : null}
            </>
          )}
        </Form.List>
        <BAIFormItem noStyle shouldUpdate>
          {({ getFieldValue }) => {
            const ports: PortFormValue[] = getFieldValue('ports') ?? [];
            const previous = source?.healthCheck?.port;
            const checked =
              ports.find((p) => p?.port === previous)?.port ?? ports[0]?.port;
            const metricsPort = source?.metricsEndpoint?.port;
            return (
              <>
                <BAIFormItem
                  name="healthCheckPath"
                  label={t('deployment.HealthCheckPath')}
                  extra={
                    checked
                      ? t('deployment.HealthCheckPathHelpWithPort', {
                          port: checked,
                        })
                      : t('deployment.HealthCheckPathHelp')
                  }
                  rules={[{ max: 1024 }]}
                >
                  <BAITextInput
                    aria-label={t('deployment.HealthCheckPath')}
                    placeholder="/health"
                  />
                </BAIFormItem>
                {metricsPort && !ports.some((p) => p?.port === metricsPort) ? (
                  <Banner
                    status="warning"
                    title={t('deployment.MetricsEndpointDropped', {
                      port: metricsPort,
                    })}
                    style={{ marginBottom: token('--spacing-5') }}
                  />
                ) : null}
              </>
            );
          }}
        </BAIFormItem>
        <BAIFormItem label={t('session.launcher.EnvironmentVariable')}>
          <EnvVarFormList
            name="environ"
            optionalEnvVars={commonEnvVars}
            formItemProps={{ validateTrigger: ['onChange', 'onBlur'] }}
          />
        </BAIFormItem>
        {projectContext ? (
          <>
            <Suspense fallback={<BAISkeleton />}>
              <VFolderMountsFormItem projectId={projectContext.id} />
            </Suspense>
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <ResourceAllocationFormItems
                project={projectContext}
                enableResourcePresets
                hideResourceGroupFormItem
                keepRestoredAllocation
              />
            </Suspense>
          </>
        ) : null}
        {acceleratorSlot || pickedAccelerator ? (
          <BAIFormItem noStyle shouldUpdate>
            {({ getFieldValue }) => {
              const { kept, dropped } = planAccelerators({
                environments: getFieldValue('environments'),
                resource: getFieldValue('resource'),
              });
              return (
                <>
                  {kept.length ? (
                    <Banner
                      status="info"
                      title={t('deployment.OtherAcceleratorsKept', {
                        slots: slotList(kept),
                      })}
                      style={{ marginBottom: token('--spacing-5') }}
                    />
                  ) : null}
                  {dropped.length ? (
                    <Banner
                      status="warning"
                      title={t('deployment.AcceleratorsDropped', {
                        slots: slotList(dropped),
                      })}
                      style={{ marginBottom: token('--spacing-5') }}
                    />
                  ) : null}
                </>
              );
            }}
          </BAIFormItem>
        ) : null}
        {project ? (
          <>
            <BAIFormItem
              name="replicaCount"
              label={t('deployment.DesiredReplicas')}
              tooltip={t('deployment.DesiredReplicasTooltip')}
              rules={[
                {
                  required: true,
                  message: t('deployment.DesiredReplicasRequired'),
                },
              ]}
            >
              <BAINumberInput
                width="100%"
                min={1}
                aria-label={t('deployment.DesiredReplicas')}
              />
            </BAIFormItem>
            <BAIFormItem
              name="tags"
              label={t('deployment.Tags')}
              tooltip={t('deployment.TagsTooltip')}
            >
              <BAITagsInput
                aria-label={t('deployment.Tags')}
                placeholder={t('deployment.TagsPlaceholder')}
                tokenSeparators={[',', ' ']}
              />
            </BAIFormItem>
          </>
        ) : null}
      </Form>
    </BAIModal>
  );
};

export default GeneralDeploymentModal;
