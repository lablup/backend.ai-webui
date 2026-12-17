/**
 * @generated SignedSource<<da8f089f342eece1b178a0a6867b4198>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type MyResourcesPanelQuery$variables = {
  projectId: string;
  resourceGroupId: string;
};
export type MyResourcesPanelQuery$data = {
  readonly effectiveResourceLimits: Result<{
    readonly breakdown: {
      readonly project: {
        readonly assignable: ReadonlyArray<{
          readonly quantity: string | null | undefined;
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
      } | null | undefined;
      readonly user: {
        readonly assignable: ReadonlyArray<{
          readonly quantity: string | null | undefined;
          readonly slotName: string;
        }>;
        readonly used: ReadonlyArray<{
          readonly quantity: string;
          readonly slotName: string;
        }>;
      };
    };
  }, unknown>;
};
export type MyResourcesPanelQuery = {
  response: MyResourcesPanelQuery$data;
  variables: MyResourcesPanelQuery$variables;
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
            },
            (v2/*: any*/)
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ScopeResourceUsage",
          "kind": "LinkedField",
          "name": "project",
          "plural": false,
          "selections": [
            (v2/*: any*/)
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
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "ResourceSlotQuantity",
              "kind": "LinkedField",
              "name": "free",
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
    "name": "MyResourcesPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v3/*: any*/),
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
    "name": "MyResourcesPanelQuery",
    "selections": [
      (v3/*: any*/)
    ]
  },
  "params": {
    "cacheID": "2166fd13a756188d59c5a3556282e742",
    "id": null,
    "metadata": {},
    "name": "MyResourcesPanelQuery",
    "operationKind": "query",
    "text": "query MyResourcesPanelQuery(\n  $projectId: UUID!\n  $resourceGroupId: UUID!\n) {\n  effectiveResourceLimits(input: {projectId: $projectId, resourceGroupId: $resourceGroupId}) {\n    breakdown {\n      user {\n        used {\n          slotName\n          quantity\n        }\n        assignable {\n          slotName\n          quantity\n        }\n      }\n      project {\n        assignable {\n          slotName\n          quantity\n        }\n      }\n      resourceGroup {\n        capacity {\n          slotName\n          quantity\n        }\n        free {\n          slotName\n          quantity\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fe1661fb9750b785ff09bfbe693e34b2";

export default node;
