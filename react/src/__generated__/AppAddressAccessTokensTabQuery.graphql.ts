/**
 * @generated SignedSource<<7dc5039dd8581fcf365957b495a6c85b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type IngressAccessTokenOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  expiresAt?: OrderDirection | null | undefined;
};
export type AppAddressAccessTokensTabQuery$variables = {
  ingressId: string;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressAccessTokenOrderBy> | null | undefined;
};
export type AppAddressAccessTokensTabQuery$data = {
  readonly ingress: Result<{
    readonly accessTokens: {
      readonly items: ReadonlyArray<{
        readonly createdAt: string;
        readonly expiresAt: string | null | undefined;
        readonly fieldId: string;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined, unknown>;
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type AppAddressAccessTokensTabQuery = {
  response: AppAddressAccessTokensTabQuery$data;
  variables: AppAddressAccessTokensTabQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ingressId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "offset"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "orderBy"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "ingressId"
  }
],
v2 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "limit"
    },
    {
      "kind": "Variable",
      "name": "offset",
      "variableName": "offset"
    },
    {
      "kind": "Variable",
      "name": "orderBy",
      "variableName": "orderBy"
    }
  ],
  "concreteType": "IngressAccessTokenPage",
  "kind": "LinkedField",
  "name": "accessTokens",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressAccessToken",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "fieldId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "expiresAt",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "createdAt",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v3 = {
  "alias": null,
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
                  "value": "ingress"
                },
                {
                  "kind": "Variable",
                  "name": "scopeId",
                  "variableName": "ingressId"
                },
                {
                  "kind": "Literal",
                  "name": "scopeType",
                  "value": "ingress"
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
    "name": "AppAddressAccessTokensTabQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "Ingress",
          "kind": "LinkedField",
          "name": "ingress",
          "plural": false,
          "selections": [
            (v2/*: any*/)
          ],
          "storageKey": null
        },
        "to": "RESULT"
      },
      (v3/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressAccessTokensTabQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Ingress",
        "kind": "LinkedField",
        "name": "ingress",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
      (v3/*: any*/)
    ]
  },
  "params": {
    "cacheID": "b636034afbd784d9699ede2ab80d2bb7",
    "id": null,
    "metadata": {},
    "name": "AppAddressAccessTokensTabQuery",
    "operationKind": "query",
    "text": "query AppAddressAccessTokensTabQuery(\n  $ingressId: UUID!\n  $limit: Int!\n  $offset: Int!\n  $orderBy: [IngressAccessTokenOrderBy!]\n) {\n  ingress(id: $ingressId) {\n    accessTokens(limit: $limit, offset: $offset, orderBy: $orderBy) {\n      totalCount\n      items {\n        fieldId\n        expiresAt\n        createdAt\n      }\n    }\n    id\n  }\n  myHeldPermissions(input: {items: [{scopeType: \"ingress\", scopeId: $ingressId, entityType: \"ingress\"}]}) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "caa62ddd325a1e2b0737f71460ac0ad7";

export default node;
