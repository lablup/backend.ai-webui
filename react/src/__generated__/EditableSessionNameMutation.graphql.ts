/**
 * @generated SignedSource<<9e82c79e4df68cbe95086b9631d44e5e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EditableSessionNameMutation$variables = {
  id: string;
  name: string;
};
export type EditableSessionNameMutation$data = {
  readonly updateSession: {
    readonly id: string;
    readonly name: string;
  };
};
export type EditableSessionNameMutation = {
  response: EditableSessionNameMutation$data;
  variables: EditableSessionNameMutation$variables;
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
    "name": "name"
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
      },
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "name",
            "variableName": "name"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      }
    ],
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "updateSession",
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "EditableSessionNameMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "EditableSessionNameMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "7c68c603b539505936b43ddc8e6e67b3",
    "id": null,
    "metadata": {},
    "name": "EditableSessionNameMutation",
    "operationKind": "mutation",
    "text": "mutation EditableSessionNameMutation(\n  $id: UUID!\n  $name: String!\n) {\n  updateSession(id: $id, input: {name: $name}) {\n    id\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "5a17d9aaf67dcc611f5e484ce60b14bc";

export default node;
