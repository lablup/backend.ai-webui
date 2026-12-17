/**
 * @generated SignedSource<<237d05c5b540483abffddc848b8246d7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkRemoveRolePermissionInput = {
  permissionIds: ReadonlyArray<string>;
};
export type RolePermissionSummaryTableRevokeMutation$variables = {
  input: PartialBulkRemoveRolePermissionInput;
};
export type RolePermissionSummaryTableRevokeMutation$data = {
  readonly partialBulkRemoveRolePermission: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly permissionId: string | null | undefined;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
    }>;
  };
};
export type RolePermissionSummaryTableRevokeMutation = {
  response: RolePermissionSummaryTableRevokeMutation$data;
  variables: RolePermissionSummaryTableRevokeMutation$variables;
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
    "concreteType": "PartialBulkRolePermissionPayload",
    "kind": "LinkedField",
    "name": "partialBulkRemoveRolePermission",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Permission",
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
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "PartialBulkPermissionFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "permissionId",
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
    "name": "RolePermissionSummaryTableRevokeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RolePermissionSummaryTableRevokeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "45dfe180d28542a498628d31191e972c",
    "id": null,
    "metadata": {},
    "name": "RolePermissionSummaryTableRevokeMutation",
    "operationKind": "mutation",
    "text": "mutation RolePermissionSummaryTableRevokeMutation(\n  $input: PartialBulkRemoveRolePermissionInput!\n) {\n  partialBulkRemoveRolePermission(input: $input) {\n    successes {\n      id\n    }\n    failed {\n      permissionId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6725f9a660dc5751c23c24f8695f4e66";

export default node;
