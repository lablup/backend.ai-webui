/**
 * @generated SignedSource<<93c386bd7323d222c08b6b116d441400>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type PartialBulkAddRolePresetPermissionInput = {
  permissions: ReadonlyArray<RolePermissionPresetInput>;
  rolePresetId: string;
};
export type RolePermissionPresetInput = {
  entityType: string;
  permission: PermissionBit;
};
export type RolePresetPermissionTableAddMutation$variables = {
  input: PartialBulkAddRolePresetPermissionInput;
};
export type RolePresetPermissionTableAddMutation$data = {
  readonly partialBulkAddRolePresetPermission: {
    readonly failed: ReadonlyArray<{
      readonly entityType: string | null | undefined;
      readonly message: string;
      readonly permission: PermissionBit | null | undefined;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
    }>;
  };
};
export type RolePresetPermissionTableAddMutation = {
  response: RolePresetPermissionTableAddMutation$data;
  variables: RolePresetPermissionTableAddMutation$variables;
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
    "concreteType": "PartialBulkRolePresetPermissionPayload",
    "kind": "LinkedField",
    "name": "partialBulkAddRolePresetPermission",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "RolePermissionPreset",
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
        "concreteType": "PartialBulkPermissionPresetFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityType",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "permission",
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
    "name": "RolePresetPermissionTableAddMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RolePresetPermissionTableAddMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "4c622180093905b90ef294a0ff21f36a",
    "id": null,
    "metadata": {},
    "name": "RolePresetPermissionTableAddMutation",
    "operationKind": "mutation",
    "text": "mutation RolePresetPermissionTableAddMutation(\n  $input: PartialBulkAddRolePresetPermissionInput!\n) {\n  partialBulkAddRolePresetPermission(input: $input) {\n    successes {\n      id\n    }\n    failed {\n      entityType\n      permission\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "aba79c7de5df3653f087af23100001e8";

export default node;
