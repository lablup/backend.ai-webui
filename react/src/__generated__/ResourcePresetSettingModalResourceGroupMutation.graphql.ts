/**
 * @generated SignedSource<<d42e4c196b55dd8a9dd8dffc4a422f8b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateResourcePresetResourceGroupInput = {
  resourceGroupId?: string | null | undefined;
};
export type ResourcePresetSettingModalResourceGroupMutation$variables = {
  id: string;
  input: UpdateResourcePresetResourceGroupInput;
};
export type ResourcePresetSettingModalResourceGroupMutation$data = {
  readonly updateResourcePresetResourceGroup: {
    readonly id: string;
    readonly resourceGroup: {
      readonly id: string;
      readonly name: string;
    } | null | undefined;
    readonly resourceGroupId: string | null | undefined;
  };
};
export type ResourcePresetSettingModalResourceGroupMutation = {
  response: ResourcePresetSettingModalResourceGroupMutation$data;
  variables: ResourcePresetSettingModalResourceGroupMutation$variables;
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
    "concreteType": "ResourcePreset",
    "kind": "LinkedField",
    "name": "updateResourcePresetResourceGroup",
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
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourcePresetSettingModalResourceGroupMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePresetSettingModalResourceGroupMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "0dc734989984a11b80d0ab3dfafa7bac",
    "id": null,
    "metadata": {},
    "name": "ResourcePresetSettingModalResourceGroupMutation",
    "operationKind": "mutation",
    "text": "mutation ResourcePresetSettingModalResourceGroupMutation(\n  $id: UUID!\n  $input: UpdateResourcePresetResourceGroupInput!\n) {\n  updateResourcePresetResourceGroup(id: $id, input: $input) {\n    id\n    resourceGroupId\n    resourceGroup {\n      id\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "31cfad54b241674b23dcf5ea9ae3b6be";

export default node;
