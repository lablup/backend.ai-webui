/**
 * @generated SignedSource<<4710516767f1473d4fae1dee6cd2b951>>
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
export type ProjectAdminSettingModalRevokeMutation$variables = {
  input: PartialBulkUnlinkRoleUserInput;
};
export type ProjectAdminSettingModalRevokeMutation$data = {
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
export type ProjectAdminSettingModalRevokeMutation = {
  response: ProjectAdminSettingModalRevokeMutation$data;
  variables: ProjectAdminSettingModalRevokeMutation$variables;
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
    "name": "ProjectAdminSettingModalRevokeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectAdminSettingModalRevokeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "5b18e87af783894689b974b5cb6e8b3c",
    "id": null,
    "metadata": {},
    "name": "ProjectAdminSettingModalRevokeMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectAdminSettingModalRevokeMutation(\n  $input: PartialBulkUnlinkRoleUserInput!\n) {\n  partialBulkUnlinkRoleUser(input: $input) {\n    successes {\n      purgedId\n    }\n    failed {\n      roleId\n      userId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "804ce442b00c2db8ed1d1f652b4d7a30";

export default node;
