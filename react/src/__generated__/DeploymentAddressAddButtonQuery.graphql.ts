/**
 * @generated SignedSource<<dff6ac18ec7e2c33bd1300c6f224ae63>>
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
    readonly ingressFrontends: {
      readonly items: ReadonlyArray<{
        readonly ingressId: string;
        readonly targetPort: number | null | undefined;
      }>;
    };
    readonly ingresses: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly targetPort: number | null | undefined;
      }>;
    };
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
v9 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetPort",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": (v9/*: any*/),
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressFrontend",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "ingressId",
          "storageKey": null
        },
        (v11/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": "ingressFrontends(limit:100)"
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
          (v8/*: any*/),
          {
            "alias": null,
            "args": (v9/*: any*/),
            "concreteType": "IngressPage",
            "kind": "LinkedField",
            "name": "ingresses",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Ingress",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v10/*: any*/),
                  (v11/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "ingresses(limit:100)"
          },
          (v12/*: any*/)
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
          {
            "alias": null,
            "args": (v9/*: any*/),
            "concreteType": "IngressPage",
            "kind": "LinkedField",
            "name": "ingresses",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Ingress",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v10/*: any*/),
                  (v11/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "ingresses(limit:100)"
          },
          (v12/*: any*/),
          (v5/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "dd0a99d319808cf03c43cbbc7d07a32c",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressAddButtonQuery",
    "operationKind": "query",
    "text": "query DeploymentAddressAddButtonQuery(\n  $deploymentId: UUID!\n) {\n  deployment(id: $deploymentId) {\n    projectId\n    state\n    desiredState\n    currentRevision {\n      id\n      ports {\n        port\n        protocol\n      }\n    }\n    targetRevision {\n      id\n      ports {\n        port\n        protocol\n      }\n    }\n    ingresses(limit: 100) {\n      items {\n        entityId\n        targetPort\n        id\n      }\n    }\n    ingressFrontends(limit: 100) {\n      items {\n        ingressId\n        targetPort\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "ab87cf6535b43b12e9e22db9a02cee26";

export default node;
