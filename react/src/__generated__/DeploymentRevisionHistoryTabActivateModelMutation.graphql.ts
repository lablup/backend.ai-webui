/**
 * @generated SignedSource<<81362f71ed798dc084607fd0d830cf90>>
 * @lightSyntaxTransform
 * @nogrep
 */
/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from 'relay-runtime';

export type DeploymentDesiredState =
  'READY' | 'TERMINATED' | '%future added value';
export type ActivateModelRevisionInput = {
  revisionId: string;
};
export type DeploymentRevisionHistoryTabActivateModelMutation$variables = {
  input: ActivateModelRevisionInput;
  modelDeploymentId: string;
};
export type DeploymentRevisionHistoryTabActivateModelMutation$data = {
  readonly activateModelRevision: {
    readonly currentRevision:
      | {
          readonly deploymentRevisionId: string | null | undefined;
          readonly id: string;
          readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionDetail_modelRevision'>;
        }
      | null
      | undefined;
    readonly currentRevisionId: string | null | undefined;
    readonly deployment:
      | {
          readonly currentRevision:
            | {
                readonly id: string;
                readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionDetail_revision'>;
              }
            | null
            | undefined;
          readonly currentRevisionId: string | null | undefined;
          readonly desiredState: DeploymentDesiredState;
          readonly id: string;
          readonly targetRevision:
            | {
                readonly id: string;
                readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionDetail_revision'>;
              }
            | null
            | undefined;
          readonly targetRevisionId: string | null | undefined;
        }
      | null
      | undefined;
    readonly id: string;
  };
};
export type DeploymentRevisionHistoryTabActivateModelMutation = {
  response: DeploymentRevisionHistoryTabActivateModelMutation$data;
  variables: DeploymentRevisionHistoryTabActivateModelMutation$variables;
};

