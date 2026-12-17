/**
 * @generated SignedSource<<a853cd09d7bdf9b906a29144064296db>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAddRevisionModalVariantDefaultQuery$variables = {
  id: string;
  skip: boolean;
};
export type DeploymentAddRevisionModalVariantDefaultQuery$data = {
  readonly runtimeVariant?: {
    readonly defaultModelDefinition: unknown;
    readonly id: string;
  } | null | undefined;
};
export type DeploymentAddRevisionModalVariantDefaultQuery = {
  response: DeploymentAddRevisionModalVariantDefaultQuery$data;
  variables: DeploymentAddRevisionModalVariantDefaultQuery$variables;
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
    "condition": "skip",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "kind": "Variable",
            "name": "id",
            "variableName": "id"
          }
        ],
        "concreteType": "RuntimeVariant",
        "kind": "LinkedField",
        "name": "runtimeVariant",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "defaultModelDefinition",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddRevisionModalVariantDefaultQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAddRevisionModalVariantDefaultQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "0771f3a053a17149c52fbef4cdd1d343",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalVariantDefaultQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalVariantDefaultQuery(\n  $id: UUID!\n  $skip: Boolean!\n) {\n  runtimeVariant(id: $id) @skip(if: $skip) {\n    id\n    defaultModelDefinition\n  }\n}\n"
  }
};
})();

(node as any).hash = "33209d64ddde2b0c9c99bc4bb60d3003";

export default node;
