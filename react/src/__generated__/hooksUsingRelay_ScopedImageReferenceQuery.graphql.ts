/**
 * @generated SignedSource<<981403131c2cd170e6d48404d8a96c01>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type hooksUsingRelay_ScopedImageReferenceQuery$variables = {
  id: string;
  skip: boolean;
};
export type hooksUsingRelay_ScopedImageReferenceQuery$data = {
  readonly image?: {
    readonly architecture: string;
    readonly name: string;
  } | null | undefined;
};
export type hooksUsingRelay_ScopedImageReferenceQuery = {
  response: hooksUsingRelay_ScopedImageReferenceQuery$data;
  variables: hooksUsingRelay_ScopedImageReferenceQuery$variables;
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
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "architecture",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "hooksUsingRelay_ScopedImageReferenceQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Image",
            "kind": "LinkedField",
            "name": "image",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/)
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
    "name": "hooksUsingRelay_ScopedImageReferenceQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Image",
            "kind": "LinkedField",
            "name": "image",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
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
    "cacheID": "5fda0e7cc19f43a4ed481f0015a1962d",
    "id": null,
    "metadata": {},
    "name": "hooksUsingRelay_ScopedImageReferenceQuery",
    "operationKind": "query",
    "text": "query hooksUsingRelay_ScopedImageReferenceQuery(\n  $id: UUID!\n  $skip: Boolean!\n) {\n  image(id: $id) @skip(if: $skip) {\n    name\n    architecture\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "e49e031b1e780563eec253ec458f8cbb";

export default node;
