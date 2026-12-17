/**
 * @generated SignedSource<<6a1fdb0a3e786ff32c021900d6f6d58c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminCreateResourcePresetInput = {
  name: string;
  resourceSlots: ReadonlyArray<ResourceSlotQuantityInput>;
  sharedMemory?: number | null | undefined;
};
export type ResourceSlotQuantityInput = {
  quantity: string;
  slotName: string;
};
export type ResourcePresetSettingModalAdminCreateMutation$variables = {
  input: AdminCreateResourcePresetInput;
};
export type ResourcePresetSettingModalAdminCreateMutation$data = {
  readonly adminCreateResourcePreset: {
    readonly id: string;
  };
};
export type ResourcePresetSettingModalAdminCreateMutation = {
  response: ResourcePresetSettingModalAdminCreateMutation$data;
  variables: ResourcePresetSettingModalAdminCreateMutation$variables;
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
    "concreteType": "ResourcePreset",
    "kind": "LinkedField",
    "name": "adminCreateResourcePreset",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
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
    "name": "ResourcePresetSettingModalAdminCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePresetSettingModalAdminCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "cde5bea6078f9212fd6f8fdd65854304",
    "id": null,
    "metadata": {},
    "name": "ResourcePresetSettingModalAdminCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ResourcePresetSettingModalAdminCreateMutation(\n  $input: AdminCreateResourcePresetInput!\n) {\n  adminCreateResourcePreset(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "57fdeff60dd83ba3b492f46877538652";

export default node;
