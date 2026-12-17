/**
 * @generated SignedSource<<06ecd75b233bb806666d4d300ceec9d6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryNamespaceScanState = "FAILED" | "PENDING" | "RUNNING" | "SUCCEEDED" | "%future added value";
export type ScanContainerRegistryNamespaceInput = {
  reference?: string | null | undefined;
};
export type useScanImageNamespaceMutation$variables = {
  id: string;
  input?: ScanContainerRegistryNamespaceInput | null | undefined;
};
export type useScanImageNamespaceMutation$data = {
  readonly scanContainerRegistryNamespace: {
    readonly failedCount: number;
    readonly id: string;
    readonly scannedCount: number;
    readonly skippedCount: number;
    readonly state: ContainerRegistryNamespaceScanState;
  };
};
export type useScanImageNamespaceMutation = {
  response: useScanImageNamespaceMutation$data;
  variables: useScanImageNamespaceMutation$variables;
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
    "concreteType": "ContainerRegistryNamespaceScan",
    "kind": "LinkedField",
    "name": "scanContainerRegistryNamespace",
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
        "name": "scannedCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "skippedCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "failedCount",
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
    "name": "useScanImageNamespaceMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useScanImageNamespaceMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c2cd30be433bc9eb0ee39594372656f5",
    "id": null,
    "metadata": {},
    "name": "useScanImageNamespaceMutation",
    "operationKind": "mutation",
    "text": "mutation useScanImageNamespaceMutation(\n  $id: UUID!\n  $input: ScanContainerRegistryNamespaceInput\n) {\n  scanContainerRegistryNamespace(id: $id, input: $input) {\n    id\n    state\n    scannedCount\n    skippedCount\n    failedCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "5c99647dc13b583add1c5a77f3eaacfc";

export default node;
