/**
 * @generated SignedSource<<e1f1a9793fb75e50cd09a88ae1ffb2bd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminRuntimeVariantPresetDeleteMutation$variables = {
  id: string;
};
export type AdminRuntimeVariantPresetDeleteMutation$data = {
  readonly purgeRuntimeVariantPreset: {
    readonly entityId: string;
  };
};
export type AdminRuntimeVariantPresetDeleteMutation = {
  response: AdminRuntimeVariantPresetDeleteMutation$data;
  variables: AdminRuntimeVariantPresetDeleteMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminRuntimeVariantPresetDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "RuntimeVariantPreset",
        "kind": "LinkedField",
        "name": "purgeRuntimeVariantPreset",
        "plural": false,
        "selections": [
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminRuntimeVariantPresetDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "RuntimeVariantPreset",
        "kind": "LinkedField",
        "name": "purgeRuntimeVariantPreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
    ]
  },
  "params": {
    "cacheID": "bcf581aef5982f955c92d27369e1f681",
    "id": null,
    "metadata": {},
    "name": "AdminRuntimeVariantPresetDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AdminRuntimeVariantPresetDeleteMutation(\n  $id: UUID!\n) {\n  purgeRuntimeVariantPreset(id: $id) {\n    entityId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "b8fb3df94163417520958ae08b1b4c97";

export default node;
