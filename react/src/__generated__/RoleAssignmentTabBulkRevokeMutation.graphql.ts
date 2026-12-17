/**
 * @generated SignedSource<<f12db3c1102e8c5d0f708110dd41e1b8>>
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
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "purgedId",
  "storageKey": null
},
v3 = {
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "RoleAssignmentTabBulkRevokeMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          (v3/*: any*/)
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
    "name": "RoleAssignmentTabBulkRevokeMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "filters": null,
                "handle": "deleteRecord",
                "key": "",
                "kind": "ScalarHandle",
                "name": "purgedId"
              }
            ],
            "storageKey": null
          },
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ]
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

(node as any).hash = "10320eb7a3e5ddcb7b0618baeaf27386";

export default node;
