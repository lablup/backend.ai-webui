/**
 * @generated SignedSource<<97512d58647b1d5b2f924a1670226c9b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminArtifactStorageFilter = {
  AND?: ReadonlyArray<AdminArtifactStorageFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminArtifactStorageFilter> | null | undefined;
  OR?: ReadonlyArray<AdminArtifactStorageFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  credentialId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  isDefault?: boolean | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  namespaces?: StorageNamespaceRelationFilter | null | undefined;
  settings?: unknown | null | undefined;
  storageProxyName?: StringFilter | null | undefined;
  type?: StringFilter | null | undefined;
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
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type StorageNamespaceRelationFilter = {
  every?: StorageNamespaceFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: StorageNamespaceFilter | null | undefined;
  some?: StorageNamespaceFilter | null | undefined;
};
export type StorageNamespaceFilter = {
  artifactStorageId?: UUIDFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  namespace?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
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
export type ArtifactStorageOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
  type?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type BAIObjectStorageSelectQuery$variables = {
  filter?: AdminArtifactStorageFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<ArtifactStorageOrderBy> | null | undefined;
};
export type BAIObjectStorageSelectQuery$data = {
  readonly adminArtifactStorages: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
    readonly totalCount: number;
  };
};
export type BAIObjectStorageSelectQuery = {
  response: BAIObjectStorageSelectQuery$data;
  variables: BAIObjectStorageSelectQuery$variables;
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
    "concreteType": "ArtifactStoragePage",
    "kind": "LinkedField",
    "name": "adminArtifactStorages",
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
        "concreteType": "ArtifactStorage",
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
    "name": "BAIObjectStorageSelectQuery",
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
    "name": "BAIObjectStorageSelectQuery",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "76d32191566f9d05882bdd06b58cf4ca",
    "id": null,
    "metadata": {},
    "name": "BAIObjectStorageSelectQuery",
    "operationKind": "query",
    "text": "query BAIObjectStorageSelectQuery(\n  $offset: Int!\n  $limit: Int!\n  $filter: AdminArtifactStorageFilter\n  $orderBy: [ArtifactStorageOrderBy!]\n) {\n  adminArtifactStorages(offset: $offset, limit: $limit, filter: $filter, orderBy: $orderBy) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9aaad680188b45888f38519549e3ced0";

export default node;
