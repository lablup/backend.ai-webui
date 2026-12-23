/**
 * @generated SignedSource<<edf3f3550b1867e78990ab9d8adfc5ad>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type ResourceGroupOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
};
export type SchedulingProfileResourceGroupsQuery$variables = {
  id: string;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<ResourceGroupOrderBy> | null | undefined;
};
export type SchedulingProfileResourceGroupsQuery$data = {
  readonly schedulingProfile: {
    readonly resourceGroups: {
      readonly items: ReadonlyArray<{
        readonly allowedSessionTypes: ReadonlyArray<SessionType>;
        readonly id: string;
        readonly isActive: boolean;
        readonly name: string;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type SchedulingProfileResourceGroupsQuery = {
  response: SchedulingProfileResourceGroupsQuery$data;
  variables: SchedulingProfileResourceGroupsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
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
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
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
  "concreteType": "ResourceGroupPage",
  "kind": "LinkedField",
  "name": "resourceGroups",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v2/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "isActive",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "allowedSessionTypes",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalCount",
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
    "name": "SchedulingProfileResourceGroupsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "schedulingProfile",
        "plural": false,
        "selections": [
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulingProfileResourceGroupsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "schedulingProfile",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "5004e299fe4da3e1e4b7d57d4c5200bb",
    "id": null,
    "metadata": {},
    "name": "SchedulingProfileResourceGroupsQuery",
    "operationKind": "query",
    "text": "query SchedulingProfileResourceGroupsQuery(\n  $id: UUID!\n  $limit: Int!\n  $offset: Int!\n  $orderBy: [ResourceGroupOrderBy!]\n) {\n  schedulingProfile(id: $id) {\n    resourceGroups(limit: $limit, offset: $offset, orderBy: $orderBy) {\n      items {\n        id\n        name\n        isActive\n        allowedSessionTypes\n      }\n      totalCount\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "eb06cb696598fa69580cbbaa2de60757";

export default node;
