/**
 * @generated SignedSource<<df88354e79fe1d50f014750e7f681afa>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourcePresetListDeleteMutation$variables = {
  id: string;
};
export type ResourcePresetListDeleteMutation$data = {
  readonly purgeResourcePreset: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type ResourcePresetListDeleteMutation = {
  response: ResourcePresetListDeleteMutation$data;
  variables: ResourcePresetListDeleteMutation$variables;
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
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "ResourcePreset",
    "kind": "LinkedField",
    "name": "purgeResourcePreset",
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
    "name": "ResourcePresetListDeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePresetListDeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ab536470fdcb540142168c9765f2b8ef",
    "id": null,
    "metadata": {},
    "name": "ResourcePresetListDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation ResourcePresetListDeleteMutation(\n  $id: UUID!\n) {\n  purgeResourcePreset(id: $id) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "8c18ddd2413f26111ab88b997777d297";

export default node;
