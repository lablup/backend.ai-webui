/**
 * @generated SignedSource<<61f1cbb33e400aaf8dcf98c4652f95e5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectDesiredState = "PURGED" | "%future added value";
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectPagePurgeMutation$variables = {
  id: string;
};
export type ProjectPagePurgeMutation$data = {
  readonly purgeProject: {
    readonly desiredState: ProjectDesiredState | null | undefined;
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "desiredState",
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
    "cacheID": "c31d9c005a263e765347aff7d286462b",
    "id": null,
    "metadata": {},
    "name": "ProjectPagePurgeMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectPagePurgeMutation(\n  $id: UUID!\n) {\n  purgeProject(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "7ce16a9544627477c28cd661ff127ac2";

export default node;
