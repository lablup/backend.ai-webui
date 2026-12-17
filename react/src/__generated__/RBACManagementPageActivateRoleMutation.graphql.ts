/**
 * @generated SignedSource<<ee4605a77c00623d56c7bd9bfcc0b7fd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RoleState = "DELETED" | "READY" | "%future added value";
export type RBACManagementPageActivateRoleMutation$variables = {
  id: string;
};
export type RBACManagementPageActivateRoleMutation$data = {
  readonly restoreRole: {
    readonly id: string;
    readonly state: RoleState;
  };
};
export type RBACManagementPageActivateRoleMutation = {
  response: RBACManagementPageActivateRoleMutation$data;
  variables: RBACManagementPageActivateRoleMutation$variables;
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
    "name": "restoreRole",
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
    "name": "RBACManagementPageActivateRoleMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RBACManagementPageActivateRoleMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "6f4ec14b4f5911894f5ed42e80eb8106",
    "id": null,
    "metadata": {},
    "name": "RBACManagementPageActivateRoleMutation",
    "operationKind": "mutation",
    "text": "mutation RBACManagementPageActivateRoleMutation(\n  $id: UUID!\n) {\n  restoreRole(id: $id) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "d8b7172dbae4505abee3d7ada694cb65";

export default node;
