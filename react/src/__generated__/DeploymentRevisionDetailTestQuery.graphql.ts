/**
 * @generated SignedSource<<c363d08a5b0d6e8d5f12323ee4feb834>>
 * @lightSyntaxTransform
 * @nogrep
 */
/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from 'relay-runtime';

export type DeploymentRevisionDetailTestQuery$variables = Record<
  PropertyKey,
  never
>;
export type DeploymentRevisionDetailTestQuery$data = {
  readonly deploymentRevision:
    | {
        readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionDetail_revision'>;
      }
    | null
    | undefined;
  readonly modelDeployment:
    | {
        readonly currentRevision:
          | {
              readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionDetail_modelRevision'>;
            }
          | null
          | undefined;
      }
    | null
    | undefined;
};
export type DeploymentRevisionDetailTestQuery = {
  response: DeploymentRevisionDetailTestQuery$data;
  variables: DeploymentRevisionDetailTestQuery$variables;
};

const node: ConcreteRequest = (function () {
  var v0 = [
      {
        kind: 'Literal',
        name: 'id',
        value: '00000000-0000-0000-0000-000000000001',
      },
    ],
    v1 = [
      {
        kind: 'Literal',
        name: 'id',
        value: '00000000-0000-0000-0000-000000000002',
      },
    ],
    v2 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'id',
      storageKey: null,
    },
    v3 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'vfolderId',
      storageKey: null,
    },
    v4 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'mountDestination',
      storageKey: null,
    },
    v5 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'subpath',
      storageKey: null,
    },
    v6 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'entityId',
      storageKey: null,
    },
    v7 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'name',
      storageKey: null,
    },
    v8 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'key',
      storageKey: null,
    },
    v9 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'value',
      storageKey: null,
    },
    v10 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'Int',
    },
    v11 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'JSON',
    },
    v12 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'UUID',
    },
    v13 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'ID',
    },
    v14 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'String',
    },
    v15 = {
      enumValues: null,
      nullable: true,
      plural: false,
      type: 'String',
    },
    v16 = {
      enumValues: null,
      nullable: true,
      plural: false,
      type: 'UUID',
    };
  return {
    fragment: {
      argumentDefinitions: [],
      kind: 'Fragment',
      metadata: null,
      name: 'DeploymentRevisionDetailTestQuery',
      selections: [
        {
          alias: null,
          args: v0 /*: any*/,
          concreteType: 'DeploymentRevision',
          kind: 'LinkedField',
          name: 'deploymentRevision',
          plural: false,
          selections: [
            {
              args: null,
              kind: 'FragmentSpread',
              name: 'DeploymentRevisionDetail_revision',
            },
          ],
          storageKey:
            'deploymentRevision(id:"00000000-0000-0000-0000-000000000001")',
        },
        {
          alias: null,
          args: v1 /*: any*/,
          concreteType: 'ModelDeployment',
          kind: 'LinkedField',
          name: 'modelDeployment',
          plural: false,
          selections: [
            {
              alias: null,
              args: null,
              concreteType: 'ModelRevision',
              kind: 'LinkedField',
              name: 'currentRevision',
              plural: false,
              selections: [
                {
                  args: null,
                  kind: 'FragmentSpread',
                  name: 'DeploymentRevisionDetail_modelRevision',
                },
              ],
              storageKey: null,
            },
          ],
          storageKey:
            'modelDeployment(id:"00000000-0000-0000-0000-000000000002")',
        },
      ],
      type: 'Query',
      abstractKey: null,
    },
    kind: 'Request',
    operation: {
      argumentDefinitions: [],
      kind: 'Operation',
      name: 'DeploymentRevisionDetailTestQuery',
      selections: [
        {
          alias: null,
          args: v0 /*: any*/,
          concreteType: 'DeploymentRevision',
          kind: 'LinkedField',
          name: 'deploymentRevision',
          plural: false,
          selections: [
            v2 /*: any*/,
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
                v3 /*: any*/,
                v4 /*: any*/,
                {
                  alias: null,
                  args: null,
                  kind: 'ScalarField',
                  name: 'mountPermission',
                  storageKey: null,
                },
                v5 /*: any*/,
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
                v2 /*: any*/,
                v6 /*: any*/,
                v7 /*: any*/,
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
                  selections: [v8 /*: any*/, v9 /*: any*/],
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
          ],
          storageKey:
            'deploymentRevision(id:"00000000-0000-0000-0000-000000000001")',
        },
        {
          alias: null,
          args: v1 /*: any*/,
          concreteType: 'ModelDeployment',
          kind: 'LinkedField',
          name: 'modelDeployment',
          plural: false,
          selections: [
            {
              alias: null,
              args: null,
              concreteType: 'ModelRevision',
              kind: 'LinkedField',
              name: 'currentRevision',
              plural: false,
              selections: [
                {
                  alias: null,
                  args: null,
                  concreteType: 'RuntimeVariant',
                  kind: 'LinkedField',
                  name: 'runtimeVariant',
                  plural: false,
                  selections: [
                    v7 /*: any*/,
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
                            v6 /*: any*/,
                            v7 /*: any*/,
                            {
                              alias: null,
                              args: null,
                              kind: 'ScalarField',
                              name: 'displayName',
                              storageKey: null,
                            },
                            v8 /*: any*/,
                            v2 /*: any*/,
                          ],
                          storageKey: null,
                        },
                      ],
                      storageKey: 'presets(limit:100)',
                    },
                    v2 /*: any*/,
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
                    v8 /*: any*/,
                    v9 /*: any*/,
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
                    v3 /*: any*/,
                    v4 /*: any*/,
                    {
                      alias: null,
                      args: null,
                      kind: 'ScalarField',
                      name: 'definitionPath',
                      storageKey: null,
                    },
                    v5 /*: any*/,
                    {
                      alias: null,
                      args: null,
                      concreteType: 'VFolder',
                      kind: 'LinkedField',
                      name: 'vfolder',
                      plural: false,
                      selections: [v6 /*: any*/, v7 /*: any*/, v2 /*: any*/],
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
                v2 /*: any*/,
              ],
              storageKey: null,
            },
            v2 /*: any*/,
          ],
          storageKey:
            'modelDeployment(id:"00000000-0000-0000-0000-000000000002")',
        },
      ],
    },
    params: {
      cacheID: 'fe4a926fe1c6688455e96574d7f63dbb',
      id: null,
      metadata: {
        relayTestingSelectionTypeInfo: {
          deploymentRevision: {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'DeploymentRevision',
          },
          'deploymentRevision.clusterMode': {
            enumValues: ['SINGLE_NODE', 'MULTI_NODE'],
            nullable: false,
            plural: false,
            type: 'ClusterMode',
          },
          'deploymentRevision.clusterSize': v10 /*: any*/,
          'deploymentRevision.createdAt': {
            enumValues: null,
            nullable: false,
            plural: false,
            type: 'DateTime',
          },
          'deploymentRevision.environ': v11 /*: any*/,
          'deploymentRevision.fieldId': v12 /*: any*/,
          'deploymentRevision.id': v13 /*: any*/,
          'deploymentRevision.image': {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'Image',
          },
          'deploymentRevision.image.architecture': v14 /*: any*/,
          'deploymentRevision.image.entityId': v12 /*: any*/,
          'deploymentRevision.image.id': v13 /*: any*/,
          'deploymentRevision.image.labels': {
            enumValues: null,
            nullable: false,
            plural: true,
            type: 'ImageLabel',
          },
          'deploymentRevision.image.labels.key': v14 /*: any*/,
          'deploymentRevision.image.labels.value': v14 /*: any*/,
          'deploymentRevision.image.name': v14 /*: any*/,
          'deploymentRevision.image.tag': v15 /*: any*/,
          'deploymentRevision.mounts': {
            enumValues: null,
            nullable: false,
            plural: true,
            type: 'DeploymentRevisionMount',
          },
          'deploymentRevision.mounts.mountDestination': v15 /*: any*/,
          'deploymentRevision.mounts.mountPermission': {
            enumValues: ['NONE', 'READ_ONLY', 'READ_WRITE'],
            nullable: false,
            plural: false,
            type: 'VFolderMountPermission',
          },
          'deploymentRevision.mounts.subpath': v15 /*: any*/,
          'deploymentRevision.mounts.vfolderId': v16 /*: any*/,
          'deploymentRevision.resourceOpts': v11 /*: any*/,
          'deploymentRevision.resourceSlots': {
            enumValues: null,
            nullable: false,
            plural: true,
            type: 'ResourceSlotQuantity',
          },
          'deploymentRevision.resourceSlots.quantity': {
            enumValues: null,
            nullable: false,
            plural: false,
            type: 'Decimal',
          },
          'deploymentRevision.resourceSlots.slotName': v14 /*: any*/,
          'deploymentRevision.revisionNumber': v10 /*: any*/,
          modelDeployment: {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'ModelDeployment',
          },
          'modelDeployment.currentRevision': {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'ModelRevision',
          },
          'modelDeployment.currentRevision.id': v13 /*: any*/,
          'modelDeployment.currentRevision.modelDefinitionOverride': {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'JSON',
          },
          'modelDeployment.currentRevision.modelMountConfig': {
            enumValues: null,
            nullable: false,
            plural: false,
            type: 'ModelMountConfig',
          },
          'modelDeployment.currentRevision.modelMountConfig.definitionPath':
            v15 /*: any*/,
          'modelDeployment.currentRevision.modelMountConfig.mountDestination':
            v14 /*: any*/,
          'modelDeployment.currentRevision.modelMountConfig.subpath':
            v15 /*: any*/,
          'modelDeployment.currentRevision.modelMountConfig.vfolder': {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'VFolder',
          },
          'modelDeployment.currentRevision.modelMountConfig.vfolder.entityId':
            v12 /*: any*/,
          'modelDeployment.currentRevision.modelMountConfig.vfolder.id':
            v13 /*: any*/,
          'modelDeployment.currentRevision.modelMountConfig.vfolder.name':
            v14 /*: any*/,
          'modelDeployment.currentRevision.modelMountConfig.vfolderId':
            v16 /*: any*/,
          'modelDeployment.currentRevision.presetValues': {
            enumValues: null,
            nullable: false,
            plural: true,
            type: 'DeploymentRevisionPresetValue',
          },
          'modelDeployment.currentRevision.presetValues.key': v14 /*: any*/,
          'modelDeployment.currentRevision.presetValues.runtimeVariantPresetId':
            v16 /*: any*/,
          'modelDeployment.currentRevision.presetValues.value': v14 /*: any*/,
          'modelDeployment.currentRevision.runtimeVariant': {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'RuntimeVariant',
          },
          'modelDeployment.currentRevision.runtimeVariant.id': v13 /*: any*/,
          'modelDeployment.currentRevision.runtimeVariant.name': v14 /*: any*/,
          'modelDeployment.currentRevision.runtimeVariant.presets': {
            enumValues: null,
            nullable: false,
            plural: false,
            type: 'RuntimeVariantPresetPage',
          },
          'modelDeployment.currentRevision.runtimeVariant.presets.items': {
            enumValues: null,
            nullable: false,
            plural: true,
            type: 'RuntimeVariantPreset',
          },
          'modelDeployment.currentRevision.runtimeVariant.presets.items.displayName':
            v15 /*: any*/,
          'modelDeployment.currentRevision.runtimeVariant.presets.items.entityId':
            v12 /*: any*/,
          'modelDeployment.currentRevision.runtimeVariant.presets.items.id':
            v13 /*: any*/,
          'modelDeployment.currentRevision.runtimeVariant.presets.items.key':
            v14 /*: any*/,
          'modelDeployment.currentRevision.runtimeVariant.presets.items.name':
            v14 /*: any*/,
          'modelDeployment.id': v13 /*: any*/,
        },
      },
      name: 'DeploymentRevisionDetailTestQuery',
      operationKind: 'query',
      text: 'query DeploymentRevisionDetailTestQuery {\n  deploymentRevision(id: "00000000-0000-0000-0000-000000000001") {\n    ...DeploymentRevisionDetail_revision\n    id\n  }\n  modelDeployment(id: "00000000-0000-0000-0000-000000000002") {\n    currentRevision {\n      ...DeploymentRevisionDetail_modelRevision\n      id\n    }\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment DeploymentRevisionDetail_modelRevision on ModelRevision {\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      entityId\n      name\n      id\n    }\n  }\n  modelDefinitionOverride\n}\n\nfragment DeploymentRevisionDetail_revision on DeploymentRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  image {\n    id\n    entityId\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n}\n',
    },
  };
})();

(node as any).hash = '69e58e8e616ab7598f1f4eaef09da7a1';

export default node;
