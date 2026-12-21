/**
 * @generated SignedSource<<cc7a6a2a273c7eb1045c59b7048f2ab5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type useIsDomainAdminQuery$variables = {
  domainId: string;
};
export type useIsDomainAdminQuery$data = {
  readonly domainAdminPermissions: Result<{
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  }, unknown>;
};
export type useIsDomainAdminQuery = {
  response: useIsDomainAdminQuery$data;
  variables: useIsDomainAdminQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "domainId"
  }
],
v1 = {
  "alias": "domainAdminPermissions",
  "args": [
    {
      "fields": [
        {
          "items": [
            {
              "fields": [
                {
                  "kind": "Literal",
                  "name": "entityType",
                  "value": "scope_admin"
                },
                {
                  "kind": "Variable",
                  "name": "scopeId",
                  "variableName": "domainId"
                },
                {
                  "kind": "Literal",
                  "name": "scopeType",
                  "value": "domain"
                }
              ],
              "kind": "ObjectValue",
              "name": "items.0"
            }
          ],
          "kind": "ListValue",
          "name": "items"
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
    "name": "useIsDomainAdminQuery",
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
    "name": "useIsDomainAdminQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "6ee867291762067b25feb19dc89b8e09",
    "id": null,
    "metadata": {},
    "name": "useIsDomainAdminQuery",
    "operationKind": "query",
    "text": "query useIsDomainAdminQuery(\n  $domainId: UUID!\n) {\n  domainAdminPermissions: myHeldPermissions(input: {items: [{scopeType: \"domain\", scopeId: $domainId, entityType: \"scope_admin\"}]}) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ae2fb9612cbd78932ca5da2d761e6741";

export default node;
