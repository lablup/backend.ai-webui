/**
 * @generated SignedSource<<fb9587a0a7be4681fc99a07fe8e08370>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type CreateProjectInput = {
  description?: string | null | undefined;
  domainId: string;
  integrationName?: string | null | undefined;
  name: string;
  resourcePolicyId?: string | null | undefined;
  sessionProfileId?: string | null | undefined;
  storagePolicyId?: string | null | undefined;
  storageProfileId?: string | null | undefined;
  type?: ProjectType | null | undefined;
};
export type BAIProjectSettingModalCreateMutation$variables = {
  input: CreateProjectInput;
};
export type BAIProjectSettingModalCreateMutation$data = {
  readonly createProject: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type BAIProjectSettingModalCreateMutation = {
  response: BAIProjectSettingModalCreateMutation$data;
  variables: BAIProjectSettingModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "createProject",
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
        "name": "entityId",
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
    "name": "BAIProjectSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIProjectSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "b461c09f1a58f83064dc623ec996c500",
    "id": null,
    "metadata": {},
    "name": "BAIProjectSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation BAIProjectSettingModalCreateMutation(\n  $input: CreateProjectInput!\n) {\n  createProject(input: $input) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "13f78e1791105cce9472250c5c7f92de";

export default node;
