/**
 * @generated SignedSource<<239bfd34014704c79a1379a3d7afced8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ArtifactRegistryScanState = "FAILED" | "PENDING" | "RUNNING" | "SUCCEEDED" | "%future added value";
export type ArtifactTasksRegistryScanQuery$variables = {
  id: string;
};
export type ArtifactTasksRegistryScanQuery$data = {
  readonly node: {
    readonly id?: string;
    readonly state?: ArtifactRegistryScanState;
  } | null | undefined;
};
export type ArtifactTasksRegistryScanQuery = {
  response: ArtifactTasksRegistryScanQuery$data;
  variables: ArtifactTasksRegistryScanQuery$variables;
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
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ArtifactTasksRegistryScanQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "kind": "InlineFragment",
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/)
            ],
            "type": "ArtifactRegistryScan",
            "abstractKey": null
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
    "name": "ArtifactTasksRegistryScanQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "node",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          (v2/*: any*/),
          {
            "kind": "InlineFragment",
            "selections": [
              (v3/*: any*/)
            ],
            "type": "ArtifactRegistryScan",
            "abstractKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "427488c074332d68cb746ad5d82861a7",
    "id": null,
    "metadata": {},
    "name": "ArtifactTasksRegistryScanQuery",
    "operationKind": "query",
    "text": "query ArtifactTasksRegistryScanQuery(\n  $id: ID!\n) {\n  node(id: $id) {\n    __typename\n    ... on ArtifactRegistryScan {\n      id\n      state\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "72c2ec8b307cd1daed21a2112fb5a51e";

export default node;
