/**
 * @generated SignedSource<<474c3c715dd442e6ed5cba13cace76ad>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateContainerRegistryNamespaceInput = {
  namespace?: string | null | undefined;
  settings?: unknown | null | undefined;
};
export type ContainerRegistryNamespaceModalUpdateMutation$variables = {
  id: string;
  input: UpdateContainerRegistryNamespaceInput;
};
export type ContainerRegistryNamespaceModalUpdateMutation$data = {
  readonly updateContainerRegistryNamespace: {
    readonly entityId: string;
    readonly id: string;
    readonly namespace: string;
    readonly registryId: string;
    readonly settings: unknown;
  };
};
export type ContainerRegistryNamespaceModalUpdateMutation = {
  response: ContainerRegistryNamespaceModalUpdateMutation$data;
  variables: ContainerRegistryNamespaceModalUpdateMutation$variables;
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
v1 = [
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
    "concreteType": "ContainerRegistryNamespace",
    "kind": "LinkedField",
    "name": "updateContainerRegistryNamespace",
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "settings",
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
    "name": "ContainerRegistryNamespaceModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryNamespaceModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "87aa3e3977368dbae7fa87bd495c38c8",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryNamespaceModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryNamespaceModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateContainerRegistryNamespaceInput!\n) {\n  updateContainerRegistryNamespace(id: $id, input: $input) {\n    id\n    entityId\n    registryId\n    namespace\n    settings\n  }\n}\n"
  }
};
})();

(node as any).hash = "505f2f4911ce0691e36ae0e3a22fceb9";

export default node;
