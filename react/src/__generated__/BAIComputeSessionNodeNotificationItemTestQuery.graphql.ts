/**
 * @generated SignedSource<<c84659446021066d281632356e67f509>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIComputeSessionNodeNotificationItemTestQuery$variables = {
  id: string;
};
export type BAIComputeSessionNodeNotificationItemTestQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIComputeSessionNodeNotificationItemFragment">;
  } | null | undefined;
};
export type BAIComputeSessionNodeNotificationItemTestQuery = {
  response: BAIComputeSessionNodeNotificationItemTestQuery$data;
  variables: BAIComputeSessionNodeNotificationItemTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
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
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v7 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
},
v8 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v9 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIComputeSessionNodeNotificationItemTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIComputeSessionNodeNotificationItemFragment"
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIComputeSessionNodeNotificationItemTestQuery",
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
            "kind": "ScalarField",
            "name": "desiredState",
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
              (v4/*: any*/),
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
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "user",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": [
              {
                "kind": "Literal",
                "name": "limit",
                "value": 100
              }
            ],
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
                      (v3/*: any*/),
                      (v4/*: any*/),
                      (v2/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v2/*: any*/),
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
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "clusterHostname",
                    "storageKey": null
                  },
                  (v5/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "kernels(limit:100)"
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
            "name": "clusterSize",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "5adc7bff6aec952dfa5a4a52627ebccd",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "session": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Session"
        },
        "session.apps": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "SessionApp"
        },
        "session.apps.name": (v6/*: any*/),
        "session.apps.protocol": {
          "enumValues": [
            "HTTP",
            "TCP"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionAppProtocol"
        },
        "session.clusterSize": (v7/*: any*/),
        "session.desiredState": {
          "enumValues": [
            "RUNNING",
            "STOPPED",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionDesiredState"
        },
        "session.entityId": (v8/*: any*/),
        "session.id": (v9/*: any*/),
        "session.kernels": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "KernelPage"
        },
        "session.kernels.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Kernel"
        },
        "session.kernels.items.agent": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Agent"
        },
        "session.kernels.items.agent.entityId": (v8/*: any*/),
        "session.kernels.items.agent.id": (v9/*: any*/),
        "session.kernels.items.agent.name": (v6/*: any*/),
        "session.kernels.items.clusterHostname": (v6/*: any*/),
        "session.kernels.items.clusterIdx": (v7/*: any*/),
        "session.kernels.items.clusterRole": (v6/*: any*/),
        "session.kernels.items.containerId": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "session.kernels.items.fieldId": (v8/*: any*/),
        "session.kernels.items.id": (v9/*: any*/),
        "session.kernels.items.state": {
          "enumValues": [
            "PENDING",
            "PREPARING",
            "PREPARED",
            "CREATING",
            "RUNNING",
            "TERMINATING",
            "TERMINATED",
            "CANCELLED"
          ],
          "nullable": false,
          "plural": false,
          "type": "KernelState"
        },
        "session.name": (v6/*: any*/),
        "session.result": {
          "enumValues": [
            "UNDEFINED",
            "SUCCESS",
            "FAILURE"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionResult"
        },
        "session.sessionType": {
          "enumValues": [
            "INTERACTIVE",
            "BATCH",
            "INFERENCE",
            "SYSTEM"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionType"
        },
        "session.state": {
          "enumValues": [
            "PENDING",
            "RESERVED",
            "PREPARING",
            "CREATING",
            "RUNNING",
            "STOPPING",
            "STOPPED",
            "TERMINATING",
            "TERMINATED",
            "CANCELLED"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionState"
        },
        "session.terminatedAt": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "DateTime"
        },
        "session.user": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "User"
        },
        "session.user.entityId": (v8/*: any*/),
        "session.user.id": (v9/*: any*/)
      }
    },
    "name": "BAIComputeSessionNodeNotificationItemTestQuery",
    "operationKind": "query",
    "text": "query BAIComputeSessionNodeNotificationItemTestQuery(\n  $id: UUID!\n) {\n  session(id: $id) {\n    ...BAIComputeSessionNodeNotificationItemFragment\n    id\n  }\n}\n\nfragment BAIComputeSessionNodeNotificationItemFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  result\n  ...SessionActionButtonsFragment\n  ...SessionStatusBadgeFragment\n}\n\nfragment ContainerLogModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  terminatedAt\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      clusterIdx\n      clusterRole\n      clusterHostname\n      id\n    }\n  }\n}\n\nfragment SessionActionButtonsFragment on Session {\n  id\n  entityId\n  name\n  sessionType\n  state\n  desiredState\n  apps {\n    name\n    protocol\n  }\n  ...useBackendAIAppLauncherFragment\n  user {\n    entityId\n    id\n  }\n  ...TerminateSessionModalFragment\n  ...ContainerLogModalFragment\n}\n\nfragment SessionStatusBadgeFragment on Session {\n  id\n  entityId\n  state\n  desiredState\n  clusterSize\n  kernels(limit: 100) {\n    items {\n      fieldId\n      state\n      id\n    }\n  }\n}\n\nfragment TerminateSessionModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment useBackendAIAppLauncherFragment on Session {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "cbebb59fd139ad40a6b1fee68ca52512";

export default node;
