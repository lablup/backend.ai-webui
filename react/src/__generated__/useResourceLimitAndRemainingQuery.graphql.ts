/**
 * @generated SignedSource<<c0dcbcd8713e3a739c7d69642e664e5c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useResourceLimitAndRemainingQuery$variables = {
  projectId: string;
  resourceGroupId: string;
  skip: boolean;
};
export type useResourceLimitAndRemainingQuery$data = {
  readonly effectiveResourceLimits?: {
    readonly assignable: ReadonlyArray<{
      readonly quantity: string | null | undefined;
      readonly slotName: string;
    }>;
    readonly breakdown: {
      readonly domain: {
        readonly assignable: ReadonlyArray<{
          readonly quantity: string | null | undefined;
          readonly slotName: string;
        }>;
        readonly limits: ReadonlyArray<{
          readonly quantity: string | null | undefined;
          readonly slotName: string;
        }>;
        readonly used: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      };
      readonly project: {
        readonly assignable: ReadonlyArray<{
          readonly quantity: string | null | undefined;
          readonly slotName: string;
        }>;
        readonly limits: ReadonlyArray<{
          readonly quantity: string | null | undefined;
          readonly slotName: string;
        }>;
        readonly used: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      } | null | undefined;
      readonly resourceGroup: {
        readonly capacity: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
        readonly free: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
        readonly maxPerNode: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
        readonly used: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      } | null | undefined;
      readonly user: {
        readonly assignable: ReadonlyArray<{
          readonly quantity: string | null | undefined;
          readonly slotName: string;
        }>;
        readonly limits: ReadonlyArray<{
          readonly quantity: string | null | undefined;
          readonly slotName: string;
        }>;
        readonly used: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      };
    };
  } | null | undefined;
};
export type useResourceLimitAndRemainingQuery = {
  response: useResourceLimitAndRemainingQuery$data;
  variables: useResourceLimitAndRemainingQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "resourceGroupId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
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
v2 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceLimit",
  "kind": "LinkedField",
  "name": "assignable",
  "plural": true,
  "selections": (v1/*: any*/),
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "concreteType": "ResourceSlotQuantity",
  "kind": "LinkedField",
  "name": "used",
  "plural": true,
  "selections": (v1/*: any*/),
  "storageKey": null
},
v4 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "ResourceLimit",
    "kind": "LinkedField",
    "name": "limits",
    "plural": true,
    "selections": (v1/*: any*/),
    "storageKey": null
  },
  (v3/*: any*/),
  (v2/*: any*/)
],
v5 = {
  "alias": null,
  "args": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "projectId",
          "variableName": "projectId"
        },
        {
          "kind": "Variable",
          "name": "resourceGroupId",
          "variableName": "resourceGroupId"
        }
      ],
      "kind": "ObjectValue",
      "name": "input"
    }
  ],
  "concreteType": "EffectiveResourceLimits",
  "kind": "LinkedField",
  "name": "effectiveResourceLimits",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "EffectiveResourceLimitsBreakdown",
      "kind": "LinkedField",
      "name": "breakdown",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "ScopeResourceUsage",
          "kind": "LinkedField",
          "name": "user",
          "plural": false,
          "selections": (v4/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ScopeResourceUsage",
          "kind": "LinkedField",
          "name": "project",
          "plural": false,
          "selections": (v4/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ScopeResourceUsage",
          "kind": "LinkedField",
          "name": "domain",
          "plural": false,
          "selections": (v4/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceGroupUsage",
          "kind": "LinkedField",
          "name": "resourceGroup",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "ResourceSlotQuantity",
              "kind": "LinkedField",
              "name": "capacity",
              "plural": true,
              "selections": (v1/*: any*/),
              "storageKey": null
            },
            (v3/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "ResourceSlotQuantity",
              "kind": "LinkedField",
              "name": "free",
              "plural": true,
              "selections": (v1/*: any*/),
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "ResourceSlotQuantity",
              "kind": "LinkedField",
              "name": "maxPerNode",
              "plural": true,
              "selections": (v1/*: any*/),
              "storageKey": null
            }
          ],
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useResourceLimitAndRemainingQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v5/*: any*/),
            "to": "NULL"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useResourceLimitAndRemainingQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          (v5/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "0c8fcb5cee47138fc17a43ac6e183722",
    "id": null,
    "metadata": {},
    "name": "useResourceLimitAndRemainingQuery",
    "operationKind": "query",
    "text": "query useResourceLimitAndRemainingQuery(\n  $projectId: UUID!\n  $resourceGroupId: UUID!\n  $skip: Boolean!\n) {\n  effectiveResourceLimits(input: {projectId: $projectId, resourceGroupId: $resourceGroupId}) @skip(if: $skip) {\n    assignable {\n      slotName\n      quantity\n    }\n    breakdown {\n      user {\n        limits {\n          slotName\n          quantity\n        }\n        used {\n          slotName\n          quantity\n        }\n        assignable {\n          slotName\n          quantity\n        }\n      }\n      project {\n        limits {\n          slotName\n          quantity\n        }\n        used {\n          slotName\n          quantity\n        }\n        assignable {\n          slotName\n          quantity\n        }\n      }\n      domain {\n        limits {\n          slotName\n          quantity\n        }\n        used {\n          slotName\n          quantity\n        }\n        assignable {\n          slotName\n          quantity\n        }\n      }\n      resourceGroup {\n        capacity {\n          slotName\n          quantity\n        }\n        used {\n          slotName\n          quantity\n        }\n        free {\n          slotName\n          quantity\n        }\n        maxPerNode {\n          slotName\n          quantity\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "7c25dfd34a9a057a5f3a1994992b7c32";

export default node;
