/**
 * @generated SignedSource<<05cd7f4d3351999f0983bde982b3b37a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type PartialBulkAddRolePermissionInput = {
  permissions: ReadonlyArray<RolePermissionInput>;
  roleId: string;
};
export type RolePermissionInput = {
  entityType: string;
  permission: PermissionBit;
};
export type RolePermissionSummaryTableGrantMutation$variables = {
  input: PartialBulkAddRolePermissionInput;
};
export type RolePermissionSummaryTableGrantMutation$data = {
  readonly partialBulkAddRolePermission: {
    readonly failed: ReadonlyArray<{
      readonly entityType: string | null | undefined;
      readonly message: string;
      readonly permission: PermissionBit | null | undefined;
    }>;
    readonly successes: ReadonlyArray<{
      readonly entityType: string;
      readonly id: string;
      readonly permission: PermissionBit;
    }>;
  };
};
export type RolePermissionSummaryTableGrantMutation = {
  response: RolePermissionSummaryTableGrantMutation$data;
  variables: RolePermissionSummaryTableGrantMutation$variables;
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
  "name": "entityType",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "permission",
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
    "concreteType": "PartialBulkRolePermissionPayload",
    "kind": "LinkedField",
    "name": "partialBulkAddRolePermission",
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
          },
          (v1/*: any*/),
          (v2/*: any*/)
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
    "name": "RolePermissionSummaryTableGrantMutation",
    "selections": (v3/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RolePermissionSummaryTableGrantMutation",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "30c4ed8c392b4024e8d2766300315143",
    "id": null,
    "metadata": {},
    "name": "RolePermissionSummaryTableGrantMutation",
    "operationKind": "mutation",
    "text": "mutation RolePermissionSummaryTableGrantMutation(\n  $input: PartialBulkAddRolePermissionInput!\n) {\n  partialBulkAddRolePermission(input: $input) {\n    successes {\n      id\n      entityType\n      permission\n    }\n    failed {\n      entityType\n      permission\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e91a71e2252fd06f245827467a3d966c";

export default node;
