/**
 * @generated SignedSource<<c8fc945c11f9efe82073b025543f9acc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkRemoveRolePresetPermissionInput = {
  permissionPresetIds: ReadonlyArray<string>;
};
export type RolePresetPermissionTableRemoveMutation$variables = {
  input: PartialBulkRemoveRolePresetPermissionInput;
};
export type RolePresetPermissionTableRemoveMutation$data = {
  readonly partialBulkRemoveRolePresetPermission: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly permissionPresetId: string | null | undefined;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
    }>;
  };
};
export type RolePresetPermissionTableRemoveMutation = {
  response: RolePresetPermissionTableRemoveMutation$data;
  variables: RolePresetPermissionTableRemoveMutation$variables;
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
    "name": "partialBulkRemoveRolePresetPermission",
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
            "name": "permissionPresetId",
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
    "name": "RolePresetPermissionTableRemoveMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RolePresetPermissionTableRemoveMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "2df4f7925570c920e4d9c4d0358f9e72",
    "id": null,
    "metadata": {},
    "name": "RolePresetPermissionTableRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation RolePresetPermissionTableRemoveMutation(\n  $input: PartialBulkRemoveRolePresetPermissionInput!\n) {\n  partialBulkRemoveRolePresetPermission(input: $input) {\n    successes {\n      id\n    }\n    failed {\n      permissionPresetId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9c96734f2c906ce80c681787d79d7d78";

export default node;
