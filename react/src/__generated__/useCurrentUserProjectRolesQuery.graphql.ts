/**
 * @generated SignedSource<<14bcd31212e72173dbd62db551226cc1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type HeldPermissionQueryInput = {
  entityType: string;
  scopeId: string;
  scopeType: string;
};
export type useCurrentUserProjectRolesQuery$variables = {
  targets: ReadonlyArray<HeldPermissionQueryInput>;
};
export type useCurrentUserProjectRolesQuery$data = {
  readonly projectAdminPermissions: Result<{
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
      readonly scopeId: string;
    }>;
  }, unknown>;
};
export type useCurrentUserProjectRolesQuery = {
  response: useCurrentUserProjectRolesQuery$data;
  variables: useCurrentUserProjectRolesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "targets"
  }
],
v1 = {
  "alias": "projectAdminPermissions",
  "args": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "items",
          "variableName": "targets"
        }
      ],
      "kind": "ObjectValue",
      "name": "input"
    }
  ],
  "concreteType": "MyHeldPermissionsPayload",
  "kind": "LinkedField",
  "name": "myHeldPermissions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "HeldPermission",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "scopeId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "permissions",
          "storageKey": null
        }
      ],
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
    "name": "useCurrentUserProjectRolesQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v1/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useCurrentUserProjectRolesQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "a068cabe8246d961a2e23e7d391ab2e2",
    "id": null,
    "metadata": {},
    "name": "useCurrentUserProjectRolesQuery",
    "operationKind": "query",
    "text": "query useCurrentUserProjectRolesQuery(\n  $targets: [HeldPermissionQueryInput!]!\n) {\n  projectAdminPermissions: myHeldPermissions(input: {items: $targets}) {\n    items {\n      scopeId\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d9503096dc2ac069e2a23a758e181e65";

export default node;
