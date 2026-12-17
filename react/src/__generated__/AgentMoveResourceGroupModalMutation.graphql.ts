/**
 * @generated SignedSource<<776c9173a17f68a976b56565d9217990>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AgentResourceGroupMovePolicy = "RESCHEDULE" | "TERMINATE" | "%future added value";
export type UpdateAgentResourceGroupInput = {
  force?: boolean | null | undefined;
  policy?: AgentResourceGroupMovePolicy | null | undefined;
  resourceGroupId: string;
};
export type AgentMoveResourceGroupModalMutation$variables = {
  id: string;
  input: UpdateAgentResourceGroupInput;
};
export type AgentMoveResourceGroupModalMutation$data = {
  readonly updateAgentResourceGroup: {
    readonly agent: {
      readonly id: string;
      readonly resourceGroup: {
        readonly id: string;
        readonly name: string;
      } | null | undefined;
      readonly resourceGroupId: string;
    };
    readonly conflictingSessionIds: ReadonlyArray<string>;
    readonly terminatingSessionIds: ReadonlyArray<string>;
  };
};
export type AgentMoveResourceGroupModalMutation = {
  response: AgentMoveResourceGroupModalMutation$data;
  variables: AgentMoveResourceGroupModalMutation$variables;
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
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "UpdateAgentResourceGroupPayload",
    "kind": "LinkedField",
    "name": "updateAgentResourceGroup",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Agent",
        "kind": "LinkedField",
        "name": "agent",
        "plural": false,
        "selections": [
          (v1/*: any*/),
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
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "name",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "conflictingSessionIds",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "terminatingSessionIds",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AgentMoveResourceGroupModalMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AgentMoveResourceGroupModalMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "a37d959f9a5f595af16bde0b09bf0b93",
    "id": null,
    "metadata": {},
    "name": "AgentMoveResourceGroupModalMutation",
    "operationKind": "mutation",
    "text": "mutation AgentMoveResourceGroupModalMutation(\n  $id: UUID!\n  $input: UpdateAgentResourceGroupInput!\n) {\n  updateAgentResourceGroup(id: $id, input: $input) {\n    agent {\n      id\n      resourceGroupId\n      resourceGroup {\n        id\n        name\n      }\n    }\n    conflictingSessionIds\n    terminatingSessionIds\n  }\n}\n"
  }
};
})();

(node as any).hash = "675a7601f6e466adefc749521066adf4";

export default node;
