/**
 * @generated SignedSource<<0c54ed636bc07a44c534afc119affd45>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type IngressGatewayGroupFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  isDefault?: boolean | null | undefined;
  name?: StringFilter | null | undefined;
  purpose?: IngressGatewayGroupPurposeEnumFilter | null | undefined;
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
export type IngressGatewayGroupPurposeEnumFilter = {
  equals?: IngressGatewayGroupPurpose | null | undefined;
  in?: ReadonlyArray<IngressGatewayGroupPurpose> | null | undefined;
  notEquals?: IngressGatewayGroupPurpose | null | undefined;
  notIn?: ReadonlyArray<IngressGatewayGroupPurpose> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type IngressGatewayGroupSelectQuery$variables = {
  filter?: IngressGatewayGroupFilter | null | undefined;
  limit: number;
  offset: number;
  projectId: string;
};
export type IngressGatewayGroupSelectQuery$data = {
  readonly project: {
    readonly usableIngressGatewayGroups: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly httpsPorts: ReadonlyArray<number>;
        readonly id: string;
        readonly name: string;
        readonly network: IngressGatewayGroupNetwork;
        readonly purpose: IngressGatewayGroupPurpose;
        readonly wildcardDomain: string | null | undefined;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type IngressGatewayGroupSelectQuery = {
  response: IngressGatewayGroupSelectQuery$data;
  variables: IngressGatewayGroupSelectQuery$variables;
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
  "name": "projectId"
},
v4 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = {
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
      "kind": "Literal",
      "name": "orderBy",
      "value": [
        {
          "name": "ASC"
        }
      ]
    }
  ],
  "concreteType": "IngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "usableIngressGatewayGroups",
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
      "concreteType": "IngressGatewayGroup",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v5/*: any*/),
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
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "purpose",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "network",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "wildcardDomain",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "httpsPorts",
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGatewayGroupSelectQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v6/*: any*/)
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
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "IngressGatewayGroupSelectQuery",
    "selections": [
      {
        "alias": null,
        "args": (v4/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          (v5/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "74b45afc8a50e7edd99ebbb0aea977ef",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupSelectQuery",
    "operationKind": "query",
    "text": "query IngressGatewayGroupSelectQuery(\n  $projectId: UUID!\n  $limit: Int!\n  $offset: Int!\n  $filter: IngressGatewayGroupFilter\n) {\n  project(id: $projectId) {\n    usableIngressGatewayGroups(limit: $limit, offset: $offset, filter: $filter, orderBy: [{name: ASC}]) {\n      totalCount\n      items {\n        id\n        entityId\n        name\n        purpose\n        network\n        wildcardDomain\n        httpsPorts\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "25c4eb359d3fcb390dba554dd8bea3af";

export default node;
