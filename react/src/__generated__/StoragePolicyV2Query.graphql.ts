/**
 * @generated SignedSource<<9dd4afd998a21ce869c7230a22f16a63>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
export type AdminStoragePolicyFilter = {
  AND?: ReadonlyArray<AdminStoragePolicyFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminStoragePolicyFilter> | null | undefined;
  OR?: ReadonlyArray<AdminStoragePolicyFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type StringFilter = {
  contains?: string | null | undefined;
  endsWith?: string | null | undefined;
  equals?: string | null | undefined;
  iContains?: string | null | undefined;
  iEndsWith?: string | null | undefined;
  iEquals?: string | null | undefined;
  iIn?: ReadonlyArray<string> | null | undefined;
  iNotContains?: string | null | undefined;
  iNotEndsWith?: string | null | undefined;
  iNotEquals?: string | null | undefined;
  iNotIn?: ReadonlyArray<string> | null | undefined;
  iNotStartsWith?: string | null | undefined;
  iStartsWith?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notContains?: string | null | undefined;
  notEndsWith?: string | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
  notStartsWith?: string | null | undefined;
  startsWith?: string | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type EntityLabelRelationFilter = {
  every?: EntityLabelFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: EntityLabelFilter | null | undefined;
  some?: EntityLabelFilter | null | undefined;
};
export type EntityLabelFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  value?: StringFilter | null | undefined;
};
export type StoragePolicyOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
};
export type StoragePolicyV2Query$variables = {
  filter?: AdminStoragePolicyFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<StoragePolicyOrderBy> | null | undefined;
};
export type StoragePolicyV2Query$data = {
  readonly adminStoragePolicies: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly entityId: string;
      readonly id: string;
      readonly maxQuotaScopeSize: number | null | undefined;
      readonly maxVfolderCount: number | null | undefined;
      readonly name: string;
      readonly permissions: ReadonlyArray<StorageVolumePermission>;
      readonly " $fragmentSpreads": FragmentRefs<"BAIStoragePolicyV2TableFragment" | "StoragePolicyV2SettingModalFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type StoragePolicyV2Query = {
  response: StoragePolicyV2Query$data;
  variables: StoragePolicyV2Query$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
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
  "name": "orderBy"
},
v4 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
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
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxVfolderCount",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxQuotaScopeSize",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "permissions",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
};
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
    "name": "StoragePolicyV2Query",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "StoragePolicyPage",
        "kind": "LinkedField",
        "name": "adminStoragePolicies",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIStoragePolicyV2TableFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "StoragePolicyV2SettingModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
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
    "name": "StoragePolicyV2Query",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "StoragePolicyPage",
        "kind": "LinkedField",
        "name": "adminStoragePolicies",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "02d074da0f5e72ec34e6f088114316ac",
    "id": null,
    "metadata": {},
    "name": "StoragePolicyV2Query",
    "operationKind": "query",
    "text": "query StoragePolicyV2Query(\n  $filter: AdminStoragePolicyFilter\n  $orderBy: [StoragePolicyOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  adminStoragePolicies(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      maxVfolderCount\n      maxQuotaScopeSize\n      permissions\n      createdAt\n      ...BAIStoragePolicyV2TableFragment\n      ...StoragePolicyV2SettingModalFragment\n    }\n  }\n}\n\nfragment BAIStoragePolicyV2TableFragment on StoragePolicy {\n  id\n  entityId\n  name\n  createdAt\n  maxVfolderCount\n  maxQuotaScopeSize\n  permissions\n}\n\nfragment StoragePolicyV2SettingModalFragment on StoragePolicy {\n  id\n  entityId\n  name\n  maxVfolderCount\n  maxQuotaScopeSize\n  permissions\n}\n"
  }
};
})();

(node as any).hash = "5fee84c63d5e8c9108c691794e211740";

export default node;
