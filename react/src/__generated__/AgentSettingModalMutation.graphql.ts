/**
 * @generated SignedSource<<f005a5f1c619496d0eedca5e0c0c8656>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateAgentInput = {
  schedulable?: boolean | null | undefined;
};
export type AgentSettingModalMutation$variables = {
  id: string;
  input: UpdateAgentInput;
};
export type AgentSettingModalMutation$data = {
  readonly updateAgent: {
    readonly id: string;
    readonly schedulable: boolean;
  };
};
export type AgentSettingModalMutation = {
  response: AgentSettingModalMutation$data;
  variables: AgentSettingModalMutation$variables;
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
    "concreteType": "Agent",
    "kind": "LinkedField",
    "name": "updateAgent",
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
        "name": "schedulable",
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
    "name": "AgentSettingModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AgentSettingModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "52b24a4e259324203c17bc10036c921e",
    "id": null,
    "metadata": {},
    "name": "AgentSettingModalMutation",
    "operationKind": "mutation",
    "text": "mutation AgentSettingModalMutation(\n  $id: UUID!\n  $input: UpdateAgentInput!\n) {\n  updateAgent(id: $id, input: $input) {\n    id\n    schedulable\n  }\n}\n"
  }
};
})();

(node as any).hash = "cd3e3aae4c1c49f13efaa5482d6f466c";

export default node;
