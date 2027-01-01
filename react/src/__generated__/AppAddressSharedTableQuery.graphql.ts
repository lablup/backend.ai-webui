/**
 * @generated SignedSource<<75d955980f044c4099a970d23bcefd04>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type EntityShareScope = {
  recipientProjectIds?: ReadonlyArray<string> | null | undefined;
  recipientUserIds?: ReadonlyArray<string> | null | undefined;
  sharerUserIds?: ReadonlyArray<string> | null | undefined;
  targets?: ReadonlyArray<EntityShareTargetInput> | null | undefined;
};
export type EntityShareTargetInput = {
  entityId: string;
  entityType: string;
};
export type AppAddressSharedTableQuery$variables = {
  isPersonal: boolean;
  limit: number;
  offset: number;
  scope: EntityShareScope;
};
export type AppAddressSharedTableQuery$data = {
  readonly myEntityShares?: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"AppAddressSharedTable_shares">;
    }>;
    readonly totalCount: number;
  };
  readonly scopedEntityShares?: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"AppAddressSharedTable_shares">;
    }>;
    readonly totalCount: number;
  };
};
export type AppAddressSharedTableQuery = {
  response: AppAddressSharedTableQuery$data;
  variables: AppAddressSharedTableQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isPersonal"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v4 = {
  "kind": "Literal",
  "name": "filter",
  "value": {
    "status": {
      "equals": "ACCEPTED"
    },
    "targetEntityType": {
      "equals": "ingress"
    }
  }
},
v5 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v6 = {
  "kind": "Variable",
  "name": "offset",
  "variableName": "offset"
},
v7 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "createdAt": "DESC"
    }
  ]
},
v8 = [
  (v4/*: any*/),
  (v5/*: any*/),
  (v6/*: any*/),
  (v7/*: any*/),
  {
    "kind": "Literal",
    "name": "sides",
    "value": [
      "RECIPIENT"
    ]
  }
],
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v10 = [
  (v9/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "EntityShare",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "AppAddressSharedTable_shares"
      }
    ],
    "storageKey": null
  }
],
v11 = [
  (v4/*: any*/),
  (v5/*: any*/),
  (v6/*: any*/),
  (v7/*: any*/),
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupPurpose",
  "storageKey": null
},
v14 = [
  (v9/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "EntityShare",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "entityId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "targetName",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "permissions",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "sharer",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "email",
            "storageKey": null
          },
          (v12/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": null,
        "kind": "LinkedField",
        "name": "targetEntity",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressFrontend",
                "kind": "LinkedField",
                "name": "frontends",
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
                    "name": "url",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "state",
                    "storageKey": null
                  },
                  (v13/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "IngressFrontendPreviousAddress",
                    "kind": "LinkedField",
                    "name": "previousAddress",
                    "plural": false,
                    "selections": [
                      (v13/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "type": "Ingress",
            "abstractKey": null
          },
          (v12/*: any*/)
        ],
        "storageKey": null
      },
      (v12/*: any*/)
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressSharedTableQuery",
    "selections": [
      {
        "condition": "isPersonal",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v8/*: any*/),
            "concreteType": "EntitySharePage",
            "kind": "LinkedField",
            "name": "myEntityShares",
            "plural": false,
            "selections": (v10/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isPersonal",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v11/*: any*/),
            "concreteType": "EntitySharePage",
            "kind": "LinkedField",
            "name": "scopedEntityShares",
            "plural": false,
            "selections": (v10/*: any*/),
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "AppAddressSharedTableQuery",
    "selections": [
      {
        "condition": "isPersonal",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v8/*: any*/),
            "concreteType": "EntitySharePage",
            "kind": "LinkedField",
            "name": "myEntityShares",
            "plural": false,
            "selections": (v14/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isPersonal",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v11/*: any*/),
            "concreteType": "EntitySharePage",
            "kind": "LinkedField",
            "name": "scopedEntityShares",
            "plural": false,
            "selections": (v14/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "568addd7440634f06c041ded2fda6bdf",
    "id": null,
    "metadata": {},
    "name": "AppAddressSharedTableQuery",
    "operationKind": "query",
    "text": "query AppAddressSharedTableQuery(\n  $isPersonal: Boolean!\n  $scope: EntityShareScope!\n  $limit: Int!\n  $offset: Int!\n) {\n  myEntityShares(sides: [RECIPIENT], filter: {targetEntityType: {equals: \"ingress\"}, status: {equals: ACCEPTED}}, orderBy: [{createdAt: DESC}], limit: $limit, offset: $offset) @include(if: $isPersonal) {\n    totalCount\n    items {\n      ...AppAddressSharedTable_shares\n      id\n    }\n  }\n  scopedEntityShares(scope: $scope, filter: {targetEntityType: {equals: \"ingress\"}, status: {equals: ACCEPTED}}, orderBy: [{createdAt: DESC}], limit: $limit, offset: $offset) @skip(if: $isPersonal) {\n    totalCount\n    items {\n      ...AppAddressSharedTable_shares\n      id\n    }\n  }\n}\n\nfragment AppAddressSharedTable_shares on EntityShare {\n  entityId\n  targetName\n  permissions\n  sharer {\n    email\n    id\n  }\n  targetEntity {\n    __typename\n    ... on Ingress {\n      frontends {\n        fieldId\n        url\n        state\n        ingressGatewayGroupPurpose\n        previousAddress {\n          ingressGatewayGroupPurpose\n        }\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "3749e631003585c0673f661087b1fbfd";

export default node;