const node: ConcreteRequest = (function () {
  var v0 = {
      defaultValue: null,
      kind: 'LocalArgument',
      name: 'input',
    },
    v1 = {
      defaultValue: null,
      kind: 'LocalArgument',
      name: 'modelDeploymentId',
    },
    v2 = [
      {
        kind: 'Variable',
        name: 'input',
        variableName: 'input',
      },
      {
        kind: 'Variable',
        name: 'modelDeploymentId',
        variableName: 'modelDeploymentId',
      },
    ],
    v3 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'id',
      storageKey: null,
    },
    v4 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'currentRevisionId',
      storageKey: null,
    },
    v5 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'deploymentRevisionId',
      storageKey: null,
    },
    v6 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'targetRevisionId',
      storageKey: null,
    },
    v7 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'desiredState',
      storageKey: null,
    },
    v8 = [
      v3 /*: any*/,
      {
        args: null,
        kind: 'FragmentSpread',
        name: 'DeploymentRevisionDetail_revision',
      },
    ],
    v9 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'name',
      storageKey: null,
    },
    v10 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'entityId',
      storageKey: null,
    },
    v11 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'key',
      storageKey: null,
    },
    v12 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'value',
      storageKey: null,
    },
    v13 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'vfolderId',
      storageKey: null,
    },
    v14 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'mountDestination',
      storageKey: null,
    },
    v15 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'subpath',
      storageKey: null,
    },
    v16 = [
      v3 /*: any*/,
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'fieldId',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'revisionNumber',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'createdAt',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'clusterMode',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'clusterSize',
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
          v13 /*: any*/,
          v14 /*: any*/,
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'mountPermission',
            storageKey: null,
          },
          v15 /*: any*/,
        ],
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        concreteType: 'Image',
        kind: 'LinkedField',
        name: 'image',
        plural: false,
        selections: [
          v3 /*: any*/,
          v10 /*: any*/,
          v9 /*: any*/,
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
            kind: 'ScalarField',
            name: 'architecture',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            concreteType: 'ImageLabel',
            kind: 'LinkedField',
            name: 'labels',
            plural: true,
            selections: [v11 /*: any*/, v12 /*: any*/],
            storageKey: null,
          },
        ],
        storageKey: null,
      },
    ];
  return {
    fragment: {
      argumentDefinitions: [v0 /*: any*/, v1 /*: any*/],
      kind: 'Fragment',
      metadata: null,
      name: 'DeploymentRevisionHistoryTabActivateModelMutation',
      selections: [
        {
          alias: null,
          args: v2 /*: any*/,
          concreteType: 'ModelDeployment',
          kind: 'LinkedField',
          name: 'activateModelRevision',
          plural: false,
          selections: [
            v3 /*: any*/,
            v4 /*: any*/,
            {
              alias: null,
              args: null,
              concreteType: 'ModelRevision',
              kind: 'LinkedField',
              name: 'currentRevision',
              plural: false,
              selections: [
                v3 /*: any*/,
                v5 /*: any*/,
                {
                  args: null,
                  kind: 'FragmentSpread',
                  name: 'DeploymentRevisionDetail_modelRevision',
                },
              ],
              storageKey: null,
            },
            {
              alias: null,
              args: null,
              concreteType: 'Deployment',
              kind: 'LinkedField',
              name: 'deployment',
              plural: false,
              selections: [
                v3 /*: any*/,
                v4 /*: any*/,
                v6 /*: any*/,
                v7 /*: any*/,
                {
                  alias: null,
                  args: null,
                  concreteType: 'DeploymentRevision',
                  kind: 'LinkedField',
                  name: 'currentRevision',
                  plural: false,
                  selections: v8 /*: any*/,
                  storageKey: null,
                },
                {
                  alias: null,
                  args: null,
                  concreteType: 'DeploymentRevision',
                  kind: 'LinkedField',
                  name: 'targetRevision',
                  plural: false,
                  selections: v8 /*: any*/,
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
          ],
          storageKey: null,
        },
      ],
      type: 'Mutation',
      abstractKey: null,
    },
    kind: 'Request',
    operation: {
      argumentDefinitions: [v1 /*: any*/, v0 /*: any*/],
      kind: 'Operation',
      name: 'DeploymentRevisionHistoryTabActivateModelMutation',
      selections: [
        {
          alias: null,
          args: v2 /*: any*/,
          concreteType: 'ModelDeployment',
          kind: 'LinkedField',
          name: 'activateModelRevision',
          plural: false,
          selections: [
            v3 /*: any*/,
            v4 /*: any*/,
            {
              alias: null,
              args: null,
              concreteType: 'ModelRevision',
              kind: 'LinkedField',
              name: 'currentRevision',
              plural: false,
              selections: [
                v3 /*: any*/,
                v5 /*: any*/,
                {
                  alias: null,
                  args: null,
                  concreteType: 'RuntimeVariant',
                  kind: 'LinkedField',
                  name: 'runtimeVariant',
                  plural: false,
                  selections: [
                    v9 /*: any*/,
                    {
                      alias: null,
                      args: [
                        {
                          kind: 'Literal',
                          name: 'limit',
                          value: 100,
                        },
                      ],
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
                            v10 /*: any*/,
                            v9 /*: any*/,
                            {
                              alias: null,
                              args: null,
                              kind: 'ScalarField',
                              name: 'displayName',
                              storageKey: null,
                            },
                            v11 /*: any*/,
                            v3 /*: any*/,
                          ],
                          storageKey: null,
                        },
                      ],
                      storageKey: 'presets(limit:100)',
                    },
                    v3 /*: any*/,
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
                  selections: [
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'runtimeVariantPresetId',
                      storageKey: null,
                    },
                    v11 /*: any*/,
                    v12 /*: any*/,
                  ],
                  storageKey: null,
                },
                {
                  alias: null,
                  args: null,
                  concreteType: 'ModelMountConfig',
                  kind: 'LinkedField',
                  name: 'modelMountConfig',
                  plural: false,
                  selections: [
                    v13 /*: any*/,
                    v14 /*: any*/,
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'definitionPath',
                      storageKey: null,
                    },
                    v15 /*: any*/,
                    {
                      alias: null,
                      args: null,
                      concreteType: 'VFolder',
                      kind: 'LinkedField',
                      name: 'vfolder',
                      plural: false,
                      selections: [v10 /*: any*/, v9 /*: any*/, v3 /*: any*/],
                      storageKey: null,
                    },
                  ],
                  storageKey: null,
                },
                {
                  alias: null,
                  args: null,
                  kind: 'ScalarField',
                  name: 'modelDefinitionOverride',
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
            {
              alias: null,
              args: null,
              concreteType: 'Deployment',
              kind: 'LinkedField',
              name: 'deployment',
              plural: false,
              selections: [
                v3 /*: any*/,
                v4 /*: any*/,
                v6 /*: any*/,
                v7 /*: any*/,
                {
                  alias: null,
                  args: null,
                  concreteType: 'DeploymentRevision',
                  kind: 'LinkedField',
                  name: 'currentRevision',
                  plural: false,
                  selections: v16 /*: any*/,
                  storageKey: null,
                },
                {
                  alias: null,
                  args: null,
                  concreteType: 'DeploymentRevision',
                  kind: 'LinkedField',
                  name: 'targetRevision',
                  plural: false,
                  selections: v16 /*: any*/,
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
          ],
          storageKey: null,
        },
      ],
    },
    params: {
      cacheID: '20f194ec16c09977a7a152ae69d922b4',
      id: null,
      metadata: {},
      name: 'DeploymentRevisionHistoryTabActivateModelMutation',
      operationKind: 'mutation',
      text: 'mutation DeploymentRevisionHistoryTabActivateModelMutation(\n  $modelDeploymentId: UUID!\n  $input: ActivateModelRevisionInput!\n) {\n  activateModelRevision(modelDeploymentId: $modelDeploymentId, input: $input) {\n    id\n    currentRevisionId\n    currentRevision {\n      id\n      deploymentRevisionId\n      ...DeploymentRevisionDetail_modelRevision\n    }\n    deployment {\n      id\n      currentRevisionId\n      targetRevisionId\n      desiredState\n      currentRevision {\n        id\n        ...DeploymentRevisionDetail_revision\n      }\n      targetRevision {\n        id\n        ...DeploymentRevisionDetail_revision\n      }\n    }\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment DeploymentRevisionDetail_modelRevision on ModelRevision {\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      entityId\n      name\n      id\n    }\n  }\n  modelDefinitionOverride\n}\n\nfragment DeploymentRevisionDetail_revision on DeploymentRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  image {\n    id\n    entityId\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n}\n',
    },
  };
})();

(node as any).hash = 'daa37ea42ead1b59fdb066f9a473f755';

export default node;
