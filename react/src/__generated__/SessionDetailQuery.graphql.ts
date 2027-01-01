/**
 * @generated SignedSource<<ea0f780ac0c624b06117c25a2a55a99a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionDetailQuery$variables = {
  id: string;
  isValidId: boolean;
};
export type SessionDetailQuery$data = {
  readonly session?: Result<{
    readonly entityId: string;
    readonly kernels: {
      readonly items: ReadonlyArray<{
        readonly " $fragmentSpreads": FragmentRefs<"ConnectedKernelListFragment">;
      }>;
    };
    readonly name: string;
    readonly project: {
      readonly domainId: string;
      readonly entityId: string;
    } | null | undefined;
    readonly startedAt: string | null | undefined;
    readonly state: SessionState;
    readonly user: {
      readonly email: string;
      readonly entityId: string;
    } | null | undefined;
    readonly " $fragmentSpreads": FragmentRefs<"ContainerLogModalFragment" | "EditableSessionNameFragment" | "SessionActionButtonsFragment" | "SessionOverviewFragment" | "SessionReservationFragment" | "SessionStatusBadgeFragment" | "SessionUsageTrendFragment">;
  } | null | undefined, unknown>;
};
export type SessionDetailQuery = {
  response: SessionDetailQuery$data;
  variables: SessionDetailQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "isValidId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startedAt",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "domainId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
  "storageKey": null
},
v8 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tag",
  "storageKey": null
},
v11 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "slotName",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "quantity",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionDetailQuery",
    "selections": [
      {
        "condition": "isValidId",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v1/*: any*/),
              "concreteType": "Session",
              "kind": "LinkedField",
              "name": "session",
              "plural": false,
              "selections": [
                (v2/*: any*/),
                (v3/*: any*/),
                (v4/*: any*/),
                (v5/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "Project",
                  "kind": "LinkedField",
                  "name": "project",
                  "plural": false,
                  "selections": [
                    (v2/*: any*/),
                    (v6/*: any*/)
                  ],
                  "storageKey": null
                },
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "User",
                  "kind": "LinkedField",
                  "name": "user",
                  "plural": false,
                  "selections": [
                    (v2/*: any*/),
                    (v7/*: any*/)
                  ],
                  "storageKey": null
                },
                {
                  "alias": null,
                  "args": (v8/*: any*/),
                  "concreteType": "KernelPage",
                  "kind": "LinkedField",
                  "name": "kernels",
                  "plural": false,
                  "selections": [
                    {
                      "alias": null,
                      "args": null,
                      "concreteType": "Kernel",
                      "kind": "LinkedField",
                      "name": "items",
                      "plural": true,
                      "selections": [
                        {
                          "args": null,
                          "kind": "FragmentSpread",
                          "name": "ConnectedKernelListFragment"
                        }
                      ],
                      "storageKey": null
                    }
                  ],
                  "storageKey": "kernels(limit:100)"
                },
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "EditableSessionNameFragment"
                },
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "SessionStatusBadgeFragment"
                },
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "SessionReservationFragment"
                },
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "SessionActionButtonsFragment"
                },
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "ContainerLogModalFragment"
                },
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "SessionOverviewFragment"
                },
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "SessionUsageTrendFragment"
                }
              ],
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SessionDetailQuery",
    "selections": [
      {
        "condition": "isValidId",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "session",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Project",
                "kind": "LinkedField",
                "name": "project",
                "plural": false,
                "selections": [
                  (v2/*: any*/),
                  (v6/*: any*/),
                  (v9/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "user",
                "plural": false,
                "selections": [
                  (v2/*: any*/),
                  (v7/*: any*/),
                  (v9/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v8/*: any*/),
                "concreteType": "KernelPage",
                "kind": "LinkedField",
                "name": "kernels",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Kernel",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v9/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "fieldId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterHostname",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterIdx",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "clusterRole",
                        "storageKey": null
                      },
                      (v4/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "containerId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "Agent",
                        "kind": "LinkedField",
                        "name": "agent",
                        "plural": false,
                        "selections": [
                          (v2/*: any*/),
                          (v3/*: any*/),
                          (v9/*: any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "kernels(limit:100)"
              },
              (v9/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "desiredState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "clusterSize",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "createdAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "terminatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "sessionType",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "SessionApp",
                "kind": "LinkedField",
                "name": "apps",
                "plural": true,
                "selections": [
                  (v3/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "protocol",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "priority",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "resourceGroup",
                "plural": false,
                "selections": [
                  (v3/*: any*/),
                  (v9/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "KernelGroup",
                "kind": "LinkedField",
                "name": "mainKernelGroup",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "imageName",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "startupCommand",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Image",
                    "kind": "LinkedField",
                    "name": "image",
                    "plural": false,
                    "selections": [
                      (v3/*: any*/),
                      (v10/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "architecture",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ImageLabel",
                        "kind": "LinkedField",
                        "name": "labels",
                        "plural": true,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "key",
                            "storageKey": null
                          },
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "value",
                            "storageKey": null
                          }
                        ],
                        "storageKey": null
                      },
                      (v9/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v9/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "clusterMode",
                "storageKey": null
              },
              (v10/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "SessionResourceAllocation",
                "kind": "LinkedField",
                "name": "resourceAllocation",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceSlotQuantity",
                    "kind": "LinkedField",
                    "name": "requested",
                    "plural": true,
                    "selections": (v11/*: any*/),
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceSlotQuantity",
                    "kind": "LinkedField",
                    "name": "used",
                    "plural": true,
                    "selections": (v11/*: any*/),
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "1f461202dcd027a498072ca05758dff6",
    "id": null,
    "metadata": {},
    "name": "SessionDetailQuery",
    "operationKind": "query",
    "text": "query SessionDetailQuery(\n  $id: UUID!\n  $isValidId: Boolean!\n) {\n  session(id: $id) @include(if: $isValidId) {\n    entityId\n    name\n    state\n    startedAt\n    project {\n      entityId\n      domainId\n      id\n    }\n    user {\n      entityId\n      email\n      id\n    }\n    kernels(limit: 100) {\n      items {\n        ...ConnectedKernelListFragment\n        id\n      }\n    }\n    ...EditableSessionNameFragment\n    ...SessionStatusBadgeFragment\n    ...SessionReservationFragment\n    ...SessionActionButtonsFragment\n    ...ContainerLogModalFragment\n    ...SessionOverviewFragment\n    ...SessionUsageTrendFragment\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment BAISessionAgentIdsFragment on Session {\n  kernels(limit: 100) {\n    items {\n      fieldId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment BAISessionClusterModeFragment on Session {\n  clusterMode\n  clusterSize\n}\n\nfragment BAISessionTypeTokenFragment on Session {\n  sessionType\n}\n\nfragment ConnectedKernelListFragment on Kernel {\n  id\n  fieldId\n  clusterHostname\n  clusterIdx\n  clusterRole\n  state\n  containerId\n  agent {\n    entityId\n    name\n    id\n  }\n}\n\nfragment ContainerLogModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  terminatedAt\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      clusterIdx\n      clusterRole\n      clusterHostname\n      id\n    }\n  }\n}\n\nfragment EditableSessionNameFragment on Session {\n  id\n  entityId\n  name\n  state\n  user {\n    entityId\n    id\n  }\n}\n\nfragment SessionActionButtonsFragment on Session {\n  id\n  entityId\n  name\n  sessionType\n  state\n  desiredState\n  apps {\n    name\n    protocol\n  }\n  ...useBackendAIAppLauncherFragment\n  user {\n    entityId\n    id\n  }\n  ...TerminateSessionModalFragment\n  ...ContainerLogModalFragment\n}\n\nfragment SessionOverviewFragment on Session {\n  entityId\n  priority\n  resourceGroup {\n    name\n    id\n  }\n  mainKernelGroup {\n    imageName\n    startupCommand\n    image {\n      ...BAIImageNodeSimpleTagV2Fragment\n      id\n    }\n    id\n  }\n  ...BAISessionTypeTokenFragment\n  ...BAISessionClusterModeFragment\n  ...BAISessionAgentIdsFragment\n}\n\nfragment SessionReservationFragment on Session {\n  id\n  createdAt\n  startedAt\n  terminatedAt\n}\n\nfragment SessionStatusBadgeFragment on Session {\n  id\n  entityId\n  state\n  desiredState\n  clusterSize\n  kernels(limit: 100) {\n    items {\n      fieldId\n      state\n      id\n    }\n  }\n}\n\nfragment SessionUsageTrendFragment on Session {\n  entityId\n  state\n  tag\n  startedAt\n  terminatedAt\n  resourceAllocation {\n    requested {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n}\n\nfragment TerminateSessionModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment useBackendAIAppLauncherFragment on Session {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "e205995b910437591676e2a5e72b7f3a";

export default node;
