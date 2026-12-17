/**
 * @generated SignedSource<<608bae76a9c3cde1fc80e58215ec5b5a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminRetentionPolicyDeleteMutation$variables = {
  id: string;
};
export type AdminRetentionPolicyDeleteMutation$data = {
  readonly purgeRetentionPolicy: {
    readonly entityId: string;
  };
};
export type AdminRetentionPolicyDeleteMutation = {
  response: AdminRetentionPolicyDeleteMutation$data;
  variables: AdminRetentionPolicyDeleteMutation$variables;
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
    "name": "AdminRetentionPolicyDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "RetentionPolicy",
        "kind": "LinkedField",
        "name": "purgeRetentionPolicy",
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
    "name": "AdminRetentionPolicyDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "RetentionPolicy",
        "kind": "LinkedField",
        "name": "purgeRetentionPolicy",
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
    "cacheID": "b12f526d3c58fdaa34e8f519b6fe8281",
    "id": null,
    "metadata": {},
    "name": "AdminRetentionPolicyDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AdminRetentionPolicyDeleteMutation(\n  $id: UUID!\n) {\n  purgeRetentionPolicy(id: $id) {\n    entityId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "6163e35b44260a48d64ed3d6503021f5";

export default node;
