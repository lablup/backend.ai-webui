/**
 * @generated SignedSource<<c1b3f7c884f20f3ccd749a0c08099113>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAddRevisionModalResourceGroupQuery$variables = {
  id: string;
  skip: boolean;
};
export type DeploymentAddRevisionModalResourceGroupQuery$data = {
  readonly resourceGroup?: {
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
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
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
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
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
    "name": "DeploymentAddRevisionModalResourceGroupQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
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
      }
    ]
  },
  "params": {
    "cacheID": "d171ad7bbe68e6e9fe60ac541078f18a",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalResourceGroupQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalResourceGroupQuery(\n  $id: UUID!\n  $skip: Boolean!\n) {\n  resourceGroup(id: $id) @skip(if: $skip) {\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "99bfbeff4fb55115422f90139d4660cb";

export default node;
