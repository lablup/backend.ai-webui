/**
 * @generated SignedSource<<dff937ec201280e76560e50972fd309f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectPagePurgeMutation$variables = {
  id: string;
};
export type ProjectPagePurgeMutation$data = {
  readonly purgeProject: {
    readonly id: string;
    readonly state: ProjectState;
  };
};
export type ProjectPagePurgeMutation = {
  response: ProjectPagePurgeMutation$data;
  variables: ProjectPagePurgeMutation$variables;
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
    "name": "purgeProject",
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
    "name": "ProjectPagePurgeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectPagePurgeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "fd48cfdee9c7874b0144219858eaa9da",
    "id": null,
    "metadata": {},
    "name": "ProjectPagePurgeMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectPagePurgeMutation(\n  $id: UUID!\n) {\n  purgeProject(id: $id) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "ce86173b630a408741013ec6443af97d";

export default node;
