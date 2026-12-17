/**
 * @generated SignedSource<<a21b6e3059ac6f8f76fc132a222a608b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ResourceAllocationPanelQuery$variables = {
  projectId: string;
  resourceGroupId: string;
};
export type ResourceAllocationPanelQuery$data = {
  readonly effectiveResourceLimits: Result<{
    readonly breakdown: {
      readonly domain: {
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
        readonly limits: ReadonlyArray<{
          readonly quantity: string | null | undefined;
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
export type ResourceAllocationPanelQuery = {
  response: ResourceAllocationPanelQuery$data;
  variables: ResourceAllocationPanelQuery$variables;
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
v2 = [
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
          "name": "project",
          "plural": false,
          "selections": (v2/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ScopeResourceUsage",
          "kind": "LinkedField",
          "name": "domain",
          "plural": false,
          "selections": (v2/*: any*/),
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
    "name": "ResourceAllocationPanelQuery",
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
    "name": "ResourceAllocationPanelQuery",
    "selections": [
      (v3/*: any*/)
    ]
  },
  "params": {
    "cacheID": "2e98b8284d1ad224b16626695863a1b8",
    "id": null,
    "metadata": {},
    "name": "ResourceAllocationPanelQuery",
    "operationKind": "query",
    "text": "query ResourceAllocationPanelQuery(\n  $projectId: UUID!\n  $resourceGroupId: UUID!\n) {\n  effectiveResourceLimits(input: {projectId: $projectId, resourceGroupId: $resourceGroupId}) {\n    breakdown {\n      project {\n        limits {\n          slotName\n          quantity\n        }\n        used {\n          slotName\n          quantity\n        }\n      }\n      domain {\n        limits {\n          slotName\n          quantity\n        }\n        used {\n          slotName\n          quantity\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f22e4822194d9aa4be7f2b89d4cc490c";

export default node;
