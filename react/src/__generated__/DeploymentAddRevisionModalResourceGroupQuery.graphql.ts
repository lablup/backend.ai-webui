/**
 * @generated SignedSource<<e5a0b2958468ce7c471a3623bd77a4e2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAddRevisionModalResourceGroupQuery$variables = {
  id: string;
};
export type DeploymentAddRevisionModalResourceGroupQuery$data = {
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
};
export type DeploymentAddRevisionModalResourceGroupQuery = {
  response: DeploymentAddRevisionModalResourceGroupQuery$data;
  variables: DeploymentAddRevisionModalResourceGroupQuery$variables;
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
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddRevisionModalResourceGroupQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/)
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
    "name": "DeploymentAddRevisionModalResourceGroupQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
    "cacheID": "c87c294692fd43129979ef1b109e5d93",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalResourceGroupQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalResourceGroupQuery(\n  $id: UUID!\n) {\n  resourceGroup(id: $id) {\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "5369dca0d6069299bb2ea2f5134b2f9e";

export default node;
