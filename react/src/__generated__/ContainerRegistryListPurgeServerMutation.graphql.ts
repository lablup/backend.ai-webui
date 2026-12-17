/**
 * @generated SignedSource<<464dc13c00355cd37e9f43e90fec14b3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryState = "PURGING" | "READY" | "%future added value";
export type ContainerRegistryListPurgeServerMutation$variables = {
  id: string;
};
export type ContainerRegistryListPurgeServerMutation$data = {
  readonly purgeContainerRegistry: {
    readonly id: string;
    readonly state: ContainerRegistryState;
  };
};
export type ContainerRegistryListPurgeServerMutation = {
  response: ContainerRegistryListPurgeServerMutation$data;
  variables: ContainerRegistryListPurgeServerMutation$variables;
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
    "concreteType": "ContainerRegistry",
    "kind": "LinkedField",
    "name": "purgeContainerRegistry",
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
    "name": "ContainerRegistryListPurgeServerMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryListPurgeServerMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "0b07e35f933bbc1a6c3f91be2b07bde6",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListPurgeServerMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryListPurgeServerMutation(\n  $id: UUID!\n) {\n  purgeContainerRegistry(id: $id) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "b7f06a8761cf14b7be339c6d5a95e53a";

export default node;
