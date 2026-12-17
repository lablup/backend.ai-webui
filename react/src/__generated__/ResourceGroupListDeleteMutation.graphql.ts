/**
 * @generated SignedSource<<6e29d9c34d8844af1d1cccfc41e9f5cf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourceGroupListDeleteMutation$variables = {
  id: string;
};
export type ResourceGroupListDeleteMutation$data = {
  readonly purgeResourceGroup: {
    readonly entityId: string;
  };
};
export type ResourceGroupListDeleteMutation = {
  response: ResourceGroupListDeleteMutation$data;
  variables: ResourceGroupListDeleteMutation$variables;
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
    "name": "ResourceGroupListDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "purgeResourceGroup",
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
    "name": "ResourceGroupListDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "purgeResourceGroup",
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
    "cacheID": "891e1aabb268d6f02cea22b1daf8491c",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupListDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupListDeleteMutation(\n  $id: UUID!\n) {\n  purgeResourceGroup(id: $id) {\n    entityId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "de28cb2d1f271d29bfcf5538112af3df";

export default node;
