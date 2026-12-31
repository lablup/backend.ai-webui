/**
 * @generated SignedSource<<6c92cc31c6762d76caba53bb6c2333e6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type AppAddressShareListRevokeMutation$variables = {
  id: string;
};
export type AppAddressShareListRevokeMutation$data = {
  readonly revokeEntityShare: {
    readonly id: string;
    readonly status: EntityShareStatus;
  };
};
export type AppAddressShareListRevokeMutation = {
  response: AppAddressShareListRevokeMutation$data;
  variables: AppAddressShareListRevokeMutation$variables;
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
    "concreteType": "EntityShare",
    "kind": "LinkedField",
    "name": "revokeEntityShare",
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
        "name": "status",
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
    "name": "AppAddressShareListRevokeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressShareListRevokeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "93235d9876e5c2bdbf5425cf0f720a90",
    "id": null,
    "metadata": {},
    "name": "AppAddressShareListRevokeMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressShareListRevokeMutation(\n  $id: UUID!\n) {\n  revokeEntityShare(id: $id) {\n    id\n    status\n  }\n}\n"
  }
};
})();

(node as any).hash = "a6450c1e2502a32e6b703c3c923b8292";

export default node;
