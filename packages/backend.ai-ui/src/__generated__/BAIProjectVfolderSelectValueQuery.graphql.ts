/**
 * @generated SignedSource<<fa0a3cba4c81f3542022e88161af1cf5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIProjectVfolderSelectValueQuery$variables = {
  skip: boolean;
  vfolderId: string;
};
export type BAIProjectVfolderSelectValueQuery$data = {
  readonly vfolder?: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
};
export type BAIProjectVfolderSelectValueQuery = {
  response: BAIProjectVfolderSelectValueQuery$data;
  variables: BAIProjectVfolderSelectValueQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skip"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderId"
},
v2 = [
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
            "variableName": "vfolderId"
          }
        ],
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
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
            "name": "name",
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIProjectVfolderSelectValueQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIProjectVfolderSelectValueQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "f976c0fde67720de3f72207a50c7edf9",
    "id": null,
    "metadata": {},
    "name": "BAIProjectVfolderSelectValueQuery",
    "operationKind": "query",
    "text": "query BAIProjectVfolderSelectValueQuery(\n  $vfolderId: UUID!\n  $skip: Boolean!\n) {\n  vfolder(id: $vfolderId) @skip(if: $skip) {\n    id\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "bfb8014290747fb7483b882f26e77c50";

export default node;
