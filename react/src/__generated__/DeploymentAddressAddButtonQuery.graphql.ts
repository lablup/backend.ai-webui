/**
 * @generated SignedSource<<05ded14d91b41df8e5332de0e43b897f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentPortProtocol = "HTTP" | "PREOPEN" | "RDP" | "TCP" | "VNC" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type DeploymentAddressAddButtonQuery$variables = {
  deploymentId: string;
};
export type DeploymentAddressAddButtonQuery$data = {
  readonly deployment: {
    readonly currentRevision: {
      readonly id: string;
      readonly ports: ReadonlyArray<{
        readonly port: number;
        readonly protocol: DeploymentPortProtocol;
      }>;
    } | null | undefined;
    readonly desiredState: DeploymentDesiredState;
    readonly projectId: string;
    readonly state: DeploymentState;
    readonly targetRevision: {
      readonly id: string;
      readonly ports: ReadonlyArray<{
        readonly port: number;
        readonly protocol: DeploymentPortProtocol;
      }>;
    } | null | undefined;
  } | null | undefined;
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type DeploymentAddressAddButtonQuery = {
  response: DeploymentAddressAddButtonQuery$data;
  variables: DeploymentAddressAddButtonQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "deploymentId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "deploymentId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = [
  (v5/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "DeploymentRevisionPort",
    "kind": "LinkedField",
    "name": "ports",
    "plural": true,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "port",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "protocol",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v7 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevision",
  "kind": "LinkedField",
  "name": "currentRevision",
  "plural": false,
  "selections": (v6/*: any*/),
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevision",
  "kind": "LinkedField",
  "name": "targetRevision",
  "plural": false,
  "selections": (v6/*: any*/),
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": [
    {
      "fields": [
        {
          "items": [
            {
              "fields": [
                {
                  "kind": "Literal",
                  "name": "entityType",
                  "value": "deployment"
                },
                {
                  "kind": "Variable",
                  "name": "scopeId",
                  "variableName": "deploymentId"
                },
                {
                  "kind": "Literal",
                  "name": "scopeType",
                  "value": "deployment"
                }
              ],
              "kind": "ObjectValue",
              "name": "items.0"
            }
          ],
          "kind": "ListValue",
          "name": "items"
        }
      ],
      "kind": "ObjectValue",
      "name": "input"
    }
  ],
  "concreteType": "MyHeldPermissionsPayload",
  "kind": "LinkedField",
  "name": "myHeldPermissions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "HeldPermission",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "permissions",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddressAddButtonQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/)
        ],
        "storageKey": null
      },
      (v9/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAddressAddButtonQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v5/*: any*/)
        ],
        "storageKey": null
      },
      (v9/*: any*/)
    ]
  },
  "params": {
    "cacheID": "82449e9a914a6399ec966e3612a45021",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressAddButtonQuery",
    "operationKind": "query",
    "text": "query DeploymentAddressAddButtonQuery(\n  $deploymentId: UUID!\n) {\n  deployment(id: $deploymentId) {\n    projectId\n    state\n    desiredState\n    currentRevision {\n      id\n      ports {\n        port\n        protocol\n      }\n    }\n    targetRevision {\n      id\n      ports {\n        port\n        protocol\n      }\n    }\n    id\n  }\n  myHeldPermissions(input: {items: [{scopeType: \"deployment\", scopeId: $deploymentId, entityType: \"deployment\"}]}) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "453c355e03c6b1c5c84db770cfcf3534";

export default node;
