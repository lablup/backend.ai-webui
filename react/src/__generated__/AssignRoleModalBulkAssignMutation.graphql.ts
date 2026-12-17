/**
 * @generated SignedSource<<caa84122e0b4f1a39a307efbc40d1279>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkLinkRoleUserInput = {
  items: ReadonlyArray<RoleUserPairInput>;
};
export type RoleUserPairInput = {
  roleId: string;
  userId: string;
};
export type AssignRoleModalBulkAssignMutation$variables = {
  input: PartialBulkLinkRoleUserInput;
};
export type AssignRoleModalBulkAssignMutation$data = {
  readonly partialBulkLinkRoleUser: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly roleId: string;
      readonly userId: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly grantedAt: string;
      readonly grantedBy: string | null | undefined;
      readonly id: string;
      readonly roleId: string;
      readonly userId: string;
    }>;
  };
};
export type AssignRoleModalBulkAssignMutation = {
  response: AssignRoleModalBulkAssignMutation$data;
  variables: AssignRoleModalBulkAssignMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "roleId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "userId",
  "storageKey": null
},
v3 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "PartialBulkLinkRoleUserPayload",
    "kind": "LinkedField",
    "name": "partialBulkLinkRoleUser",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "RoleUser",
        "kind": "LinkedField",
        "name": "successes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          (v1/*: any*/),
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "grantedBy",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "grantedAt",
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
          (v1/*: any*/),
          (v2/*: any*/),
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
    "name": "AssignRoleModalBulkAssignMutation",
    "selections": (v3/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AssignRoleModalBulkAssignMutation",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "98b8cd9f5db8b6f6605b90b4718536c8",
    "id": null,
    "metadata": {},
    "name": "AssignRoleModalBulkAssignMutation",
    "operationKind": "mutation",
    "text": "mutation AssignRoleModalBulkAssignMutation(\n  $input: PartialBulkLinkRoleUserInput!\n) {\n  partialBulkLinkRoleUser(input: $input) {\n    successes {\n      id\n      roleId\n      userId\n      grantedBy\n      grantedAt\n    }\n    failed {\n      roleId\n      userId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9af0c14d5ee728f9a4ae98b23d961513";

export default node;
