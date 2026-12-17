/**
 * @generated SignedSource<<bf00d61aed9a45c3fc28a53b9d052514>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateProjectInput = {
  description?: string | null | undefined;
  integrationName?: string | null | undefined;
  name?: string | null | undefined;
  resourcePolicyId?: string | null | undefined;
  sessionProfileId?: string | null | undefined;
  storagePolicyId?: string | null | undefined;
  storageProfileId?: string | null | undefined;
};
export type BAIProjectSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateProjectInput;
};
export type BAIProjectSettingModalUpdateMutation$data = {
  readonly updateProject: {
    readonly description: string | null | undefined;
    readonly id: string;
    readonly name: string;
    readonly resourcePolicyId: string | null | undefined;
    readonly storagePolicyId: string | null | undefined;
  };
};
export type BAIProjectSettingModalUpdateMutation = {
  response: BAIProjectSettingModalUpdateMutation$data;
  variables: BAIProjectSettingModalUpdateMutation$variables;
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
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "updateProject",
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
        "name": "description",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "resourcePolicyId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "storagePolicyId",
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
    "name": "BAIProjectSettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIProjectSettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ac1677f636b649905337c6083c17a76b",
    "id": null,
    "metadata": {},
    "name": "BAIProjectSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation BAIProjectSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateProjectInput!\n) {\n  updateProject(id: $id, input: $input) {\n    id\n    name\n    description\n    resourcePolicyId\n    storagePolicyId\n  }\n}\n"
  }
};
})();

(node as any).hash = "8a82a6301984b21b82a5615948ad88a2";

export default node;
