/**
 * @generated SignedSource<<892033a579a2947cf69a3c5ac1b65d1d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentAccessTokensCardTestQuery$variables = {
  deploymentId: string;
};
export type DeploymentAccessTokensCardTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentAccessTokensCard_deployment">;
  } | null | undefined;
};
export type DeploymentAccessTokensCardTestQuery = {
  response: DeploymentAccessTokensCardTestQuery$data;
  variables: DeploymentAccessTokensCardTestQuery$variables;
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAccessTokensCardTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentAccessTokensCard_deployment"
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
    "name": "DeploymentAccessTokensCardTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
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
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "ae256de7f1a8209a8314da2b9cbec6c9",
    "id": null,
    "metadata": {},
    "name": "DeploymentAccessTokensCardTestQuery",
    "operationKind": "query",
    "text": "query DeploymentAccessTokensCardTestQuery(\n  $deploymentId: UUID!\n) {\n  deployment(id: $deploymentId) {\n    ...DeploymentAccessTokensCard_deployment\n    id\n  }\n}\n\nfragment DeploymentAccessTokensCard_deployment on Deployment {\n  entityId\n  url\n}\n"
  }
};
})();

(node as any).hash = "7ab617e34839b2b565d806a5f6fa3ff6";

export default node;
