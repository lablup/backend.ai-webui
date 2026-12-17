/**
 * @generated SignedSource<<d985ae2b0debd566a549e606ef4ef9a9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectPageRestoreMutation$variables = {
  id: string;
};
export type ProjectPageRestoreMutation$data = {
  readonly restoreProject: {
    readonly id: string;
    readonly state: ProjectState;
  };
};
export type ProjectPageRestoreMutation = {
  response: ProjectPageRestoreMutation$data;
  variables: ProjectPageRestoreMutation$variables;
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
    "name": "restoreProject",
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
    "name": "ProjectPageRestoreMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectPageRestoreMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "4df29ca2c862ac9d18cd0b9eb8dcbea8",
    "id": null,
    "metadata": {},
    "name": "ProjectPageRestoreMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectPageRestoreMutation(\n  $id: UUID!\n) {\n  restoreProject(id: $id) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "8baaae4f6e959671f3fffcf7fca843ca";

export default node;
