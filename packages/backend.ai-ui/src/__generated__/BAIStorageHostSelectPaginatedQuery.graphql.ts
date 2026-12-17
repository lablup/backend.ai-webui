/**
 * @generated SignedSource<<3fd6886237140a779be7c91112086b72>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type StorageVolumeState = "DELETED" | "READY" | "%future added value";
export type AdminStorageVolumeFilter = {
  AND?: ReadonlyArray<AdminStorageVolumeFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminStorageVolumeFilter> | null | undefined;
  OR?: ReadonlyArray<AdminStorageVolumeFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  deletedAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  state?: StorageVolumeStateEnumFilter | null | undefined;
  storageBackendId?: UUIDFilter | null | undefined;
  storageGroupId?: UUIDFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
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
export type StorageVolumeStateEnumFilter = {
  equals?: StorageVolumeState | null | undefined;
  in?: ReadonlyArray<StorageVolumeState> | null | undefined;
  notEquals?: StorageVolumeState | null | undefined;
  notIn?: ReadonlyArray<StorageVolumeState> | null | undefined;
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
export type StorageVolumeOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  deletedAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type BAIStorageHostSelectPaginatedQuery$variables = {
  filter?: AdminStorageVolumeFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<StorageVolumeOrderBy> | null | undefined;
};
export type BAIStorageHostSelectPaginatedQuery$data = {
  readonly adminStorageVolumes: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
    readonly totalCount: number;
  };
};
export type BAIStorageHostSelectPaginatedQuery = {
  response: BAIStorageHostSelectPaginatedQuery$data;
  variables: BAIStorageHostSelectPaginatedQuery$variables;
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
    "alias": null,
    "args": [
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
    "concreteType": "StorageVolumePage",
    "kind": "LinkedField",
    "name": "adminStorageVolumes",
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
        "concreteType": "StorageVolume",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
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
            "name": "name",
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIStorageHostSelectPaginatedQuery",
    "selections": (v4/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIStorageHostSelectPaginatedQuery",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "ec9cd0d7c566af884333617072bd29e6",
    "id": null,
    "metadata": {},
    "name": "BAIStorageHostSelectPaginatedQuery",
    "operationKind": "query",
    "text": "query BAIStorageHostSelectPaginatedQuery(\n  $offset: Int!\n  $limit: Int!\n  $filter: AdminStorageVolumeFilter\n  $orderBy: [StorageVolumeOrderBy!]\n) {\n  adminStorageVolumes(offset: $offset, limit: $limit, filter: $filter, orderBy: $orderBy) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c7e0c8d232a93d5f39d126a401a95672";

export default node;
