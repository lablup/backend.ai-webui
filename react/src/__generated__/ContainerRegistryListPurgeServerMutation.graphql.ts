/**
 * @generated SignedSource<<7050c01537b100928d364d6a51082446>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryDesiredState = "PURGED" | "%future added value";
export type ContainerRegistryState = "PURGING" | "READY" | "%future added value";
export type ContainerRegistryListPurgeServerMutation$variables = {
  id: string;
};
export type ContainerRegistryListPurgeServerMutation$data = {
  readonly purgeContainerRegistry: {
    readonly desiredState: ContainerRegistryDesiredState | null | undefined;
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
    "cacheID": "8c3458d4b00616069b172caf417b314d",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListPurgeServerMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryListPurgeServerMutation(\n  $id: UUID!\n) {\n  purgeContainerRegistry(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "b972e6b4bcba68a61bfdbf490cf3fea5";

export default node;
