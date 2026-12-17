/**
 * @generated SignedSource<<d0e0436e0fdc32bcb6f3a61381424609>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryNamespaceState = "PURGING" | "READY" | "%future added value";
export type ContainerRegistryListPurgeNamespaceMutation$variables = {
  id: string;
};
export type ContainerRegistryListPurgeNamespaceMutation$data = {
  readonly purgeContainerRegistryNamespace: {
    readonly id: string;
    readonly state: ContainerRegistryNamespaceState;
  };
};
export type ContainerRegistryListPurgeNamespaceMutation = {
  response: ContainerRegistryListPurgeNamespaceMutation$data;
  variables: ContainerRegistryListPurgeNamespaceMutation$variables;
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
    "concreteType": "ContainerRegistryNamespace",
    "kind": "LinkedField",
    "name": "purgeContainerRegistryNamespace",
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
    "name": "ContainerRegistryListPurgeNamespaceMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryListPurgeNamespaceMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "3d10f716b440b0694a1fe5cd7005007d",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListPurgeNamespaceMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryListPurgeNamespaceMutation(\n  $id: UUID!\n) {\n  purgeContainerRegistryNamespace(id: $id) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "699260feac159a17079ddf032a3f73f4";

export default node;
