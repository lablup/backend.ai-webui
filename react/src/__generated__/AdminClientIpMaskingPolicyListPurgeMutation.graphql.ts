/**
 * @generated SignedSource<<a9adb7e0a8a7da3cb02c99fab1fb6234>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminClientIpMaskingPolicyListPurgeMutation$variables = {
  id: string;
};
export type AdminClientIpMaskingPolicyListPurgeMutation$data = {
  readonly purgeClientIpMaskingPolicy: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type AdminClientIpMaskingPolicyListPurgeMutation = {
  response: AdminClientIpMaskingPolicyListPurgeMutation$data;
  variables: AdminClientIpMaskingPolicyListPurgeMutation$variables;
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
    "concreteType": "ClientIPMaskingPolicy",
    "kind": "LinkedField",
    "name": "purgeClientIpMaskingPolicy",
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
    "name": "AdminClientIpMaskingPolicyListPurgeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminClientIpMaskingPolicyListPurgeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "4f1147d1ec1092ef3139b12e37d1da1a",
    "id": null,
    "metadata": {},
    "name": "AdminClientIpMaskingPolicyListPurgeMutation",
    "operationKind": "mutation",
    "text": "mutation AdminClientIpMaskingPolicyListPurgeMutation(\n  $id: UUID!\n) {\n  purgeClientIpMaskingPolicy(id: $id) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "79ef898bfbc7eab475b743508bcecf2c";

export default node;
