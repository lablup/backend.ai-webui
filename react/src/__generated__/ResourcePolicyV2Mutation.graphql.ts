/**
 * @generated SignedSource<<d7b4de52f91a647ca120bbfb722dfdc7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourcePolicyV2Mutation$variables = {
  id: string;
};
export type ResourcePolicyV2Mutation$data = {
  readonly purgeResourcePolicy: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type ResourcePolicyV2Mutation = {
  response: ResourcePolicyV2Mutation$data;
  variables: ResourcePolicyV2Mutation$variables;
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
    "concreteType": "ResourcePolicy",
    "kind": "LinkedField",
    "name": "purgeResourcePolicy",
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
        "name": "entityId",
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
    "name": "ResourcePolicyV2Mutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePolicyV2Mutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "6d73994dfd0277e0f1b717d47d32b8af",
    "id": null,
    "metadata": {},
    "name": "ResourcePolicyV2Mutation",
    "operationKind": "mutation",
    "text": "mutation ResourcePolicyV2Mutation(\n  $id: UUID!\n) {\n  purgeResourcePolicy(id: $id) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "a2fea48d4015da59df6588c3c7f37b46";

export default node;
