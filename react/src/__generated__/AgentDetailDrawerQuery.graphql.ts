/**
 * @generated SignedSource<<47a85b666b6290a0677f68d4b9ef5f28>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AgentDetailDrawerQuery$variables = {
  id: string;
};
export type AgentDetailDrawerQuery$data = {
  readonly agent: {
    readonly " $fragmentSpreads": FragmentRefs<"AgentDetailDrawerContentFragment">;
  } | null | undefined;
  readonly statusHistories: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
    }>;
  };
};
export type AgentDetailDrawerQuery = {
  response: AgentDetailDrawerQuery$data;
  variables: AgentDetailDrawerQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = {
  "kind": "Variable",
  "name": "id",
  "variableName": "id"
},
v2 = [
  (v1/*: any*/)
],
v3 = {
  "alias": "statusHistories",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "category": {
          "equals": "OBSERVED_STATE"
        }
      }
    },
    {
      "kind": "Literal",
      "name": "limit",
      "value": 1
    },
    {
      "fields": [
        (v1/*: any*/),
        {
          "kind": "Literal",
          "name": "type",
          "value": "agent"
        }
      ],
      "kind": "ObjectValue",
      "name": "target"
    }
  ],
  "concreteType": "TransitionHistoryPage",
  "kind": "LinkedField",
  "name": "scopedTransitionHistories",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "TransitionHistory",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "createdAt",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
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
    "name": "AgentDetailDrawerQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "Agent",
        "kind": "LinkedField",
        "name": "agent",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "AgentDetailDrawerContentFragment"
          }
        ],
        "storageKey": null
      },
      (v3/*: any*/)
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AgentDetailDrawerQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "Agent",
        "kind": "LinkedField",
        "name": "agent",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          (v4/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "addr",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "status",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "schedulable",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "firstContactAt",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "region",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resourceGroupId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "version",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "AgentComputePlugin",
            "kind": "LinkedField",
            "name": "computePlugins",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "pluginName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "value",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "AgentResource",
            "kind": "LinkedField",
            "name": "resources",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "slotName",
                "storageKey": null
              },
              (v5/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "capacity",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "used",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "reserved",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v5/*: any*/)
        ],
        "storageKey": null
      },
      (v3/*: any*/)
    ]
  },
  "params": {
    "cacheID": "4b1a7189754292b998e43b94195815fd",
    "id": null,
    "metadata": {},
    "name": "AgentDetailDrawerQuery",
    "operationKind": "query",
    "text": "query AgentDetailDrawerQuery(\n  $id: UUID!\n) {\n  agent(id: $id) {\n    ...AgentDetailDrawerContentFragment\n    id\n  }\n  statusHistories: scopedTransitionHistories(target: {type: \"agent\", id: $id}, filter: {category: {equals: OBSERVED_STATE}}, limit: 1) {\n    items {\n      createdAt\n    }\n  }\n}\n\nfragment AgentActionButtonsFragment on Agent {\n  ...AgentSettingModalFragment\n  ...AgentMoveResourceGroupModalFragment\n}\n\nfragment AgentComputePluginsFragment on Agent {\n  computePlugins {\n    pluginName\n    value\n  }\n  resources {\n    slotName\n    id\n  }\n}\n\nfragment AgentDetailDrawerContentFragment on Agent {\n  entityId\n  name\n  addr\n  status\n  schedulable\n  firstContactAt\n  region\n  resourceGroupId\n  resourceGroup {\n    name\n    id\n  }\n  ...AgentStatusBadgeFragment\n  ...AgentComputePluginsFragment\n  ...AgentResourcesFragment\n  ...AgentActionButtonsFragment\n}\n\nfragment AgentMoveResourceGroupModalFragment on Agent {\n  entityId\n  name\n  resourceGroupId\n}\n\nfragment AgentResourcesFragment on Agent {\n  resources {\n    slotName\n    capacity\n    used\n    reserved\n    id\n  }\n}\n\nfragment AgentSettingModalFragment on Agent {\n  entityId\n  schedulable\n}\n\nfragment AgentStatusBadgeFragment on Agent {\n  status\n  version\n}\n"
  }
};
})();

(node as any).hash = "1d486653f3b3aefa741a5c0ce49dbd56";

export default node;
