/**
 * @generated SignedSource<<a6139fcb6ca7b3ba370899825b5f73ac>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentEndpointCardTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentEndpointCardTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentEndpointCard_deployment">;
  } | null | undefined;
};
export type DeploymentEndpointCardTestQuery = {
  response: DeploymentEndpointCardTestQuery$data;
  variables: DeploymentEndpointCardTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "deployment"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentEndpointCardTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentEndpointCard_deployment"
          }
        ],
        "storageKey": "deployment(id:\"deployment\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentEndpointCardTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "url",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "openToPublic",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "deployment(id:\"deployment\")"
      }
    ]
  },
  "params": {
    "cacheID": "1a7ddc0b19c32f10c1396863b79aa020",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Deployment"
        },
        "deployment.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "deployment.openToPublic": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "deployment.url": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "DeploymentEndpointCardTestQuery",
    "operationKind": "query",
    "text": "query DeploymentEndpointCardTestQuery {\n  deployment(id: \"deployment\") {\n    ...DeploymentEndpointCard_deployment\n    id\n  }\n}\n\nfragment DeploymentEndpointCard_deployment on Deployment {\n  url\n  openToPublic\n}\n"
  }
};
})();

(node as any).hash = "2fccbfa11deae686767e16467a2140da";

export default node;
