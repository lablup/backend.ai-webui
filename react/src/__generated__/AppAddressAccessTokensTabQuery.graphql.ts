/**
 * @generated SignedSource<<d4100d0a0f070859ea3899990f03c9ce>>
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
  entityId: string;
  hasUser: boolean;
  ingressId: string;
  isDeployment: boolean;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressAccessTokenOrderBy> | null | undefined;
};
export type AppAddressAccessTokensTabQuery$data = {
  readonly deployment?: {
    readonly name: string;
  } | null | undefined;
  readonly ingress: Result<{
    readonly accessTokens: {
      readonly items: ReadonlyArray<{
        readonly createdAt: string;
        readonly expiresAt: string | null | undefined;
        readonly fieldId: string;
        readonly userId: string | null | undefined;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined, unknown>;
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
  readonly session?: {
    readonly name: string;
  } | null | undefined;
};
export type AppAddressAccessTokensTabQuery = {
  response: AppAddressAccessTokensTabQuery$data;
  variables: AppAddressAccessTokensTabQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "entityId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasUser"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "ingressId"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isDeployment"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v7 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "ingressId"
  }
],
v8 = {
  "alias": null,
  "args": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "hasUser",
          "variableName": "hasUser"
        }
      ],
      "kind": "ObjectValue",
      "name": "filter"
    },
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
          "name": "userId",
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
v9 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "entityId"
  }
],
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v11 = [
  (v10/*: any*/)
],
v12 = {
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
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v14 = [
  (v10/*: any*/),
  (v13/*: any*/)
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressAccessTokensTabQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v7/*: any*/),
          "concreteType": "Ingress",
          "kind": "LinkedField",
          "name": "ingress",
          "plural": false,
          "selections": [
            (v8/*: any*/)
          ],
          "storageKey": null
        },
        "to": "RESULT"
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v9/*: any*/),
              "concreteType": "Deployment",
              "kind": "LinkedField",
              "name": "deployment",
              "plural": false,
              "selections": (v11/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v9/*: any*/),
              "concreteType": "Session",
              "kind": "LinkedField",
              "name": "session",
              "plural": false,
              "selections": (v11/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      (v12/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Operation",
    "name": "AppAddressAccessTokensTabQuery",
    "selections": [
      {
        "alias": null,
        "args": (v7/*: any*/),
        "concreteType": "Ingress",
        "kind": "LinkedField",
        "name": "ingress",
        "plural": false,
        "selections": [
          (v8/*: any*/),
          (v13/*: any*/)
        ],
        "storageKey": null
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v9/*: any*/),
            "concreteType": "Deployment",
            "kind": "LinkedField",
            "name": "deployment",
            "plural": false,
            "selections": (v14/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v9/*: any*/),
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "session",
            "plural": false,
            "selections": (v14/*: any*/),
            "storageKey": null
          }
        ]
      },
      (v12/*: any*/)
    ]
  },
  "params": {
    "cacheID": "f76cf94fa3f646520145355487961c07",
    "id": null,
    "metadata": {},
    "name": "AppAddressAccessTokensTabQuery",
    "operationKind": "query",
    "text": "query AppAddressAccessTokensTabQuery(\n  $ingressId: UUID!\n  $entityId: UUID!\n  $isDeployment: Boolean!\n  $hasUser: Boolean!\n  $limit: Int!\n  $offset: Int!\n  $orderBy: [IngressAccessTokenOrderBy!]\n) {\n  ingress(id: $ingressId) {\n    accessTokens(filter: {hasUser: $hasUser}, limit: $limit, offset: $offset, orderBy: $orderBy) {\n      totalCount\n      items {\n        fieldId\n        userId\n        expiresAt\n        createdAt\n      }\n    }\n    id\n  }\n  deployment(id: $entityId) @include(if: $isDeployment) {\n    name\n    id\n  }\n  session(id: $entityId) @skip(if: $isDeployment) {\n    name\n    id\n  }\n  myHeldPermissions(input: {items: [{scopeType: \"ingress\", scopeId: $ingressId, entityType: \"ingress\"}]}) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e57e5ddfa5d9704be1d39a003f2d1684";

export default node;
