/**
 * @generated SignedSource<<aa9471e23b55a77c0fb22e02fe06c13e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GeneralDeploymentModalResourceGroupQuery$variables = {
  id: string;
};
export type GeneralDeploymentModalResourceGroupQuery$data = {
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
};
export type GeneralDeploymentModalResourceGroupQuery = {
  response: GeneralDeploymentModalResourceGroupQuery$data;
  variables: GeneralDeploymentModalResourceGroupQuery$variables;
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
    "name": "GeneralDeploymentModalResourceGroupQuery",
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
    "name": "GeneralDeploymentModalResourceGroupQuery",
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
    "cacheID": "54e777aa8bb0776a7e18afb0e659f716",
    "id": null,
    "metadata": {},
    "name": "GeneralDeploymentModalResourceGroupQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalResourceGroupQuery(\n  $id: UUID!\n) {\n  resourceGroup(id: $id) {\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "7bc828a38040b0e5e2ce7231961d90b6";

export default node;
