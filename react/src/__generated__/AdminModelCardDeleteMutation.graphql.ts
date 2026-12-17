/**
 * @generated SignedSource<<cb9cf805b5b6403a1b7b73b864b55271>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminModelCardDeleteMutation$variables = {
  id: string;
};
export type AdminModelCardDeleteMutation$data = {
  readonly purgeModelCard: {
    readonly entityId: string;
  };
};
export type AdminModelCardDeleteMutation = {
  response: AdminModelCardDeleteMutation$data;
  variables: AdminModelCardDeleteMutation$variables;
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
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminModelCardDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelCard",
        "kind": "LinkedField",
        "name": "purgeModelCard",
        "plural": false,
        "selections": [
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminModelCardDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelCard",
        "kind": "LinkedField",
        "name": "purgeModelCard",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
    "cacheID": "1fafbc90645599eee64bc4cae566e67b",
    "id": null,
    "metadata": {},
    "name": "AdminModelCardDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AdminModelCardDeleteMutation(\n  $id: UUID!\n) {\n  purgeModelCard(id: $id) {\n    entityId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "b1e50bfe52b6452a9d32d5d1da8e9857";

export default node;
