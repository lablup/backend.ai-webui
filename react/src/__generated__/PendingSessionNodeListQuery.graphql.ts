/**
 * @generated SignedSource<<dc717d6520b6f5587447cd5461cae242>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type PendingSessionNodeListQuery$variables = {
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  resourceGroupId: string;
};
export type PendingSessionNodeListQuery$data = {
  readonly adminSessions: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"EditSessionPriorityModalFragment" | "SessionDetailDrawerFragment" | "SessionNodesFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type PendingSessionNodeListQuery = {
  response: PendingSessionNodeListQuery$data;
  variables: PendingSessionNodeListQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "resourceGroupId"
},
v3 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "equals",
            "variableName": "resourceGroupId"
          }
        ],
        "kind": "ObjectValue",
        "name": "resourceGroupId"
      },
      {
        "kind": "Literal",
        "name": "state",
        "value": {
          "equals": "PENDING"
        }
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "tier": "DESC"
      },
      {
        "createdAt": "ASC"
      }
    ]
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tag",
  "storageKey": null
},
v10 = [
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
],
v11 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v13 = [
  (v6/*: any*/),
  (v7/*: any*/),
  (v5/*: any*/)
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "PendingSessionNodeListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "adminSessions",
        "plural": false,
        "selections": [
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v5/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "SessionDetailDrawerFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "SessionNodesFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "EditSessionPriorityModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "PendingSessionNodeListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "adminSessions",
        "plural": false,
        "selections": [
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "sessionType",
                "storageKey": null
              },
              (v8/*: any*/),
              (v9/*: any*/),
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
                "concreteType": "Project",
                "kind": "LinkedField",
                "name": "project",
                "plural": false,
                "selections": [
                  (v6/*: any*/),
                  (v5/*: any*/),
                  (v7/*: any*/)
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
                  (v6/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "email",
                    "storageKey": null
                  },
                  (v5/*: any*/)
                ],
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
                  (v7/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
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
                    "selections": (v10/*: any*/),
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceSlotQuantity",
                    "kind": "LinkedField",
                    "name": "used",
                    "plural": true,
                    "selections": (v10/*: any*/),
                    "storageKey": null
                  }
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
                      (v7/*: any*/),
                      (v9/*: any*/),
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
                      (v5/*: any*/)
                    ],
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": (v11/*: any*/),
                    "concreteType": "KernelGroupVFolderMountPage",
                    "kind": "LinkedField",
                    "name": "vfolderMounts",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "KernelGroupVFolderMount",
                        "kind": "LinkedField",
                        "name": "items",
                        "plural": true,
                        "selections": [
                          (v12/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "mountDestination",
                            "storageKey": null
                          },
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "VFolder",
                            "kind": "LinkedField",
                            "name": "vfolder",
                            "plural": false,
                            "selections": (v13/*: any*/),
                            "storageKey": null
                          },
                          (v5/*: any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": "vfolderMounts(limit:100)"
                  },
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": (v11/*: any*/),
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
                      (v5/*: any*/),
                      (v12/*: any*/),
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
                      (v8/*: any*/),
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
                        "selections": (v13/*: any*/),
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "kernels(limit:100)"
              },
              {
                "alias": null,
                "args": [
                  {
                    "kind": "Literal",
                    "name": "limit",
                    "value": 20
                  }
                ],
                "concreteType": "SessionIdleCheckPage",
                "kind": "LinkedField",
                "name": "idleChecks",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "SessionIdleCheck",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "expireAt",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "lastStatus",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "IdleChecker",
                        "kind": "LinkedField",
                        "name": "idleChecker",
                        "plural": false,
                        "selections": [
                          (v7/*: any*/),
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "type",
                            "storageKey": null
                          },
                          (v5/*: any*/)
                        ],
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "idleChecks(limit:20)"
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Session",
                "kind": "LinkedField",
                "name": "dependencies",
                "plural": true,
                "selections": (v13/*: any*/),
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
                "name": "desiredState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "startedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "clusterMode",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "result",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "tier",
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
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "domain",
                "plural": false,
                "selections": [
                  (v5/*: any*/),
                  (v7/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "ac5ecaaed29399dc908dd9fc9b7fd535",
    "id": null,
    "metadata": {},
    "name": "PendingSessionNodeListQuery",
    "operationKind": "query",
    "text": "query PendingSessionNodeListQuery(\n  $resourceGroupId: UUID!\n  $limit: Int\n  $offset: Int\n) {\n  adminSessions(filter: {state: {equals: PENDING}, resourceGroupId: {equals: $resourceGroupId}}, orderBy: [{tier: DESC}, {createdAt: ASC}], limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      ...SessionDetailDrawerFragment\n      ...SessionNodesFragment\n      ...EditSessionPriorityModalFragment\n    }\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment BAISessionAgentIdsFragment on Session {\n  kernels(limit: 100) {\n    items {\n      fieldId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment BAISessionClusterModeFragment on Session {\n  clusterMode\n  clusterSize\n}\n\nfragment BAISessionTypeTokenFragment on Session {\n  sessionType\n}\n\nfragment ConnectedKernelListFragment on Kernel {\n  id\n  fieldId\n  clusterHostname\n  clusterIdx\n  clusterRole\n  state\n  containerId\n  agent {\n    entityId\n    name\n    id\n  }\n}\n\nfragment ContainerLogModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      clusterIdx\n      clusterRole\n      clusterHostname\n      id\n    }\n  }\n}\n\nfragment EditSessionPriorityModalFragment on Session {\n  id\n  entityId\n  name\n  tier\n  priority\n}\n\nfragment EditableSessionNameFragment on Session {\n  id\n  entityId\n  name\n  state\n  user {\n    entityId\n    id\n  }\n}\n\nfragment SessionActionButtonsFragment on Session {\n  id\n  entityId\n  name\n  sessionType\n  state\n  desiredState\n  user {\n    entityId\n    id\n  }\n  ...TerminateSessionModalFragment\n  ...ContainerLogModalFragment\n}\n\nfragment SessionDetailContentFragment on Session {\n  id\n  entityId\n  name\n  sessionType\n  state\n  tag\n  createdAt\n  terminatedAt\n  project {\n    entityId\n    id\n  }\n  user {\n    entityId\n    email\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  resourceAllocation {\n    requested {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n  mainKernelGroup {\n    imageName\n    startupCommand\n    image {\n      ...BAIImageNodeSimpleTagV2Fragment\n      id\n    }\n    vfolderMounts(limit: 100) {\n      items {\n        fieldId\n        mountDestination\n        vfolder {\n          entityId\n          name\n          id\n        }\n        id\n      }\n    }\n    id\n  }\n  kernels(limit: 100) {\n    items {\n      ...ConnectedKernelListFragment\n      id\n    }\n  }\n  idleChecks(limit: 20) {\n    items {\n      expireAt\n    }\n  }\n  dependencies {\n    entityId\n    name\n    id\n  }\n  ...SessionStatusBadgeFragment\n  ...SessionActionButtonsFragment\n  ...BAISessionTypeTokenFragment\n  ...EditableSessionNameFragment\n  ...SessionReservationFragment\n  ...ContainerLogModalFragment\n  ...SessionIdleChecksNodeFragment\n  ...BAISessionAgentIdsFragment\n  ...BAISessionClusterModeFragment\n}\n\nfragment SessionDetailDrawerFragment on Session {\n  id\n  ...SessionDetailContentFragment\n}\n\nfragment SessionIdleChecksNodeFragment on Session {\n  id\n  idleChecks(limit: 20) {\n    items {\n      lastStatus\n      expireAt\n      idleChecker {\n        name\n        type\n        id\n      }\n    }\n  }\n}\n\nfragment SessionNodesFragment on Session {\n  id\n  entityId\n  name\n  state\n  result\n  tier\n  priority\n  createdAt\n  terminatedAt\n  ...SessionStatusBadgeFragment\n  ...SessionReservationFragment\n  ...SessionSlotCellFragment\n  ...SessionDetailDrawerFragment\n  ...BAISessionAgentIdsFragment\n  ...BAISessionTypeTokenFragment\n  ...BAISessionClusterModeFragment\n  ...TerminateSessionModalFragment\n  ...EditSessionPriorityModalFragment\n  mainKernelGroup {\n    id\n    imageName\n  }\n  domain {\n    id\n    name\n  }\n  project {\n    id\n    name\n  }\n  resourceGroup {\n    id\n    name\n  }\n  user {\n    id\n    email\n  }\n  dependencies {\n    id\n    entityId\n    name\n  }\n}\n\nfragment SessionReservationFragment on Session {\n  id\n  createdAt\n  startedAt\n  terminatedAt\n}\n\nfragment SessionSlotCellFragment on Session {\n  id\n  state\n  tag\n  resourceAllocation {\n    requested {\n      slotName\n      quantity\n    }\n    used {\n      slotName\n      quantity\n    }\n  }\n}\n\nfragment SessionStatusBadgeFragment on Session {\n  id\n  entityId\n  state\n  clusterSize\n  kernels(limit: 100) {\n    items {\n      fieldId\n      state\n      id\n    }\n  }\n}\n\nfragment TerminateSessionModalFragment on Session {\n  id\n  entityId\n  name\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f2ae01fe9d5f0eb65a749dab516497a0";

export default node;
