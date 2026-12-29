/**
 * @generated SignedSource<<56b913510cdce2d2c985d7fe54b43c19>>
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
export type ActivateDeploymentRevisionInput = {
  revisionId: string;
};
export type DeploymentRevisionHistoryTabActivateMutation$variables = {
  deploymentId: string;
  input: ActivateDeploymentRevisionInput;
};
export type DeploymentRevisionHistoryTabActivateMutation$data = {
  readonly activateDeploymentRevision: {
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
  };
};
export type DeploymentRevisionHistoryTabActivateMutation = {
  response: DeploymentRevisionHistoryTabActivateMutation$data;
  variables: DeploymentRevisionHistoryTabActivateMutation$variables;
};

const node: ConcreteRequest = (function () {
  var v0 = [
      {
        defaultValue: null,
        kind: 'LocalArgument',
        name: 'deploymentId',
      },
      {
        defaultValue: null,
        kind: 'LocalArgument',
        name: 'input',
      },
    ],
    v1 = [
      {
        kind: 'Variable',
        name: 'id',
        variableName: 'deploymentId',
      },
      {
        kind: 'Variable',
        name: 'input',
        variableName: 'input',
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
      name: 'currentRevisionId',
      storageKey: null,
    },
    v4 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'targetRevisionId',
      storageKey: null,
    },
    v5 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'desiredState',
      storageKey: null,
    },
    v6 = [
      v2 /*: any*/,
      {
        args: null,
        kind: 'FragmentSpread',
        name: 'DeploymentRevisionDetail_revision',
      },
    ],
    v7 = [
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
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'vfolderId',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'mountDestination',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'mountPermission',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'subpath',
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
          v2 /*: any*/,
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'entityId',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'name',
            storageKey: null,
          },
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
            selections: [
              {
                alias: null,
                args: null,
                kind: 'ScalarField',
                name: 'key',
                storageKey: null,
              },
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
        ],
        storageKey: null,
      },
    ];
  return {
    fragment: {
      argumentDefinitions: v0 /*: any*/,
      kind: 'Fragment',
      metadata: null,
      name: 'DeploymentRevisionHistoryTabActivateMutation',
      selections: [
        {
          alias: null,
          args: v1 /*: any*/,
          concreteType: 'Deployment',
          kind: 'LinkedField',
          name: 'activateDeploymentRevision',
          plural: false,
          selections: [
            v2 /*: any*/,
            v3 /*: any*/,
            v4 /*: any*/,
            v5 /*: any*/,
            {
              alias: null,
              args: null,
              concreteType: 'DeploymentRevision',
              kind: 'LinkedField',
              name: 'currentRevision',
              plural: false,
              selections: v6 /*: any*/,
              storageKey: null,
            },
            {
              alias: null,
              args: null,
              concreteType: 'DeploymentRevision',
              kind: 'LinkedField',
              name: 'targetRevision',
              plural: false,
              selections: v6 /*: any*/,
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
      argumentDefinitions: v0 /*: any*/,
      kind: 'Operation',
      name: 'DeploymentRevisionHistoryTabActivateMutation',
      selections: [
        {
          alias: null,
          args: v1 /*: any*/,
          concreteType: 'Deployment',
          kind: 'LinkedField',
          name: 'activateDeploymentRevision',
          plural: false,
          selections: [
            v2 /*: any*/,
            v3 /*: any*/,
            v4 /*: any*/,
            v5 /*: any*/,
            {
              alias: null,
              args: null,
              concreteType: 'DeploymentRevision',
              kind: 'LinkedField',
              name: 'currentRevision',
              plural: false,
              selections: v7 /*: any*/,
              storageKey: null,
            },
            {
              alias: null,
              args: null,
              concreteType: 'DeploymentRevision',
              kind: 'LinkedField',
              name: 'targetRevision',
              plural: false,
              selections: v7 /*: any*/,
              storageKey: null,
            },
          ],
          storageKey: null,
        },
      ],
    },
    params: {
      cacheID: '7cf54ac1cece12dda90b7e961ac59272',
      id: null,
      metadata: {},
      name: 'DeploymentRevisionHistoryTabActivateMutation',
      operationKind: 'mutation',
      text: 'mutation DeploymentRevisionHistoryTabActivateMutation(\n  $deploymentId: UUID!\n  $input: ActivateDeploymentRevisionInput!\n) {\n  activateDeploymentRevision(id: $deploymentId, input: $input) {\n    id\n    currentRevisionId\n    targetRevisionId\n    desiredState\n    currentRevision {\n      id\n      ...DeploymentRevisionDetail_revision\n    }\n    targetRevision {\n      id\n      ...DeploymentRevisionDetail_revision\n    }\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment DeploymentRevisionDetail_revision on DeploymentRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  image {\n    id\n    entityId\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n}\n',
    },
  };
})();

(node as any).hash = '422e0b235f7448ff1fc6b821b645aae9';

export default node;
