/**
 * @generated SignedSource<<3bf4b649bfd36797034a577c9b0c2891>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type MyTotalResourceStatisticsQuery$variables = {
  projectId: string;
  resourceGroupId: string;
  skip: boolean;
};
export type MyTotalResourceStatisticsQuery$data = {
  readonly effectiveResourceLimits?: Result<{
    readonly assignable: ReadonlyArray<{
      readonly quantity: string | null | undefined;
      readonly slotName: string;
    }>;
    readonly breakdown: {
      readonly resourceGroup: {
        readonly capacity: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      } | null | undefined;
      readonly user: {
        readonly used: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      };
    };
  }, unknown>;
};
export type MyTotalResourceStatisticsQuery = {
  response: MyTotalResourceStatisticsQuery$data;
  variables: MyTotalResourceStatisticsQuery$variables;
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
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceLimit",
      "kind": "LinkedField",
      "name": "assignable",
      "plural": true,
      "selections": (v1/*: any*/),
      "storageKey": null
    },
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
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "ResourceSlotQuantity",
              "kind": "LinkedField",
              "name": "used",
              "plural": true,
              "selections": (v1/*: any*/),
              "storageKey": null
            }
          ],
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
    "name": "MyTotalResourceStatisticsQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v2/*: any*/),
            "to": "RESULT"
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
    "name": "MyTotalResourceStatisticsQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          (v2/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "7c036bc02a89c8535b3f351123406bf8",
    "id": null,
    "metadata": {},
    "name": "MyTotalResourceStatisticsQuery",
    "operationKind": "query",
    "text": "query MyTotalResourceStatisticsQuery(\n  $projectId: UUID!\n  $resourceGroupId: UUID!\n  $skip: Boolean!\n) {\n  effectiveResourceLimits(input: {projectId: $projectId, resourceGroupId: $resourceGroupId}) @skip(if: $skip) {\n    assignable {\n      slotName\n      quantity\n    }\n    breakdown {\n      user {\n        used {\n          slotName\n          quantity\n        }\n      }\n      resourceGroup {\n        capacity {\n          slotName\n          quantity\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5639784f41d4b13bfd125f9c81d9279a";

export default node;
