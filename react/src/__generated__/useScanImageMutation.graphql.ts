/**
 * @generated SignedSource<<c1c1b73e149917b7b5dfb5a3c78fe89c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryNamespaceScanState = "FAILED" | "PENDING" | "RUNNING" | "SUCCEEDED" | "%future added value";
export type useScanImageMutation$variables = {
  id: string;
};
export type useScanImageMutation$data = {
  readonly scanImage: {
    readonly failedCount: number;
    readonly id: string;
    readonly scannedCount: number;
    readonly skippedCount: number;
    readonly state: ContainerRegistryNamespaceScanState;
  };
};
export type useScanImageMutation = {
  response: useScanImageMutation$data;
  variables: useScanImageMutation$variables;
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
    "concreteType": "ContainerRegistryNamespaceScan",
    "kind": "LinkedField",
    "name": "scanImage",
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
    "name": "useScanImageMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useScanImageMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "d6bf13d02d41070b75a79c7c343a0c0c",
    "id": null,
    "metadata": {},
    "name": "useScanImageMutation",
    "operationKind": "mutation",
    "text": "mutation useScanImageMutation(\n  $id: UUID!\n) {\n  scanImage(id: $id) {\n    id\n    state\n    scannedCount\n    skippedCount\n    failedCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "b7a16ba3af8a9b4975c63d0f2622a05f";

export default node;
