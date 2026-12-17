/**
 * @generated SignedSource<<9d60aaa69e7bb4b9167096ed6e6a9080>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateContainerRegistryNamespaceInput = {
  isGlobal?: boolean | null | undefined;
  namespace: string;
  registryId: string;
  settings?: unknown | null | undefined;
};
export type ContainerRegistryNamespaceModalCreateMutation$variables = {
  input: CreateContainerRegistryNamespaceInput;
};
export type ContainerRegistryNamespaceModalCreateMutation$data = {
  readonly adminCreateContainerRegistryNamespace: {
    readonly entityId: string;
    readonly id: string;
    readonly namespace: string;
    readonly registryId: string;
  };
};
export type ContainerRegistryNamespaceModalCreateMutation = {
  response: ContainerRegistryNamespaceModalCreateMutation$data;
  variables: ContainerRegistryNamespaceModalCreateMutation$variables;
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
    "concreteType": "ContainerRegistryNamespace",
    "kind": "LinkedField",
    "name": "adminCreateContainerRegistryNamespace",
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "registryId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "namespace",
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
    "name": "ContainerRegistryNamespaceModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryNamespaceModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "d12ce3fe638c239f232e5a2cffa37e3f",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryNamespaceModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryNamespaceModalCreateMutation(\n  $input: CreateContainerRegistryNamespaceInput!\n) {\n  adminCreateContainerRegistryNamespace(input: $input) {\n    id\n    entityId\n    registryId\n    namespace\n  }\n}\n"
  }
};
})();

(node as any).hash = "8187384bdafc34d2b7c612d23bc3b63e";

export default node;
