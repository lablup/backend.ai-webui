/**
 * @generated SignedSource<<a3990a9dd4ba08091b0492a88d28e02b>>
 * @lightSyntaxTransform
 * @nogrep
 */
/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from 'relay-runtime';

export type ClusterMode = 'MULTI_NODE' | 'SINGLE_NODE' | '%future added value';
export type OrderDirection = 'ASC' | 'DESC' | '%future added value';
export type DeploymentRevisionFilter = {
  clusterMode?: ClusterModeEnumFilter | null | undefined;
  clusterSize?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  deploymentId?: UUIDFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  imageId?: UUIDFilter | null | undefined;
  modelVfolderId?: UUIDFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  revisionNumber?: IntFilter | null | undefined;
  revisionPresetId?: UUIDFilter | null | undefined;
  runtimeVariantId?: UUIDFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type ClusterModeEnumFilter = {
  equals?: ClusterMode | null | undefined;
  in?: ReadonlyArray<ClusterMode> | null | undefined;
  notEquals?: ClusterMode | null | undefined;
  notIn?: ReadonlyArray<ClusterMode> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type DeploymentRevisionOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  revisionNumber?: OrderDirection | null | undefined;
};
export type DeploymentRevisionHistoryTabListQuery$variables = {
  deploymentId: string;
  filter?: DeploymentRevisionFilter | null | undefined;
  isModelDeployment: boolean;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<DeploymentRevisionOrderBy> | null | undefined;
};
export type DeploymentRevisionHistoryTabListQuery$data = {
  readonly deployment:
    | {
        readonly currentRevision:
          | {
              readonly fieldId: string;
            }
          | null
          | undefined;
        readonly currentRevisionId: string | null | undefined;
        readonly revisions: {
          readonly items: ReadonlyArray<{
            readonly clusterMode: ClusterMode;
            readonly clusterSize: number;
            readonly createdAt: string;
            readonly fieldId: string;
            readonly id: string;
            readonly image:
              | {
                  readonly architecture: string;
                  readonly id: string;
                  readonly name: string;
                }
              | null
              | undefined;
            readonly revisionNumber: number;
            readonly startupCommand: string | null | undefined;
            readonly ' $fragmentSpreads': FragmentRefs<
              | 'DeploymentAddRevisionModal_revisionSource'
              | 'DeploymentRevisionDetail_revision'
              | 'GeneralDeploymentModal_revision'
            >;
          }>;
          readonly totalCount: number;
        };
        readonly targetRevisionId: string | null | undefined;
      }
    | null
    | undefined;
  readonly modelDeployment?:
    | {
        readonly revisions: {
          readonly items: ReadonlyArray<{
            readonly deploymentRevisionId: string | null | undefined;
            readonly fieldId: string;
            readonly modelDefinitionOverride: unknown | null | undefined;
            readonly modelMountConfig: {
              readonly vfolder:
                | {
                    readonly entityId: string;
                    readonly name: string;
                  }
                | null
                | undefined;
              readonly vfolderId: string | null | undefined;
            };
            readonly revisionPreset:
              | {
                  readonly name: string;
                }
              | null
              | undefined;
            readonly runtimeVariant:
              | {
                  readonly name: string;
                }
              | null
              | undefined;
            readonly ' $fragmentSpreads': FragmentRefs<
              | 'DeploymentRevisionCompareDrawer_modelRevision'
              | 'DeploymentRevisionDetail_modelRevision'
            >;
          }>;
        };
      }
    | null
    | undefined;
};
export type DeploymentRevisionHistoryTabListQuery = {
  response: DeploymentRevisionHistoryTabListQuery$data;
  variables: DeploymentRevisionHistoryTabListQuery$variables;
};

const node: ConcreteRequest = (function () {
  var v0 = {
      defaultValue: null,
      kind: 'LocalArgument',
      name: 'deploymentId',
    },
    v1 = {
      defaultValue: null,
      kind: 'LocalArgument',
      name: 'filter',
    },
    v2 = {
      defaultValue: null,
      kind: 'LocalArgument',
      name: 'isModelDeployment',
    },
    v3 = {
      defaultValue: null,
      kind: 'LocalArgument',
      name: 'limit',
    },
    v4 = {
      defaultValue: null,
      kind: 'LocalArgument',
      name: 'offset',
    },
    v5 = {
      defaultValue: null,
      kind: 'LocalArgument',
      name: 'orderBy',
    },
    v6 = [
      {
        kind: 'Variable',
        name: 'id',
        variableName: 'deploymentId',
      },
    ],
    v7 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'currentRevisionId',
      storageKey: null,
    },
    v8 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'targetRevisionId',
      storageKey: null,
    },
    v9 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'fieldId',
      storageKey: null,
    },
    v10 = [
      {
        kind: 'Variable',
        name: 'filter',
        variableName: 'filter',
      },
      {
        kind: 'Variable',
        name: 'limit',
        variableName: 'limit',
      },
      {
        kind: 'Variable',
        name: 'offset',
        variableName: 'offset',
      },
      {
        kind: 'Variable',
        name: 'orderBy',
        variableName: 'orderBy',
      },
    ],
    v11 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'totalCount',
      storageKey: null,
    },
    v12 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'id',
      storageKey: null,
    },
    v13 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'revisionNumber',
      storageKey: null,
    },
    v14 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'createdAt',
      storageKey: null,
    },
    v15 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'clusterMode',
      storageKey: null,
    },
    v16 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'clusterSize',
      storageKey: null,
    },
    v17 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'startupCommand',
      storageKey: null,
    },
    v18 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'name',
      storageKey: null,
    },
    v19 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'architecture',
      storageKey: null,
    },
    v20 = [
      {
        kind: 'Literal',
        name: 'limit',
        value: 100,
      },
    ],
    v21 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'deploymentRevisionId',
      storageKey: null,
    },
    v22 = [v18 /*: any*/],
    v23 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'modelDefinitionOverride',
      storageKey: null,
    },
    v24 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'vfolderId',
      storageKey: null,
    },
    v25 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'entityId',
      storageKey: null,
    },
    v26 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'key',
      storageKey: null,
    },
    v27 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'value',
      storageKey: null,
    },
    v28 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'mountDestination',
      storageKey: null,
    },
    v29 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'subpath',
      storageKey: null,
    },
    v30 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'runtimeVariantPresetId',
      storageKey: null,
    },
    v31 = {
      alias: null,
      args: null,
      concreteType: 'ModelMountConfig',
      kind: 'LinkedField',
      name: 'modelMountConfig',
      plural: false,
      selections: [
        v24 /*: any*/,
        {
          alias: null,
          args: null,
          concreteType: 'VFolder',
          kind: 'LinkedField',
          name: 'vfolder',
          plural: false,
          selections: [v25 /*: any*/, v18 /*: any*/, v12 /*: any*/],
          storageKey: null,
        },
        v28 /*: any*/,
        {
          alias: null,
          args: null,
          kind: 'ScalarField',
          name: 'definitionPath',
          storageKey: null,
        },
        v29 /*: any*/,
      ],
      storageKey: null,
    },
    v32 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'port',
      storageKey: null,
    },
    v33 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'path',
      storageKey: null,
    };
  return {
    fragment: {
      argumentDefinitions: [
        v0 /*: any*/,
        v1 /*: any*/,
        v2 /*: any*/,
        v3 /*: any*/,
        v4 /*: any*/,
        v5 /*: any*/,
      ],
      kind: 'Fragment',
      metadata: null,
      name: 'DeploymentRevisionHistoryTabListQuery',
      selections: [
        {
          alias: null,
          args: v6 /*: any*/,
          concreteType: 'Deployment',
          kind: 'LinkedField',
          name: 'deployment',
          plural: false,
          selections: [
            v7 /*: any*/,
            v8 /*: any*/,
            {
              alias: null,
              args: null,
              concreteType: 'DeploymentRevision',
              kind: 'LinkedField',
              name: 'currentRevision',
              plural: false,
              selections: [v9 /*: any*/],
              storageKey: null,
            },
            {
              alias: null,
              args: v10 /*: any*/,
              concreteType: 'DeploymentRevisionPage',
              kind: 'LinkedField',
              name: 'revisions',
              plural: false,
              selections: [
                v11 /*: any*/,
                {
                  alias: null,
                  args: null,
                  concreteType: 'DeploymentRevision',
                  kind: 'LinkedField',
                  name: 'items',
                  plural: true,
                  selections: [
                    v12 /*: any*/,
                    v9 /*: any*/,
                    v13 /*: any*/,
                    v14 /*: any*/,
                    v15 /*: any*/,
                    v16 /*: any*/,
                    v17 /*: any*/,
                    {
                      alias: null,
                      args: null,
                      concreteType: 'Image',
                      kind: 'LinkedField',
                      name: 'image',
                      plural: false,
                      selections: [v12 /*: any*/, v18 /*: any*/, v19 /*: any*/],
                      storageKey: null,
                    },
                    {
                      args: null,
                      kind: 'FragmentSpread',
                      name: 'DeploymentRevisionDetail_revision',
                    },
                    {
                      args: null,
                      kind: 'FragmentSpread',
                      name: 'DeploymentAddRevisionModal_revisionSource',
                    },
                    {
                      args: null,
                      kind: 'FragmentSpread',
                      name: 'GeneralDeploymentModal_revision',
                    },
                  ],
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
          ],
          storageKey: null,
        },
        {
          condition: 'isModelDeployment',
          kind: 'Condition',
          passingValue: true,
          selections: [
            {
              alias: null,
              args: v6 /*: any*/,
              concreteType: 'ModelDeployment',
              kind: 'LinkedField',
              name: 'modelDeployment',
              plural: false,
              selections: [
                {
                  alias: null,
                  args: v20 /*: any*/,
                  concreteType: 'ModelRevisionPage',
                  kind: 'LinkedField',
                  name: 'revisions',
                  plural: false,
                  selections: [
                    {
                      alias: null,
                      args: null,
                      concreteType: 'ModelRevision',
                      kind: 'LinkedField',
                      name: 'items',
                      plural: true,
                      selections: [
                        v9 /*: any*/,
                        v21 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          concreteType: 'RuntimeVariant',
                          kind: 'LinkedField',
                          name: 'runtimeVariant',
                          plural: false,
                          selections: v22 /*: any*/,
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          concreteType: 'DeploymentRevisionPreset',
                          kind: 'LinkedField',
                          name: 'revisionPreset',
                          plural: false,
                          selections: v22 /*: any*/,
                          storageKey: null,
                        },
                        v23 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          concreteType: 'ModelMountConfig',
                          kind: 'LinkedField',
                          name: 'modelMountConfig',
                          plural: false,
                          selections: [
                            v24 /*: any*/,
                            {
                              alias: null,
                              args: null,
                              concreteType: 'VFolder',
                              kind: 'LinkedField',
                              name: 'vfolder',
                              plural: false,
                              selections: [v25 /*: any*/, v18 /*: any*/],
                              storageKey: null,
                            },
                          ],
                          storageKey: null,
                        },
                        {
                          args: null,
                          kind: 'FragmentSpread',
                          name: 'DeploymentRevisionDetail_modelRevision',
                        },
                        {
                          args: null,
                          kind: 'FragmentSpread',
                          name: 'DeploymentRevisionCompareDrawer_modelRevision',
                        },
                      ],
                      storageKey: null,
                    },
                  ],
                  storageKey: 'revisions(limit:100)',
                },
              ],
              storageKey: null,
            },
          ],
        },
      ],
      type: 'Query',
      abstractKey: null,
    },
    kind: 'Request',
    operation: {
      argumentDefinitions: [
        v0 /*: any*/,
        v1 /*: any*/,
        v5 /*: any*/,
        v3 /*: any*/,
        v4 /*: any*/,
        v2 /*: any*/,
      ],
      kind: 'Operation',
      name: 'DeploymentRevisionHistoryTabListQuery',
      selections: [
        {
          alias: null,
          args: v6 /*: any*/,
          concreteType: 'Deployment',
          kind: 'LinkedField',
          name: 'deployment',
          plural: false,
          selections: [
            v7 /*: any*/,
            v8 /*: any*/,
            {
              alias: null,
              args: null,
              concreteType: 'DeploymentRevision',
              kind: 'LinkedField',
              name: 'currentRevision',
              plural: false,
              selections: [v9 /*: any*/, v12 /*: any*/],
              storageKey: null,
            },
            {
              alias: null,
              args: v10 /*: any*/,
              concreteType: 'DeploymentRevisionPage',
              kind: 'LinkedField',
              name: 'revisions',
              plural: false,
              selections: [
                v11 /*: any*/,
                {
                  alias: null,
                  args: null,
                  concreteType: 'DeploymentRevision',
                  kind: 'LinkedField',
                  name: 'items',
                  plural: true,
                  selections: [
                    v12 /*: any*/,
                    v9 /*: any*/,
                    v13 /*: any*/,
                    v14 /*: any*/,
                    v15 /*: any*/,
                    v16 /*: any*/,
                    v17 /*: any*/,
                    {
                      alias: null,
                      args: null,
                      concreteType: 'Image',
                      kind: 'LinkedField',
                      name: 'image',
                      plural: false,
                      selections: [
                        v12 /*: any*/,
                        v18 /*: any*/,
                        v19 /*: any*/,
                        v25 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'tag',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          concreteType: 'ImageLabel',
                          kind: 'LinkedField',
                          name: 'labels',
                          plural: true,
                          selections: [v26 /*: any*/, v27 /*: any*/],
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'registryHost',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'image',
                          storageKey: null,
                        },
                      ],
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      concreteType: 'ResourceSlotQuantity',
                      kind: 'LinkedField',
                      name: 'resourceSlots',
                      plural: true,
                      selections: [
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'slotName',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'quantity',
                          storageKey: null,
                        },
                      ],
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'resourceOpts',
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'environ',
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      concreteType: 'DeploymentRevisionMount',
                      kind: 'LinkedField',
                      name: 'mounts',
                      plural: true,
                      selections: [
                        v24 /*: any*/,
                        v28 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'mountPermission',
                          storageKey: null,
                        },
                        v29 /*: any*/,
                      ],
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'revisionPresetId',
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'runtimeVariantId',
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      concreteType: 'RuntimeVariant',
                      kind: 'LinkedField',
                      name: 'runtimeVariant',
                      plural: false,
                      selections: [
                        v18 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'readsVfolderConfigFiles',
                          storageKey: null,
                        },
                        v12 /*: any*/,
                      ],
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      concreteType: 'DeploymentRevisionPresetValue',
                      kind: 'LinkedField',
                      name: 'presetValues',
                      plural: true,
                      selections: [v30 /*: any*/, v27 /*: any*/],
                      storageKey: null,
                    },
                    v31 /*: any*/,
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'modelDefinition',
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'imageId',
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      concreteType: 'DeploymentRevisionPort',
                      kind: 'LinkedField',
                      name: 'ports',
                      plural: true,
                      selections: [
                        v32 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'protocol',
                          storageKey: null,
                        },
                      ],
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      concreteType: 'DeploymentHealthCheck',
                      kind: 'LinkedField',
                      name: 'healthCheck',
                      plural: false,
                      selections: [
                        v32 /*: any*/,
                        v33 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'interval',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'maxRetries',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'initialDelay',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'maxWaitTime',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'expectedStatusCode',
                          storageKey: null,
                        },
                      ],
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      concreteType: 'DeploymentMetricsEndpoint',
                      kind: 'LinkedField',
                      name: 'metricsEndpoint',
                      plural: false,
                      selections: [v32 /*: any*/, v33 /*: any*/],
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'bootstrapScript',
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'callbackUrl',
                      storageKey: null,
                    },
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'terminationGracePeriod',
                      storageKey: null,
                    },
                  ],
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
            v12 /*: any*/,
          ],
          storageKey: null,
        },
        {
          condition: 'isModelDeployment',
          kind: 'Condition',
          passingValue: true,
          selections: [
            {
              alias: null,
              args: v6 /*: any*/,
              concreteType: 'ModelDeployment',
              kind: 'LinkedField',
              name: 'modelDeployment',
              plural: false,
              selections: [
                {
                  alias: null,
                  args: v20 /*: any*/,
                  concreteType: 'ModelRevisionPage',
                  kind: 'LinkedField',
                  name: 'revisions',
                  plural: false,
                  selections: [
                    {
                      alias: null,
                      args: null,
                      concreteType: 'ModelRevision',
                      kind: 'LinkedField',
                      name: 'items',
                      plural: true,
                      selections: [
                        v9 /*: any*/,
                        v21 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          concreteType: 'RuntimeVariant',
                          kind: 'LinkedField',
                          name: 'runtimeVariant',
                          plural: false,
                          selections: [
                            v18 /*: any*/,
                            v12 /*: any*/,
                            {
                              alias: null,
                              args: v20 /*: any*/,
                              concreteType: 'RuntimeVariantPresetPage',
                              kind: 'LinkedField',
                              name: 'presets',
                              plural: false,
                              selections: [
                                {
                                  alias: null,
                                  args: null,
                                  concreteType: 'RuntimeVariantPreset',
                                  kind: 'LinkedField',
                                  name: 'items',
                                  plural: true,
                                  selections: [
                                    v25 /*: any*/,
                                    v18 /*: any*/,
                                    {
                                      alias: null,
                                      args: null,
                                      kind: 'ScalarField',
                                      name: 'displayName',
                                      storageKey: null,
                                    },
                                    v26 /*: any*/,
                                    v12 /*: any*/,
                                  ],
                                  storageKey: null,
                                },
                              ],
                              storageKey: 'presets(limit:100)',
                            },
                          ],
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          concreteType: 'DeploymentRevisionPreset',
                          kind: 'LinkedField',
                          name: 'revisionPreset',
                          plural: false,
                          selections: [v18 /*: any*/, v12 /*: any*/],
                          storageKey: null,
                        },
                        v23 /*: any*/,
                        v31 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          concreteType: 'DeploymentRevisionPresetValue',
                          kind: 'LinkedField',
                          name: 'presetValues',
                          plural: true,
                          selections: [
                            v30 /*: any*/,
                            v26 /*: any*/,
                            v27 /*: any*/,
                          ],
                          storageKey: null,
                        },
                        v12 /*: any*/,
                      ],
                      storageKey: null,
                    },
                  ],
                  storageKey: 'revisions(limit:100)',
                },
                v12 /*: any*/,
              ],
              storageKey: null,
            },
          ],
        },
      ],
    },
    params: {
      cacheID: '5c283ce350e6e42fd3a84f4f63611d99',
      id: null,
      metadata: {},
      name: 'DeploymentRevisionHistoryTabListQuery',
      operationKind: 'query',
      text: 'query DeploymentRevisionHistoryTabListQuery(\n  $deploymentId: UUID!\n  $filter: DeploymentRevisionFilter\n  $orderBy: [DeploymentRevisionOrderBy!]\n  $limit: Int\n  $offset: Int\n  $isModelDeployment: Boolean!\n) {\n  deployment(id: $deploymentId) {\n    currentRevisionId\n    targetRevisionId\n    currentRevision {\n      fieldId\n      id\n    }\n    revisions(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n      totalCount\n      items {\n        id\n        fieldId\n        revisionNumber\n        createdAt\n        clusterMode\n        clusterSize\n        startupCommand\n        image {\n          id\n          name\n          architecture\n        }\n        ...DeploymentRevisionDetail_revision\n        ...DeploymentAddRevisionModal_revisionSource\n        ...GeneralDeploymentModal_revision\n      }\n    }\n    id\n  }\n  modelDeployment(id: $deploymentId) @include(if: $isModelDeployment) {\n    revisions(limit: 100) {\n      items {\n        fieldId\n        deploymentRevisionId\n        runtimeVariant {\n          name\n          id\n        }\n        revisionPreset {\n          name\n          id\n        }\n        modelDefinitionOverride\n        modelMountConfig {\n          vfolderId\n          vfolder {\n            entityId\n            name\n            id\n          }\n        }\n        ...DeploymentRevisionDetail_modelRevision\n        ...DeploymentRevisionCompareDrawer_modelRevision\n        id\n      }\n    }\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment DeploymentAddRevisionModal_revisionSource on DeploymentRevision {\n  revisionPresetId\n  clusterMode\n  clusterSize\n  resourceOpts\n  resourceSlots {\n    slotName\n    quantity\n  }\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  runtimeVariantId\n  runtimeVariant {\n    name\n    readsVfolderConfigFiles\n    id\n  }\n  environ\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    vfolder {\n      entityId\n      name\n      id\n    }\n    mountDestination\n    definitionPath\n    subpath\n  }\n  modelDefinition\n  image {\n    id\n    name\n    architecture\n  }\n}\n\nfragment DeploymentRevisionCompareDrawer_modelRevision on ModelRevision {\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      name\n      id\n    }\n  }\n  modelDefinitionOverride\n}\n\nfragment DeploymentRevisionDetail_modelRevision on ModelRevision {\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      entityId\n      name\n      id\n    }\n  }\n  modelDefinitionOverride\n}\n\nfragment DeploymentRevisionDetail_revision on DeploymentRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  image {\n    id\n    entityId\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n  runtimeVariantId\n  modelDefinition\n  modelMountConfig {\n    vfolderId\n  }\n}\n',
    },
  };
})();

(node as any).hash = '2b01f3603070fd4954fe62c0a197ef1d';

export default node;
