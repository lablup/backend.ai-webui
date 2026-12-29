/**
 * @generated SignedSource<<88006800d9d55f867d4543ccc4f0ec5e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type DefaultForUnspecified = "LIMITED" | "UNLIMITED" | "%future added value";
export type ResourceAllocationPanelDomainQuery$variables = {
  domainId: string;
};
export type ResourceAllocationPanelDomainQuery$data = {
  readonly allAllocations: Result<ReadonlyArray<{
    readonly error: string | null | undefined;
    readonly groups: ReadonlyArray<{
      readonly key: {
        readonly slotName: string | null | undefined;
      };
      readonly reserved: {
        readonly sum: string | null | undefined;
      };
      readonly used: {
        readonly sum: string | null | undefined;
      };
    }>;
  }>, unknown>;
  readonly domain: Result<{
    readonly resourcePolicy: {
      readonly defaultForUnspecified: DefaultForUnspecified;
      readonly totalResourceSlots: ReadonlyArray<{
        readonly quantity: string | null | undefined;
        readonly slotName: string;
      }>;
    } | null | undefined;
    readonly resourcePolicyId: string | null | undefined;
  } | null | undefined, unknown>;
  readonly freedAllocations: Result<ReadonlyArray<{
    readonly error: string | null | undefined;
    readonly groups: ReadonlyArray<{
      readonly key: {
        readonly slotName: string | null | undefined;
      };
      readonly reserved: {
        readonly sum: string | null | undefined;
      };
      readonly used: {
        readonly sum: string | null | undefined;
      };
    }>;
  }>, unknown>;
};
export type ResourceAllocationPanelDomainQuery = {
  response: ResourceAllocationPanelDomainQuery$data;
  variables: ResourceAllocationPanelDomainQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "domainId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "domainId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "resourcePolicyId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "defaultForUnspecified",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceLimit",
  "kind": "LinkedField",
  "name": "totalResourceSlots",
  "plural": true,
  "selections": [
    (v4/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "quantity",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v6 = {
  "kind": "Literal",
  "name": "groupBy",
  "value": {
    "slotName": {}
  }
},
v7 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v8 = {
  "items": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "domainId",
          "variableName": "domainId"
        }
      ],
      "kind": "ObjectValue",
      "name": "scope.0"
    }
  ],
  "kind": "ListValue",
  "name": "scope"
},
v9 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "sum",
    "storageKey": null
  }
],
v10 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "error",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "concreteType": "ResourceAllocationAggregateGroup",
    "kind": "LinkedField",
    "name": "groups",
    "plural": true,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourceAllocationGroupKey",
        "kind": "LinkedField",
        "name": "key",
        "plural": false,
        "selections": [
          (v4/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "AggregateDecimal",
        "kind": "LinkedField",
        "name": "reserved",
        "plural": false,
        "selections": (v9/*: any*/),
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "AggregateDecimal",
        "kind": "LinkedField",
        "name": "used",
        "plural": false,
        "selections": (v9/*: any*/),
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v11 = {
  "alias": "allAllocations",
  "args": [
    (v6/*: any*/),
    (v7/*: any*/),
    (v8/*: any*/)
  ],
  "concreteType": "ScopedResourceAllocationAggregate",
  "kind": "LinkedField",
  "name": "scopedResourceAllocationAggregates",
  "plural": true,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v12 = {
  "alias": "freedAllocations",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "freedAt": {
          "after": "1970-01-01T00:00:00Z"
        }
      }
    },
    (v6/*: any*/),
    (v7/*: any*/),
    (v8/*: any*/)
  ],
  "concreteType": "ScopedResourceAllocationAggregate",
  "kind": "LinkedField",
  "name": "scopedResourceAllocationAggregates",
  "plural": true,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceAllocationPanelDomainQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "Domain",
          "kind": "LinkedField",
          "name": "domain",
          "plural": false,
          "selections": [
            (v2/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "ResourcePolicy",
              "kind": "LinkedField",
              "name": "resourcePolicy",
              "plural": false,
              "selections": [
                (v3/*: any*/),
                (v5/*: any*/)
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v11/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v12/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceAllocationPanelDomainQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Domain",
        "kind": "LinkedField",
        "name": "domain",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "resourcePolicy",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v5/*: any*/),
              (v13/*: any*/)
            ],
            "storageKey": null
          },
          (v13/*: any*/)
        ],
        "storageKey": null
      },
      (v11/*: any*/),
      (v12/*: any*/)
    ]
  },
  "params": {
    "cacheID": "b607de8ddc3bd00903b7d22a57967bf4",
    "id": null,
    "metadata": {},
    "name": "ResourceAllocationPanelDomainQuery",
    "operationKind": "query",
    "text": "query ResourceAllocationPanelDomainQuery(\n  $domainId: UUID!\n) {\n  domain(id: $domainId) {\n    resourcePolicyId\n    resourcePolicy {\n      defaultForUnspecified\n      totalResourceSlots {\n        slotName\n        quantity\n      }\n      id\n    }\n    id\n  }\n  allAllocations: scopedResourceAllocationAggregates(scope: [{domainId: $domainId}], groupBy: {slotName: {}}, limit: 100) {\n    error\n    groups {\n      key {\n        slotName\n      }\n      reserved {\n        sum\n      }\n      used {\n        sum\n      }\n    }\n  }\n  freedAllocations: scopedResourceAllocationAggregates(scope: [{domainId: $domainId}], filter: {freedAt: {after: \"1970-01-01T00:00:00Z\"}}, groupBy: {slotName: {}}, limit: 100) {\n    error\n    groups {\n      key {\n        slotName\n      }\n      reserved {\n        sum\n      }\n      used {\n        sum\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e1a17352c2255d98a8db2064d191dd82";

export default node;
