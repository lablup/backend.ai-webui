/**
 * @generated SignedSource<<575148c672368fb61a2b9cba68b44841>>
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
export type ProjectAdminSettingModalAssignMutation$variables = {
  input: PartialBulkLinkRoleUserInput;
};
export type ProjectAdminSettingModalAssignMutation$data = {
  readonly partialBulkLinkRoleUser: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly roleId: string;
      readonly userId: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
      readonly userId: string;
    }>;
  };
};
export type ProjectAdminSettingModalAssignMutation = {
  response: ProjectAdminSettingModalAssignMutation$data;
  variables: ProjectAdminSettingModalAssignMutation$variables;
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
  "name": "userId",
  "storageKey": null
},
v2 = [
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
          (v1/*: any*/)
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
          (v1/*: any*/),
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
    "name": "ProjectAdminSettingModalAssignMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectAdminSettingModalAssignMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "769e135d4a7a6a1af525cc81c6a2d4f6",
    "id": null,
    "metadata": {},
    "name": "ProjectAdminSettingModalAssignMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectAdminSettingModalAssignMutation(\n  $input: PartialBulkLinkRoleUserInput!\n) {\n  partialBulkLinkRoleUser(input: $input) {\n    successes {\n      id\n      userId\n    }\n    failed {\n      roleId\n      userId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8b1fe0778f614b8531a276318368ebfd";

export default node;
