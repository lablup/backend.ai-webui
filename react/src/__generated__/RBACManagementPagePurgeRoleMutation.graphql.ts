/**
 * @generated SignedSource<<4ae1df147600f711f33d6f9653fe9023>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RBACManagementPagePurgeRoleMutation$variables = {
  id: string;
};
export type RBACManagementPagePurgeRoleMutation$data = {
  readonly purgeRole: {
    readonly id: string;
  };
};
export type RBACManagementPagePurgeRoleMutation = {
  response: RBACManagementPagePurgeRoleMutation$data;
  variables: RBACManagementPagePurgeRoleMutation$variables;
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
    "concreteType": "Role",
    "kind": "LinkedField",
    "name": "purgeRole",
    "plural": false,
    "selections": [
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "RBACManagementPagePurgeRoleMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RBACManagementPagePurgeRoleMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "38572175c7c928a8f097d8dfbcc390c3",
    "id": null,
    "metadata": {},
    "name": "RBACManagementPagePurgeRoleMutation",
    "operationKind": "mutation",
    "text": "mutation RBACManagementPagePurgeRoleMutation(\n  $id: UUID!\n) {\n  purgeRole(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "a816de883930627c01ff026cd845dd75";

export default node;
