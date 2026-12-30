/**
 * @generated SignedSource<<f590340fea3e3c9a78940251937ad872>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type DeploymentAddressAddButtonQuery$variables = {
  deploymentId: string;
};
export type DeploymentAddressAddButtonQuery$data = {
  readonly deployment: {
    readonly desiredState: DeploymentDesiredState;
    readonly ingressFrontends: {
      readonly items: ReadonlyArray<{
        readonly ingressId: string;
        readonly targetPort: number | null | undefined;
      }>;
    };
    readonly projectId: string;
    readonly state: DeploymentState;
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
  "args": [
    {
      "kind": "Literal",
      "name": "limit",
      "value": 100
    }
  ],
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
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "targetPort",
          "storageKey": null
        }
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
          (v5/*: any*/)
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
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "664e8c64db4068448e33ec03fd8b42e3",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressAddButtonQuery",
    "operationKind": "query",
    "text": "query DeploymentAddressAddButtonQuery(\n  $deploymentId: UUID!\n) {\n  deployment(id: $deploymentId) {\n    projectId\n    state\n    desiredState\n    ingressFrontends(limit: 100) {\n      items {\n        ingressId\n        targetPort\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "edd27a9e891754ff218436a1d24cab00";

export default node;
