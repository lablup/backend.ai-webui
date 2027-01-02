/**
 * @generated SignedSource<<3fdb315317b1c3dae94c37168472c86d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type UpdateResourceGroupInput = {
  allowedSessionTypes?: ReadonlyArray<SessionType> | null | undefined;
  description?: string | null | undefined;
  executionEnvironmentId?: string | null | undefined;
  isActive?: boolean | null | undefined;
  isDefault?: boolean | null | undefined;
  isPublic?: boolean | null | undefined;
  networkDriver?: string | null | undefined;
  nodeLabelValues?: ReadonlyArray<string> | null | undefined;
  schedulingProfileId?: string | null | undefined;
  sessionProfileId?: string | null | undefined;
  useHostNetwork?: boolean | null | undefined;
};
export type ResourceGroupListUpdateMutation$variables = {
  id: string;
  input: UpdateResourceGroupInput;
};
export type ResourceGroupListUpdateMutation$data = {
  readonly updateResourceGroup: {
    readonly id: string;
    readonly isActive: boolean;
  };
};
export type ResourceGroupListUpdateMutation = {
  response: ResourceGroupListUpdateMutation$data;
  variables: ResourceGroupListUpdateMutation$variables;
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
    "concreteType": "ResourceGroup",
    "kind": "LinkedField",
    "name": "updateResourceGroup",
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
        "name": "isActive",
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
    "name": "ResourceGroupListUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupListUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "0acebe48d3b6f24045a0bbbd81b00f4c",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupListUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupListUpdateMutation(\n  $id: UUID!\n  $input: UpdateResourceGroupInput!\n) {\n  updateResourceGroup(id: $id, input: $input) {\n    id\n    isActive\n  }\n}\n"
  }
};
})();

(node as any).hash = "204d5f03d090fdf609f16409555e02fb";

export default node;
