/**
 * @generated SignedSource<<2d5b9232887642c2af97612bf3c13ce4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SwitchToProjectButtonQuery$variables = {
  projectId: string;
};
export type SwitchToProjectButtonQuery$data = {
  readonly project: {
    readonly entityId: string;
    readonly name: string;
  } | null | undefined;
};
export type SwitchToProjectButtonQuery = {
  response: SwitchToProjectButtonQuery$data;
  variables: SwitchToProjectButtonQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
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
    "name": "SwitchToProjectButtonQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/)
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
    "name": "SwitchToProjectButtonQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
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
  },
  "params": {
    "cacheID": "118960439225738f5142c6e5c39affb2",
    "id": null,
    "metadata": {},
    "name": "SwitchToProjectButtonQuery",
    "operationKind": "query",
    "text": "query SwitchToProjectButtonQuery(\n  $projectId: UUID!\n) {\n  project(id: $projectId) {\n    entityId\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "87812836c0786c80885136258244c2da";

export default node;
