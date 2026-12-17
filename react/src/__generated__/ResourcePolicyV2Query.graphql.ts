/**
 * @generated SignedSource<<a705c5ae1b6fc58c9ee019c7841fa050>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DefaultForUnspecified = "LIMITED" | "UNLIMITED" | "%future added value";
export type DomainDesiredState = "PURGED" | "%future added value";
export type DomainState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type ProjectDesiredState = "PURGED" | "%future added value";
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type UserDesiredState = "PURGED" | "%future added value";
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type UserState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type AdminResourcePolicyFilter = {
  AND?: ReadonlyArray<AdminResourcePolicyFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminResourcePolicyFilter> | null | undefined;
  OR?: ReadonlyArray<AdminResourcePolicyFilter> | null | undefined;
  allowSudo?: boolean | null | undefined;
  containerUidMax?: IntFilter | null | undefined;
  containerUidMin?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  domains?: DomainRelationFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  maxConcurrentLogins?: IntFilter | null | undefined;
  maxConcurrentSessions?: IntFilter | null | undefined;
  maxConcurrentSftpSessions?: IntFilter | null | undefined;
  maxContainersPerSession?: IntFilter | null | undefined;
  maxCustomizedImageCount?: IntFilter | null | undefined;
  maxNetworkCount?: IntFilter | null | undefined;
  maxPendingSessionCount?: IntFilter | null | undefined;
  maxSessionCountPerModelSession?: IntFilter | null | undefined;
  maxTier?: IntFilter | null | undefined;
  name?: StringFilter | null | undefined;
  projects?: ProjectRelationFilter | null | undefined;
  users?: UserRelationFilter | null | undefined;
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
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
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
export type UserRelationFilter = {
  every?: UserFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: UserFilter | null | undefined;
  some?: UserFilter | null | undefined;
};
export type UserFilter = {
  containerMainGid?: IntFilter | null | undefined;
  containerUid?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  description?: StringFilter | null | undefined;
  desiredState?: UserDesiredStateEnumFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  email?: StringFilter | null | undefined;
  emailVerified?: boolean | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  fullName?: StringFilter | null | undefined;
  integrationName?: StringFilter | null | undefined;
  isActive?: boolean | null | undefined;
  needPasswordChange?: boolean | null | undefined;
  resourcePolicyId?: UUIDFilter | null | undefined;
  role?: UserRoleEnumFilter | null | undefined;
  sessionProfileId?: UUIDFilter | null | undefined;
  state?: UserStateEnumFilter | null | undefined;
  storagePolicyId?: UUIDFilter | null | undefined;
  storageProfileId?: UUIDFilter | null | undefined;
  totpActivated?: boolean | null | undefined;
  totpActivatedAt?: DateTimeFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  username?: StringFilter | null | undefined;
};
export type UserRoleEnumFilter = {
  equals?: UserRole | null | undefined;
  in?: ReadonlyArray<UserRole> | null | undefined;
  notEquals?: UserRole | null | undefined;
  notIn?: ReadonlyArray<UserRole> | null | undefined;
};
export type UserStateEnumFilter = {
  equals?: UserState | null | undefined;
  in?: ReadonlyArray<UserState> | null | undefined;
  notEquals?: UserState | null | undefined;
  notIn?: ReadonlyArray<UserState> | null | undefined;
};
export type UserDesiredStateEnumFilter = {
  equals?: UserDesiredState | null | undefined;
  in?: ReadonlyArray<UserDesiredState> | null | undefined;
  notEquals?: UserDesiredState | null | undefined;
  notIn?: ReadonlyArray<UserDesiredState> | null | undefined;
};
export type ProjectRelationFilter = {
  every?: ProjectFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ProjectFilter | null | undefined;
  some?: ProjectFilter | null | undefined;
};
export type ProjectFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  description?: StringFilter | null | undefined;
  desiredState?: ProjectDesiredStateEnumFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  integrationName?: StringFilter | null | undefined;
  name?: StringFilter | null | undefined;
  resourcePolicyId?: UUIDFilter | null | undefined;
  sessionProfileId?: UUIDFilter | null | undefined;
  state?: ProjectStateEnumFilter | null | undefined;
  storagePolicyId?: UUIDFilter | null | undefined;
  storageProfileId?: UUIDFilter | null | undefined;
  type?: ProjectTypeEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type ProjectTypeEnumFilter = {
  equals?: ProjectType | null | undefined;
  in?: ReadonlyArray<ProjectType> | null | undefined;
  notEquals?: ProjectType | null | undefined;
  notIn?: ReadonlyArray<ProjectType> | null | undefined;
};
export type ProjectStateEnumFilter = {
  equals?: ProjectState | null | undefined;
  in?: ReadonlyArray<ProjectState> | null | undefined;
  notEquals?: ProjectState | null | undefined;
  notIn?: ReadonlyArray<ProjectState> | null | undefined;
};
export type ProjectDesiredStateEnumFilter = {
  equals?: ProjectDesiredState | null | undefined;
  in?: ReadonlyArray<ProjectDesiredState> | null | undefined;
  notEquals?: ProjectDesiredState | null | undefined;
  notIn?: ReadonlyArray<ProjectDesiredState> | null | undefined;
};
export type DomainRelationFilter = {
  every?: DomainFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: DomainFilter | null | undefined;
  some?: DomainFilter | null | undefined;
};
export type DomainFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  description?: StringFilter | null | undefined;
  desiredState?: DomainDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  name?: StringFilter | null | undefined;
  state?: DomainStateEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type DomainDesiredStateEnumFilter = {
  equals?: DomainDesiredState | null | undefined;
  in?: ReadonlyArray<DomainDesiredState> | null | undefined;
  notEquals?: DomainDesiredState | null | undefined;
  notIn?: ReadonlyArray<DomainDesiredState> | null | undefined;
};
export type DomainStateEnumFilter = {
  equals?: DomainState | null | undefined;
  in?: ReadonlyArray<DomainState> | null | undefined;
  notEquals?: DomainState | null | undefined;
  notIn?: ReadonlyArray<DomainState> | null | undefined;
};
export type ResourcePolicyOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
};
export type ResourcePolicyV2Query$variables = {
  filter?: AdminResourcePolicyFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  orderBy?: ReadonlyArray<ResourcePolicyOrderBy> | null | undefined;
};
export type ResourcePolicyV2Query$data = {
  readonly adminResourcePolicies: {
    readonly items: ReadonlyArray<{
      readonly allowSudo: boolean | null | undefined;
      readonly containerUidMax: number | null | undefined;
      readonly containerUidMin: number | null | undefined;
      readonly createdAt: string;
      readonly defaultForUnspecified: DefaultForUnspecified;
      readonly entityId: string;
      readonly id: string;
      readonly maxConcurrentLogins: number | null | undefined;
      readonly maxConcurrentSessions: number | null | undefined;
      readonly maxConcurrentSftpSessions: number | null | undefined;
      readonly maxContainersPerSession: number | null | undefined;
      readonly maxCustomizedImageCount: number | null | undefined;
      readonly maxNetworkCount: number | null | undefined;
      readonly maxPendingSessionCount: number | null | undefined;
      readonly maxPendingSessionResourceSlots: ReadonlyArray<{
        readonly quantity: string | null | undefined;
        readonly slotName: string;
      }> | null | undefined;
      readonly maxSessionCountPerModelSession: number | null | undefined;
      readonly maxTier: number | null | undefined;
      readonly name: string;
      readonly totalResourceSlots: ReadonlyArray<{
        readonly quantity: string | null | undefined;
        readonly slotName: string;
      }>;
      readonly " $fragmentSpreads": FragmentRefs<"BAIResourcePolicyV2TableFragment" | "ResourcePolicyV2SettingModalFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type ResourcePolicyV2Query = {
  response: ResourcePolicyV2Query$data;
  variables: ResourcePolicyV2Query$variables;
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
  "name": "defaultForUnspecified",
  "storageKey": null
},
v10 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "slotName",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "quantity",
    "storageKey": null
  }
],
v11 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceLimit",
  "kind": "LinkedField",
  "name": "totalResourceSlots",
  "plural": true,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceLimit",
  "kind": "LinkedField",
  "name": "maxPendingSessionResourceSlots",
  "plural": true,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxConcurrentSessions",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxConcurrentSftpSessions",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxContainersPerSession",
  "storageKey": null
},
v16 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxPendingSessionCount",
  "storageKey": null
},
v17 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxTier",
  "storageKey": null
},
v18 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "allowSudo",
  "storageKey": null
},
v19 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "containerUidMin",
  "storageKey": null
},
v20 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "containerUidMax",
  "storageKey": null
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxSessionCountPerModelSession",
  "storageKey": null
},
v22 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxCustomizedImageCount",
  "storageKey": null
},
v23 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxConcurrentLogins",
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxNetworkCount",
  "storageKey": null
},
v25 = {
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
    "name": "ResourcePolicyV2Query",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "ResourcePolicyPage",
        "kind": "LinkedField",
        "name": "adminResourcePolicies",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              (v13/*: any*/),
              (v14/*: any*/),
              (v15/*: any*/),
              (v16/*: any*/),
              (v17/*: any*/),
              (v18/*: any*/),
              (v19/*: any*/),
              (v20/*: any*/),
              (v21/*: any*/),
              (v22/*: any*/),
              (v23/*: any*/),
              (v24/*: any*/),
              (v25/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIResourcePolicyV2TableFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ResourcePolicyV2SettingModalFragment"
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
    "name": "ResourcePolicyV2Query",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "ResourcePolicyPage",
        "kind": "LinkedField",
        "name": "adminResourcePolicies",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v11/*: any*/),
              (v12/*: any*/),
              (v13/*: any*/),
              (v14/*: any*/),
              (v15/*: any*/),
              (v16/*: any*/),
              (v17/*: any*/),
              (v18/*: any*/),
              (v19/*: any*/),
              (v20/*: any*/),
              (v21/*: any*/),
              (v22/*: any*/),
              (v23/*: any*/),
              (v24/*: any*/),
              (v25/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "38aff518a76ececa298551976573ff20",
    "id": null,
    "metadata": {},
    "name": "ResourcePolicyV2Query",
    "operationKind": "query",
    "text": "query ResourcePolicyV2Query(\n  $filter: AdminResourcePolicyFilter\n  $orderBy: [ResourcePolicyOrderBy!]\n  $limit: Int\n  $offset: Int\n) {\n  adminResourcePolicies(filter: $filter, orderBy: $orderBy, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      defaultForUnspecified\n      totalResourceSlots {\n        slotName\n        quantity\n      }\n      maxPendingSessionResourceSlots {\n        slotName\n        quantity\n      }\n      maxConcurrentSessions\n      maxConcurrentSftpSessions\n      maxContainersPerSession\n      maxPendingSessionCount\n      maxTier\n      allowSudo\n      containerUidMin\n      containerUidMax\n      maxSessionCountPerModelSession\n      maxCustomizedImageCount\n      maxConcurrentLogins\n      maxNetworkCount\n      createdAt\n      ...BAIResourcePolicyV2TableFragment\n      ...ResourcePolicyV2SettingModalFragment\n    }\n  }\n}\n\nfragment BAIResourcePolicyV2TableFragment on ResourcePolicy {\n  id\n  entityId\n  name\n  createdAt\n  defaultForUnspecified\n  totalResourceSlots {\n    slotName\n    quantity\n  }\n  maxPendingSessionResourceSlots {\n    slotName\n    quantity\n  }\n  maxConcurrentSessions\n  maxConcurrentSftpSessions\n  maxContainersPerSession\n  maxPendingSessionCount\n  maxTier\n  allowSudo\n  containerUidMin\n  containerUidMax\n  maxSessionCountPerModelSession\n  maxCustomizedImageCount\n  maxConcurrentLogins\n  maxNetworkCount\n}\n\nfragment ResourcePolicyV2SettingModalFragment on ResourcePolicy {\n  id\n  entityId\n  name\n  defaultForUnspecified\n  totalResourceSlots {\n    slotName\n    quantity\n  }\n  maxConcurrentSessions\n  maxConcurrentSftpSessions\n  maxContainersPerSession\n  maxPendingSessionCount\n  maxTier\n  allowSudo\n  containerUidMin\n  containerUidMax\n  maxSessionCountPerModelSession\n  maxCustomizedImageCount\n  maxConcurrentLogins\n  maxNetworkCount\n}\n"
  }
};
})();

(node as any).hash = "896440587433f628abd22610031de5d3";

export default node;
