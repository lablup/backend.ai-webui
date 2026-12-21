/**
 * @generated SignedSource<<d1c56626471780a8771cf6c60b0aaf27>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkUnlinkRoleUserInput = {
  items: ReadonlyArray<RoleUserPairInput>;
};
export type RoleUserPairInput = {
  roleId: string;
  userId: string;
};
export type RoleAssignmentTabBulkRevokeMutation$variables = {
  input: PartialBulkUnlinkRoleUserInput;
};
export type RoleAssignmentTabBulkRevokeMutation$data = {
  readonly partialBulkUnlinkRoleUser: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly roleId: string;
      readonly userId: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly purgedId: string;
    }>;
  };
};
export type RoleAssignmentTabBulkRevokeMutation = {
  response: RoleAssignmentTabBulkRevokeMutation$data;
  variables: RoleAssignmentTabBulkRevokeMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "PartialBulkUnlinkRoleUserPayload",
    "kind": "LinkedField",
    "name": "partialBulkUnlinkRoleUser",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "UnlinkedRoleUser",
        "kind": "LinkedField",
        "name": "successes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "purgedId",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "RoleUserFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "roleId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "userId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "message",
            "storageKey": null
          }
        ],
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
    "name": "RoleAssignmentTabBulkRevokeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RoleAssignmentTabBulkRevokeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "082af6a592ec85f98f72507e9cfa073e",
    "id": null,
    "metadata": {},
    "name": "RoleAssignmentTabBulkRevokeMutation",
    "operationKind": "mutation",
    "text": "mutation RoleAssignmentTabBulkRevokeMutation(\n  $input: PartialBulkUnlinkRoleUserInput!\n) {\n  partialBulkUnlinkRoleUser(input: $input) {\n    successes {\n      purgedId\n    }\n    failed {\n      roleId\n      userId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "4cb9cc8fe2c13841d54849238058fe21";

export default node;
