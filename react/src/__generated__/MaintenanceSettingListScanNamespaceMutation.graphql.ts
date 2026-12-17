/**
 * @generated SignedSource<<95d9c89ca30dd7902aeb3c5eb5492912>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerRegistryNamespaceScanState = "FAILED" | "PENDING" | "RUNNING" | "SUCCEEDED" | "%future added value";
export type MaintenanceSettingListScanNamespaceMutation$variables = {
  id: string;
};
export type MaintenanceSettingListScanNamespaceMutation$data = {
  readonly scanContainerRegistryNamespace: {
    readonly failedCount: number;
    readonly fieldId: string;
    readonly id: string;
    readonly scannedCount: number;
    readonly state: ContainerRegistryNamespaceScanState;
  };
};
export type MaintenanceSettingListScanNamespaceMutation = {
  response: MaintenanceSettingListScanNamespaceMutation$data;
  variables: MaintenanceSettingListScanNamespaceMutation$variables;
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
        "name": "fieldId",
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
    "name": "MaintenanceSettingListScanNamespaceMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "MaintenanceSettingListScanNamespaceMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ad679e711a397a95f7d453782394797e",
    "id": null,
    "metadata": {},
    "name": "MaintenanceSettingListScanNamespaceMutation",
    "operationKind": "mutation",
    "text": "mutation MaintenanceSettingListScanNamespaceMutation(\n  $id: UUID!\n) {\n  scanContainerRegistryNamespace(id: $id) {\n    id\n    fieldId\n    state\n    scannedCount\n    failedCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "55636e2278a3b6bdbd1250af81274644";

export default node;
