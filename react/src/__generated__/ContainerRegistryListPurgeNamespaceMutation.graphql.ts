/**
 * @generated SignedSource<<c85676b8e412fb654dff3dadbf8a32b3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryNamespaceDesiredState = "PURGED" | "%future added value";
export type ContainerRegistryNamespaceState = "PURGING" | "READY" | "%future added value";
export type ContainerRegistryListPurgeNamespaceMutation$variables = {
  id: string;
};
export type ContainerRegistryListPurgeNamespaceMutation$data = {
  readonly purgeContainerRegistryNamespace: {
    readonly desiredState: ContainerRegistryNamespaceDesiredState | null | undefined;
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "desiredState",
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
    "cacheID": "33c659d855c746833b452c6a6fe60dfc",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListPurgeNamespaceMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryListPurgeNamespaceMutation(\n  $id: UUID!\n) {\n  purgeContainerRegistryNamespace(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "fa52c98792e2269dd6210ee4ec4cdfe9";

export default node;
