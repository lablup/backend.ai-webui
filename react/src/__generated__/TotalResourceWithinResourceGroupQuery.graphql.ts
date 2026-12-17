/**
 * @generated SignedSource<<aea826f969ac53046c43af8896431af3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type TotalResourceWithinResourceGroupQuery$variables = {
  projectId: string;
  resourceGroupId: string;
  skip: boolean;
};
export type TotalResourceWithinResourceGroupQuery$data = {
  readonly effectiveResourceLimits?: Result<{
    readonly breakdown: {
      readonly resourceGroup: {
        readonly capacity: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
        readonly used: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      } | null | undefined;
    };
  }, unknown>;
};
export type TotalResourceWithinResourceGroupQuery = {
  response: TotalResourceWithinResourceGroupQuery$data;
  variables: TotalResourceWithinResourceGroupQuery$variables;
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
      "concreteType": "EffectiveResourceLimitsBreakdown",
      "kind": "LinkedField",
      "name": "breakdown",
      "plural": false,
      "selections": [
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
    "name": "TotalResourceWithinResourceGroupQuery",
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
    "name": "TotalResourceWithinResourceGroupQuery",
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
    "cacheID": "c6c0132de287a0eaab61cd8145939aee",
    "id": null,
    "metadata": {},
    "name": "TotalResourceWithinResourceGroupQuery",
    "operationKind": "query",
    "text": "query TotalResourceWithinResourceGroupQuery(\n  $projectId: UUID!\n  $resourceGroupId: UUID!\n  $skip: Boolean!\n) {\n  effectiveResourceLimits(input: {projectId: $projectId, resourceGroupId: $resourceGroupId}) @skip(if: $skip) {\n    breakdown {\n      resourceGroup {\n        capacity {\n          slotName\n          quantity\n        }\n        used {\n          slotName\n          quantity\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "092cb5726032ba6a337fe03ce5735310";

export default node;
