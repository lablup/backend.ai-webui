/**
 * @generated SignedSource<<53e7fcb96f73757facac0e02e048c14c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type IngressFrontendFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  ingressGatewayGroupId?: UUIDFilter | null | undefined;
  ingressGatewayGroupPurpose?: IngressGatewayGroupPurposeEnumFilter | null | undefined;
  port?: IntFilter | null | undefined;
  state?: IngressFrontendStateEnumFilter | null | undefined;
  subdomain?: StringFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type IngressFrontendStateEnumFilter = {
  equals?: IngressFrontendState | null | undefined;
  in?: ReadonlyArray<IngressFrontendState> | null | undefined;
  notEquals?: IngressFrontendState | null | undefined;
  notIn?: ReadonlyArray<IngressFrontendState> | null | undefined;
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
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type IngressGatewayGroupPurposeEnumFilter = {
  equals?: IngressGatewayGroupPurpose | null | undefined;
  in?: ReadonlyArray<IngressGatewayGroupPurpose> | null | undefined;
  notEquals?: IngressGatewayGroupPurpose | null | undefined;
  notIn?: ReadonlyArray<IngressGatewayGroupPurpose> | null | undefined;
};
export type IngressFrontendOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  port?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  subdomain?: OrderDirection | null | undefined;
};
export type AppAddressTableQuery$variables = {
  filter?: IngressFrontendFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressFrontendOrderBy> | null | undefined;
  projectId: string;
};
export type AppAddressTableQuery$data = {
  readonly project: Result<{
    readonly ingressFrontends: {
      readonly items: ReadonlyArray<{
        readonly appName: string | null | undefined;
        readonly entityId: string;
        readonly entityType: string;
        readonly failureReason: string | null | undefined;
        readonly fieldId: string;
        readonly ingressGatewayGroupName: string;
        readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        readonly previousAddress: {
          readonly ingressGatewayGroupName: string;
          readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        } | null | undefined;
        readonly state: IngressFrontendState;
        readonly targetPort: number | null | undefined;
        readonly url: string | null | undefined;
      }>;
      readonly totalCount: number;
    };
    readonly settling: {
      readonly totalCount: number;
    };
  } | null | undefined, unknown>;
};
export type AppAddressTableQuery = {
  response: AppAddressTableQuery$data;
  variables: AppAddressTableQuery$variables;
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
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v5 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupName",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupPurpose",
  "storageKey": null
},
v9 = {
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
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": [
    (v6/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressFrontend",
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
          "name": "entityType",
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
          "name": "appName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "targetPort",
          "storageKey": null
        },
        (v7/*: any*/),
        (v8/*: any*/),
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
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "failureReason",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "IngressFrontendPreviousAddress",
          "kind": "LinkedField",
          "name": "previousAddress",
          "plural": false,
          "selections": [
            (v7/*: any*/),
            (v8/*: any*/)
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v10 = {
  "alias": "settling",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "in": [
            "PENDING",
            "RELEASING"
          ]
        }
      }
    }
  ],
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": [
    (v6/*: any*/)
  ],
  "storageKey": "ingressFrontends(filter:{\"state\":{\"in\":[\"PENDING\",\"RELEASING\"]}})"
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressTableQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v5/*: any*/),
          "concreteType": "Project",
          "kind": "LinkedField",
          "name": "project",
          "plural": false,
          "selections": [
            (v9/*: any*/),
            (v10/*: any*/)
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "AppAddressTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v9/*: any*/),
          (v10/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "e1ca5bf5277fc59fb2f28e5c8818b111",
    "id": null,
    "metadata": {},
    "name": "AppAddressTableQuery",
    "operationKind": "query",
    "text": "query AppAddressTableQuery(\n  $projectId: UUID!\n  $limit: Int!\n  $offset: Int!\n  $filter: IngressFrontendFilter\n  $orderBy: [IngressFrontendOrderBy!]\n) {\n  project(id: $projectId) {\n    ingressFrontends(limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) {\n      totalCount\n      items {\n        fieldId\n        entityType\n        entityId\n        appName\n        targetPort\n        ingressGatewayGroupName\n        ingressGatewayGroupPurpose\n        url\n        state\n        failureReason\n        previousAddress {\n          ingressGatewayGroupName\n          ingressGatewayGroupPurpose\n        }\n      }\n    }\n    settling: ingressFrontends(filter: {state: {in: [PENDING, RELEASING]}}) {\n      totalCount\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "2ab880b5c7903e29efada1a638d6bf72";

export default node;
