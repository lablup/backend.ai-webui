/**
 * @generated SignedSource<<0e71e2a9f2c218b55afe9ae78676f287>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectPageDeactivateMutation$variables = {
  id: string;
};
export type ProjectPageDeactivateMutation$data = {
  readonly deleteProject: {
    readonly id: string;
    readonly state: ProjectState;
  };
};
export type ProjectPageDeactivateMutation = {
  response: ProjectPageDeactivateMutation$data;
  variables: ProjectPageDeactivateMutation$variables;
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
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "deleteProject",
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
        "name": "state",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectPageDeactivateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectPageDeactivateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "228cc1e4c012be3a29f88fa03990875d",
    "id": null,
    "metadata": {},
    "name": "ProjectPageDeactivateMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectPageDeactivateMutation(\n  $id: UUID!\n) {\n  deleteProject(id: $id) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "f31f0e166fc2227d8cf8061bc916337a";

export default node;
