/**
 * @generated SignedSource<<e31a1a4cb6b3d7e2efd800a360b6dbf0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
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
export type InviteFolderSettingModalQuery$variables = {
  scope: EntityShareScope;
  vfolderId: string;
};
export type InviteFolderSettingModalQuery$data = {
  readonly scopedEntityShares: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly permissions: ReadonlyArray<PermissionBit>;
      readonly recipientEmail: string | null | undefined;
      readonly recipientEntity: {
        readonly __typename: "Project";
        readonly name: string;
      } | {
        readonly __typename: "User";
        readonly email: string;
        readonly entityId: string;
      } | {
        // This will never be '%other', but we need some
        // value in case none of the concrete values match.
        readonly __typename: "%other";
      } | null | undefined;
      readonly recipientEntityId: string | null | undefined;
      readonly recipientEntityType: string | null | undefined;
      readonly status: EntityShareStatus;
    }>;
  };
  readonly vfolder: {
    readonly id: string;
    readonly mountPolicies: {
      readonly items: ReadonlyArray<{
        readonly permission: VFolderMountPermission;
        readonly userId: string;
      }>;
    };
  } | null | undefined;
};
export type InviteFolderSettingModalQuery = {
  response: InviteFolderSettingModalQuery$data;
  variables: InviteFolderSettingModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderId"
},
v2 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v3 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "status": {
        "in": [
          "PENDING",
          "ACCEPTED"
        ]
      }
    }
  },
  (v2/*: any*/),
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "recipientEntityType",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "recipientEntityId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "recipientEmail",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "permissions",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
},
v12 = {
  "kind": "InlineFragment",
  "selections": [
    (v5/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "email",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
},
v13 = {
  "kind": "InlineFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "type": "Project",
  "abstractKey": null
},
v14 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "vfolderId"
    }
  ],
  "concreteType": "VFolder",
  "kind": "LinkedField",
  "name": "vfolder",
  "plural": false,
  "selections": [
    (v4/*: any*/),
    {
      "alias": null,
      "args": [
        (v2/*: any*/)
      ],
      "concreteType": "VFolderMountPolicyPage",
      "kind": "LinkedField",
      "name": "mountPolicies",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "VFolderMountPolicy",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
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
              "name": "permission",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "mountPolicies(limit:100)"
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "InviteFolderSettingModalQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "EntitySharePage",
        "kind": "LinkedField",
        "name": "scopedEntityShares",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "EntityShare",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              {
                "kind": "CatchField",
                "field": {
                  "alias": null,
                  "args": null,
                  "concreteType": null,
                  "kind": "LinkedField",
                  "name": "recipientEntity",
                  "plural": false,
                  "selections": [
                    (v11/*: any*/),
                    (v12/*: any*/),
                    (v13/*: any*/)
                  ],
                  "storageKey": null
                },
                "to": "NULL"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v14/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "InviteFolderSettingModalQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "EntitySharePage",
        "kind": "LinkedField",
        "name": "scopedEntityShares",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "EntityShare",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": null,
                "kind": "LinkedField",
                "name": "recipientEntity",
                "plural": false,
                "selections": [
                  (v11/*: any*/),
                  (v12/*: any*/),
                  (v13/*: any*/),
                  (v4/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      (v14/*: any*/)
    ]
  },
  "params": {
    "cacheID": "6caff1279b0a6ff05e6fc923dde35a59",
    "id": null,
    "metadata": {},
    "name": "InviteFolderSettingModalQuery",
    "operationKind": "query",
    "text": "query InviteFolderSettingModalQuery(\n  $vfolderId: UUID!\n  $scope: EntityShareScope!\n) {\n  scopedEntityShares(scope: $scope, filter: {status: {in: [PENDING, ACCEPTED]}}, limit: 100) {\n    items {\n      id\n      entityId\n      recipientEntityType\n      recipientEntityId\n      recipientEmail\n      status\n      permissions\n      recipientEntity {\n        __typename\n        ... on User {\n          entityId\n          email\n        }\n        ... on Project {\n          name\n        }\n        id\n      }\n    }\n  }\n  vfolder(id: $vfolderId) {\n    id\n    mountPolicies(limit: 100) {\n      items {\n        userId\n        permission\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "966dcdb9c68eb3881748bdcb21d8051e";

export default node;
