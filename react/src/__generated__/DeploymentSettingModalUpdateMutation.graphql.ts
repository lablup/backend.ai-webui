/**
 * @generated SignedSource<<01173f9d04cb6a15179cf1b17e9c1d18>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AgentSelectionPolicy = "PREFERRED" | "STRICT" | "%future added value";
export type UpdateDeploymentInput = {
  agentSelectionPolicy?: AgentSelectionPolicy | null | undefined;
  deployingTimeoutSeconds?: number | null | undefined;
  name?: string | null | undefined;
  openToPublic?: boolean | null | undefined;
  replicaCount?: number | null | undefined;
  revisionHistoryLimit?: number | null | undefined;
  strategy?: string | null | undefined;
  strategySettings?: unknown | null | undefined;
  tags?: ReadonlyArray<string> | null | undefined;
};
export type DeploymentSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateDeploymentInput;
};
export type DeploymentSettingModalUpdateMutation$data = {
  readonly updateDeployment: {
    readonly desiredReplicaCount: number | null | undefined;
    readonly id: string;
    readonly name: string;
    readonly openToPublic: boolean;
    readonly replicaCount: number;
    readonly tags: ReadonlyArray<string>;
    readonly updatedAt: string;
  };
};
export type DeploymentSettingModalUpdateMutation = {
  response: DeploymentSettingModalUpdateMutation$data;
  variables: DeploymentSettingModalUpdateMutation$variables;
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
v1 = [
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
    "concreteType": "Deployment",
    "kind": "LinkedField",
    "name": "updateDeployment",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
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
        "name": "tags",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "openToPublic",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "replicaCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "desiredReplicaCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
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
    "name": "DeploymentSettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentSettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ffb0b4169da56ffa5de13f4f5aaa6dfb",
    "id": null,
    "metadata": {},
    "name": "DeploymentSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateDeploymentInput!\n) {\n  updateDeployment(id: $id, input: $input) {\n    id\n    name\n    tags\n    openToPublic\n    replicaCount\n    desiredReplicaCount\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "b5be641e1bdc88141efcb6aebd467880";

export default node;
