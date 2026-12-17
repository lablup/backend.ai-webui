/**
 * @generated SignedSource<<a5a160c142702e873609f2dcdf029cb6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RoleState = "DELETED" | "READY" | "%future added value";
export type RBACManagementPageDeactivateRoleMutation$variables = {
  id: string;
};
export type RBACManagementPageDeactivateRoleMutation$data = {
  readonly deleteRole: {
    readonly id: string;
    readonly state: RoleState;
  };
};
export type RBACManagementPageDeactivateRoleMutation = {
  response: RBACManagementPageDeactivateRoleMutation$data;
  variables: RBACManagementPageDeactivateRoleMutation$variables;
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
    "name": "deleteRole",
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
    "name": "RBACManagementPageDeactivateRoleMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RBACManagementPageDeactivateRoleMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "b11200239de6b923ecadb88d28510302",
    "id": null,
    "metadata": {},
    "name": "RBACManagementPageDeactivateRoleMutation",
    "operationKind": "mutation",
    "text": "mutation RBACManagementPageDeactivateRoleMutation(\n  $id: UUID!\n) {\n  deleteRole(id: $id) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "ca572f0f984d1d23734faea7a3d5c653";

export default node;
