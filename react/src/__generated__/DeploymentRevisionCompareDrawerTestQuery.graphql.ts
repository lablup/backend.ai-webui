/**
 * @generated SignedSource<<4be47ac572e679ce09af37d7e4d81c8e>>
 * @lightSyntaxTransform
 * @nogrep
 */
/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from 'relay-runtime';

export type DeploymentRevisionCompareDrawerTestQuery$variables = Record<
  PropertyKey,
  never
>;
export type DeploymentRevisionCompareDrawerTestQuery$data = {
  readonly left:
    | {
        readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionCompareDrawer_revision'>;
      }
    | null
    | undefined;
  readonly model:
    | {
        readonly revisions: {
          readonly items: ReadonlyArray<{
            readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionCompareDrawer_modelRevision'>;
          }>;
        };
      }
    | null
    | undefined;
  readonly right:
    | {
        readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionCompareDrawer_revision'>;
      }
    | null
    | undefined;
};
export type DeploymentRevisionCompareDrawerTestQuery = {
  response: DeploymentRevisionCompareDrawerTestQuery$data;
  variables: DeploymentRevisionCompareDrawerTestQuery$variables;
};

const node: ConcreteRequest = (function () {
  var v0 = [
      {
        kind: 'Literal',
        name: 'id',
        value: 'left',
      },
    ],
    v1 = [
      {
        args: null,
        kind: 'FragmentSpread',
        name: 'DeploymentRevisionCompareDrawer_revision',
      },
    ],
    v2 = [
      {
        kind: 'Literal',
        name: 'id',
        value: 'right',
      },
    ],
    v3 = [
      {
        kind: 'Literal',
        name: 'id',
        value: 'deployment-id',
      },
    ],
    v4 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'name',
      storageKey: null,
    },
    v5 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'id',
      storageKey: null,
    },
    v6 = [v4 /*: any*/, v5 /*: any*/],
    v7 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'vfolderId',
      storageKey: null,
    },
    v8 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'mountDestination',
      storageKey: null,
    },
    v9 = [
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
        concreteType: 'ResourceGroup',
        kind: 'LinkedField',
        name: 'resourceGroup',
        plural: false,
        selections: v6 /*: any*/,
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
          v7 /*: any*/,
          v8 /*: any*/,
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'mountPermission',
            storageKey: null,
          },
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
          v4 /*: any*/,
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'architecture',
            storageKey: null,
          },
          v5 /*: any*/,
        ],
        storageKey: null,
      },
      v5 /*: any*/,
    ],
    v10 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'key',
      storageKey: null,
    },
    v11 = {
      enumValues: null,
      nullable: true,
      plural: false,
      type: 'DeploymentRevision',
    },
    v12 = {
      enumValues: ['SINGLE_NODE', 'MULTI_NODE'],
      nullable: false,
      plural: false,
      type: 'ClusterMode',
    },
    v13 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'Int',
    },
    v14 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'JSON',
    },
    v15 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'UUID',
    },
    v16 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'ID',
    },
    v17 = {
      enumValues: null,
      nullable: true,
      plural: false,
      type: 'Image',
    },
    v18 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'String',
    },
    v19 = {
      enumValues: null,
      nullable: false,
      plural: true,
      type: 'DeploymentRevisionMount',
    },
    v20 = {
      enumValues: null,
      nullable: true,
      plural: false,
      type: 'String',
    },
    v21 = {
      enumValues: ['NONE', 'READ_ONLY', 'READ_WRITE'],
      nullable: false,
      plural: false,
      type: 'VFolderMountPermission',
    },
    v22 = {
      enumValues: null,
      nullable: true,
      plural: false,
      type: 'UUID',
    },
    v23 = {
      enumValues: null,
      nullable: true,
      plural: false,
      type: 'ResourceGroup',
    },
    v24 = {
      enumValues: null,
      nullable: false,
      plural: true,
      type: 'ResourceSlotQuantity',
    },
    v25 = {
      enumValues: null,
      nullable: false,
      plural: false,
      type: 'Decimal',
    };
  return {
    fragment: {
      argumentDefinitions: [],
      kind: 'Fragment',
      metadata: null,
      name: 'DeploymentRevisionCompareDrawerTestQuery',
      selections: [
        {
          alias: 'left',
          args: v0 /*: any*/,
          concreteType: 'DeploymentRevision',
          kind: 'LinkedField',
          name: 'deploymentRevision',
          plural: false,
          selections: v1 /*: any*/,
          storageKey: 'deploymentRevision(id:"left")',
        },
        {
          alias: 'right',
          args: v2 /*: any*/,
          concreteType: 'DeploymentRevision',
          kind: 'LinkedField',
          name: 'deploymentRevision',
          plural: false,
          selections: v1 /*: any*/,
          storageKey: 'deploymentRevision(id:"right")',
        },
        {
          alias: 'model',
          args: v3 /*: any*/,
          concreteType: 'ModelDeployment',
          kind: 'LinkedField',
          name: 'modelDeployment',
          plural: false,
          selections: [
            {
              alias: null,
              args: null,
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
                    {
                      args: null,
                      kind: 'FragmentSpread',
                      name: 'DeploymentRevisionCompareDrawer_modelRevision',
                    },
                  ],
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
          ],
          storageKey: 'modelDeployment(id:"deployment-id")',
        },
      ],
      type: 'Query',
      abstractKey: null,
    },
    kind: 'Request',
    operation: {
      argumentDefinitions: [],
      kind: 'Operation',
      name: 'DeploymentRevisionCompareDrawerTestQuery',
      selections: [
        {
          alias: 'left',
          args: v0 /*: any*/,
          concreteType: 'DeploymentRevision',
          kind: 'LinkedField',
          name: 'deploymentRevision',
          plural: false,
          selections: v9 /*: any*/,
          storageKey: 'deploymentRevision(id:"left")',
        },
        {
          alias: 'right',
          args: v2 /*: any*/,
          concreteType: 'DeploymentRevision',
          kind: 'LinkedField',
          name: 'deploymentRevision',
          plural: false,
          selections: v9 /*: any*/,
          storageKey: 'deploymentRevision(id:"right")',
        },
        {
          alias: 'model',
          args: v3 /*: any*/,
          concreteType: 'ModelDeployment',
          kind: 'LinkedField',
          name: 'modelDeployment',
          plural: false,
          selections: [
            {
              alias: null,
              args: null,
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
                    {
                      alias: null,
                      args: null,
                      concreteType: 'RuntimeVariant',
                      kind: 'LinkedField',
                      name: 'runtimeVariant',
                      plural: false,
                      selections: [
                        v4 /*: any*/,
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
                                {
                                  alias: null,
                                  args: null,
                                  kind: 'ScalarField',
                                  name: 'entityId',
                                  storageKey: null,
                                },
                                v4 /*: any*/,
                                {
                                  alias: null,
                                  args: null,
                                  kind: 'ScalarField',
                                  name: 'displayName',
                                  storageKey: null,
                                },
                                v10 /*: any*/,
                                v5 /*: any*/,
                              ],
                              storageKey: null,
                            },
                          ],
                          storageKey: 'presets(limit:100)',
                        },
                        v5 /*: any*/,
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
                        v10 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'value',
                          storageKey: null,
                        },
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
                        v7 /*: any*/,
                        v8 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'definitionPath',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'subpath',
                          storageKey: null,
                        },
                        {
                          alias: null,
                          args: null,
                          concreteType: 'VFolder',
                          kind: 'LinkedField',
                          name: 'vfolder',
                          plural: false,
                          selections: v6 /*: any*/,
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
                    v5 /*: any*/,
                  ],
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
            v5 /*: any*/,
          ],
          storageKey: 'modelDeployment(id:"deployment-id")',
        },
      ],
    },
    params: {
      cacheID: '19a27615af68ea0bb5812ebb6841a034',
      id: null,
      metadata: {
        relayTestingSelectionTypeInfo: {
          left: v11 /*: any*/,
          'left.clusterMode': v12 /*: any*/,
          'left.clusterSize': v13 /*: any*/,
          'left.environ': v14 /*: any*/,
          'left.fieldId': v15 /*: any*/,
          'left.id': v16 /*: any*/,
          'left.image': v17 /*: any*/,
          'left.image.architecture': v18 /*: any*/,
          'left.image.id': v16 /*: any*/,
          'left.image.name': v18 /*: any*/,
          'left.mounts': v19 /*: any*/,
          'left.mounts.mountDestination': v20 /*: any*/,
          'left.mounts.mountPermission': v21 /*: any*/,
          'left.mounts.vfolderId': v22 /*: any*/,
          'left.resourceGroup': v23 /*: any*/,
          'left.resourceGroup.id': v16 /*: any*/,
          'left.resourceGroup.name': v18 /*: any*/,
          'left.resourceOpts': v14 /*: any*/,
          'left.resourceSlots': v24 /*: any*/,
          'left.resourceSlots.quantity': v25 /*: any*/,
          'left.resourceSlots.slotName': v18 /*: any*/,
          'left.revisionNumber': v13 /*: any*/,
          model: {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'ModelDeployment',
          },
          'model.id': v16 /*: any*/,
          'model.revisions': {
            enumValues: null,
            nullable: false,
            plural: false,
            type: 'ModelRevisionPage',
          },
          'model.revisions.items': {
            enumValues: null,
            nullable: false,
            plural: true,
            type: 'ModelRevision',
          },
          'model.revisions.items.id': v16 /*: any*/,
          'model.revisions.items.modelDefinitionOverride': {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'JSON',
          },
          'model.revisions.items.modelMountConfig': {
            enumValues: null,
            nullable: false,
            plural: false,
            type: 'ModelMountConfig',
          },
          'model.revisions.items.modelMountConfig.definitionPath':
            v20 /*: any*/,
          'model.revisions.items.modelMountConfig.mountDestination':
            v18 /*: any*/,
          'model.revisions.items.modelMountConfig.subpath': v20 /*: any*/,
          'model.revisions.items.modelMountConfig.vfolder': {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'VFolder',
          },
          'model.revisions.items.modelMountConfig.vfolder.id': v16 /*: any*/,
          'model.revisions.items.modelMountConfig.vfolder.name': v18 /*: any*/,
          'model.revisions.items.modelMountConfig.vfolderId': v22 /*: any*/,
          'model.revisions.items.presetValues': {
            enumValues: null,
            nullable: false,
            plural: true,
            type: 'DeploymentRevisionPresetValue',
          },
          'model.revisions.items.presetValues.key': v18 /*: any*/,
          'model.revisions.items.presetValues.runtimeVariantPresetId':
            v22 /*: any*/,
          'model.revisions.items.presetValues.value': v18 /*: any*/,
          'model.revisions.items.runtimeVariant': {
            enumValues: null,
            nullable: true,
            plural: false,
            type: 'RuntimeVariant',
          },
          'model.revisions.items.runtimeVariant.id': v16 /*: any*/,
          'model.revisions.items.runtimeVariant.name': v18 /*: any*/,
          'model.revisions.items.runtimeVariant.presets': {
            enumValues: null,
            nullable: false,
            plural: false,
            type: 'RuntimeVariantPresetPage',
          },
          'model.revisions.items.runtimeVariant.presets.items': {
            enumValues: null,
            nullable: false,
            plural: true,
            type: 'RuntimeVariantPreset',
          },
          'model.revisions.items.runtimeVariant.presets.items.displayName':
            v20 /*: any*/,
          'model.revisions.items.runtimeVariant.presets.items.entityId':
            v15 /*: any*/,
          'model.revisions.items.runtimeVariant.presets.items.id':
            v16 /*: any*/,
          'model.revisions.items.runtimeVariant.presets.items.key':
            v18 /*: any*/,
          'model.revisions.items.runtimeVariant.presets.items.name':
            v18 /*: any*/,
          right: v11 /*: any*/,
          'right.clusterMode': v12 /*: any*/,
          'right.clusterSize': v13 /*: any*/,
          'right.environ': v14 /*: any*/,
          'right.fieldId': v15 /*: any*/,
          'right.id': v16 /*: any*/,
          'right.image': v17 /*: any*/,
          'right.image.architecture': v18 /*: any*/,
          'right.image.id': v16 /*: any*/,
          'right.image.name': v18 /*: any*/,
          'right.mounts': v19 /*: any*/,
          'right.mounts.mountDestination': v20 /*: any*/,
          'right.mounts.mountPermission': v21 /*: any*/,
          'right.mounts.vfolderId': v22 /*: any*/,
          'right.resourceGroup': v23 /*: any*/,
          'right.resourceGroup.id': v16 /*: any*/,
          'right.resourceGroup.name': v18 /*: any*/,
          'right.resourceOpts': v14 /*: any*/,
          'right.resourceSlots': v24 /*: any*/,
          'right.resourceSlots.quantity': v25 /*: any*/,
          'right.resourceSlots.slotName': v18 /*: any*/,
          'right.revisionNumber': v13 /*: any*/,
        },
      },
      name: 'DeploymentRevisionCompareDrawerTestQuery',
      operationKind: 'query',
      text: 'query DeploymentRevisionCompareDrawerTestQuery {\n  left: deploymentRevision(id: "left") {\n    ...DeploymentRevisionCompareDrawer_revision\n    id\n  }\n  right: deploymentRevision(id: "right") {\n    ...DeploymentRevisionCompareDrawer_revision\n    id\n  }\n  model: modelDeployment(id: "deployment-id") {\n    revisions {\n      items {\n        ...DeploymentRevisionCompareDrawer_modelRevision\n        id\n      }\n    }\n    id\n  }\n}\n\nfragment DeploymentRevisionCompareDrawer_modelRevision on ModelRevision {\n  runtimeVariant {\n    name\n    presets(limit: 100) {\n      items {\n        entityId\n        name\n        displayName\n        key\n        id\n      }\n    }\n    id\n  }\n  presetValues {\n    runtimeVariantPresetId\n    key\n    value\n  }\n  modelMountConfig {\n    vfolderId\n    mountDestination\n    definitionPath\n    subpath\n    vfolder {\n      name\n      id\n    }\n  }\n  modelDefinitionOverride\n}\n\nfragment DeploymentRevisionCompareDrawer_revision on DeploymentRevision {\n  fieldId\n  revisionNumber\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  resourceGroup {\n    name\n    id\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n  }\n  image {\n    name\n    architecture\n    id\n  }\n}\n',
    },
  };
})();

(node as any).hash = 'e5a70c9991a26d969567a600a538e71f';

export default node;
