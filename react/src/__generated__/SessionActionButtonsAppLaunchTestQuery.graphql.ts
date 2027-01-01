/**
 * @generated SignedSource<<faad903fc82c6876e99bada5d2b87692>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SessionActionButtonsAppLaunchTestQuery$variables = Record<PropertyKey, never>;
export type SessionActionButtonsAppLaunchTestQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"SessionActionButtonsFragment">;
  } | null | undefined;
};
export type SessionActionButtonsAppLaunchTestQuery = {
  response: SessionActionButtonsAppLaunchTestQuery$data;
  variables: SessionActionButtonsAppLaunchTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "session"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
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
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "SessionActionButtonsAppLaunchTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SessionActionButtonsFragment"
          }
        ],
        "storageKey": "session(id:\"session\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "SessionActionButtonsAppLaunchTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          (v2/*: any*/),
          (v3/*: any*/),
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
            "kind": "ScalarField",
            "name": "state",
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
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "user",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v1/*: any*/)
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
                      (v2/*: any*/),
                      (v3/*: any*/),
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v1/*: any*/),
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
                  }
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
          }
        ],
        "storageKey": "session(id:\"session\")"
      }
    ]
  },
  "params": {
    "cacheID": "464f2f6920d8e14c8dff65bdb3ad0579",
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
        "session.apps.name": (v4/*: any*/),
        "session.apps.protocol": {
          "enumValues": [
            "HTTP",
            "TCP"
          ],
          "nullable": false,
          "plural": false,
          "type": "SessionAppProtocol"
        },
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
        "session.entityId": (v5/*: any*/),
        "session.id": (v6/*: any*/),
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
        "session.kernels.items.agent.entityId": (v5/*: any*/),
        "session.kernels.items.agent.id": (v6/*: any*/),
        "session.kernels.items.agent.name": (v4/*: any*/),
        "session.kernels.items.clusterHostname": (v4/*: any*/),
        "session.kernels.items.clusterIdx": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Int"
        },
        "session.kernels.items.clusterRole": (v4/*: any*/),
        "session.kernels.items.containerId": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "session.kernels.items.fieldId": (v5/*: any*/),
        "session.kernels.items.id": (v6/*: any*/),
        "session.name": (v4/*: any*/),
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
        "session.user.entityId": (v5/*: any*/),
        "session.user.id": (v6/*: any*/)
      }
    },
    "name": "SessionActionButtonsAppLaunchTestQuery",
    "operationKind": "query",
    "text": "query SessionActionButtonsAppLaunchTestQuery {\n  session(id: \"session\") {\n    ...SessionActionButtonsFragment\n    id\n  }\n}\n\nfragment ContainerLogModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  terminatedAt\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      clusterIdx\n      clusterRole\n      clusterHostname\n      id\n    }\n  }\n}\n\nfragment SessionActionButtonsFragment on Session {\n  id\n  entityId\n  name\n  sessionType\n  state\n  desiredState\n  apps {\n    name\n    protocol\n  }\n  ...useBackendAIAppLauncherFragment\n  user {\n    entityId\n    id\n  }\n  ...TerminateSessionModalFragment\n  ...ContainerLogModalFragment\n}\n\nfragment TerminateSessionModalFragment on Session {\n  id\n  entityId\n  name\n  state\n  desiredState\n  kernels(limit: 100) {\n    items {\n      fieldId\n      containerId\n      agent {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment useBackendAIAppLauncherFragment on Session {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "1dab9a82981be8d4f054cf2954d9ee48";

export default node;
