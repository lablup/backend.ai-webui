/**
 * @generated SignedSource<<b5d2e5c6ef2cebd262611bd1ee46efaf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ImageState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type CustomizedImageListDeleteMutation$variables = {
  id: string;
};
export type CustomizedImageListDeleteMutation$data = {
  readonly deleteImage: {
    readonly id: string;
    readonly state: ImageState;
  };
};
export type CustomizedImageListDeleteMutation = {
  response: CustomizedImageListDeleteMutation$data;
  variables: CustomizedImageListDeleteMutation$variables;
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
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "deleteImage",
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
        "name": "state",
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
    "name": "CustomizedImageListDeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "CustomizedImageListDeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "097d684ee2cb36b23b6cd492effcc3f6",
    "id": null,
    "metadata": {},
    "name": "CustomizedImageListDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation CustomizedImageListDeleteMutation(\n  $id: UUID!\n) {\n  deleteImage(id: $id) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "39a4e821210df238101729ff85dd60c7";

export default node;
