/**
 * @generated SignedSource<<93e75516e5f06c2fd7702af378eca6c3>>
 * @lightSyntaxTransform
 * @nogrep
 */
/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from 'relay-runtime';

export type ClusterMode = 'MULTI_NODE' | 'SINGLE_NODE' | '%future added value';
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
export type DeploymentRevisionHistoryTabComparePairQuery$variables = {
  deploymentId: string;
  filter?: DeploymentRevisionFilter | null | undefined;
};
export type DeploymentRevisionHistoryTabComparePairQuery$data = {
  readonly deployment:
    | {
        readonly revisions: {
          readonly items: ReadonlyArray<{
            readonly fieldId: string;
            readonly id: string;
            readonly revisionNumber: number;
            readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionCompareDrawer_revision'>;
          }>;
        };
      }
    | null
    | undefined;
};
export type DeploymentRevisionHistoryTabComparePairQuery = {
  response: DeploymentRevisionHistoryTabComparePairQuery$data;
  variables: DeploymentRevisionHistoryTabComparePairQuery$variables;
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
        name: 'filter',
      },
    ],
    v1 = [
      {
        kind: 'Variable',
        name: 'id',
        variableName: 'deploymentId',
      },
    ],
    v2 = [
      {
        kind: 'Variable',
        name: 'filter',
        variableName: 'filter',
      },
      {
        kind: 'Literal',
        name: 'limit',
        value: 2,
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
      name: 'fieldId',
      storageKey: null,
    },
    v5 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'revisionNumber',
      storageKey: null,
    },
    v6 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'name',
      storageKey: null,
    };
  return {
    fragment: {
      argumentDefinitions: v0 /*: any*/,
      kind: 'Fragment',
      metadata: null,
      name: 'DeploymentRevisionHistoryTabComparePairQuery',
      selections: [
        {
          alias: null,
          args: v1 /*: any*/,
          concreteType: 'Deployment',
          kind: 'LinkedField',
          name: 'deployment',
          plural: false,
          selections: [
            {
              alias: null,
              args: v2 /*: any*/,
              concreteType: 'DeploymentRevisionPage',
              kind: 'LinkedField',
              name: 'revisions',
              plural: false,
              selections: [
                {
                  alias: null,
                  args: null,
                  concreteType: 'DeploymentRevision',
                  kind: 'LinkedField',
                  name: 'items',
                  plural: true,
                  selections: [
                    v3 /*: any*/,
                    v4 /*: any*/,
                    v5 /*: any*/,
                    {
                      args: null,
                      kind: 'FragmentSpread',
                      name: 'DeploymentRevisionCompareDrawer_revision',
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
      ],
      type: 'Query',
      abstractKey: null,
    },
    kind: 'Request',
    operation: {
      argumentDefinitions: v0 /*: any*/,
      kind: 'Operation',
      name: 'DeploymentRevisionHistoryTabComparePairQuery',
      selections: [
        {
          alias: null,
          args: v1 /*: any*/,
          concreteType: 'Deployment',
          kind: 'LinkedField',
          name: 'deployment',
          plural: false,
          selections: [
            {
              alias: null,
              args: v2 /*: any*/,
              concreteType: 'DeploymentRevisionPage',
              kind: 'LinkedField',
              name: 'revisions',
              plural: false,
              selections: [
                {
                  alias: null,
                  args: null,
                  concreteType: 'DeploymentRevision',
                  kind: 'LinkedField',
                  name: 'items',
                  plural: true,
                  selections: [
                    v3 /*: any*/,
                    v4 /*: any*/,
                    v5 /*: any*/,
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
                      selections: [v6 /*: any*/, v3 /*: any*/],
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
                        v6 /*: any*/,
                        {
                          alias: null,
                          args: null,
                          kind: 'ScalarField',
                          name: 'architecture',
                          storageKey: null,
                        },
                        v3 /*: any*/,
                      ],
                      storageKey: null,
                    },
                  ],
                  storageKey: null,
                },
              ],
              storageKey: null,
            },
            v3 /*: any*/,
          ],
          storageKey: null,
        },
      ],
    },
    params: {
      cacheID: '9189b07eec817bd75a1b141dcb86761e',
      id: null,
      metadata: {},
      name: 'DeploymentRevisionHistoryTabComparePairQuery',
      operationKind: 'query',
      text: 'query DeploymentRevisionHistoryTabComparePairQuery(\n  $deploymentId: UUID!\n  $filter: DeploymentRevisionFilter\n) {\n  deployment(id: $deploymentId) {\n    revisions(filter: $filter, limit: 2) {\n      items {\n        id\n        fieldId\n        revisionNumber\n        ...DeploymentRevisionCompareDrawer_revision\n      }\n    }\n    id\n  }\n}\n\nfragment DeploymentRevisionCompareDrawer_revision on DeploymentRevision {\n  fieldId\n  revisionNumber\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  resourceGroup {\n    name\n    id\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n  }\n  image {\n    name\n    architecture\n    id\n  }\n}\n',
    },
  };
})();

(node as any).hash = '40d846bb6efefc97ee6ab32e226c9678';

export default node;
