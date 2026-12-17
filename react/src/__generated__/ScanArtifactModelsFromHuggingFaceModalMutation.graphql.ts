/**
 * @generated SignedSource<<9383bdc31b5edaed262c910a955b6a2a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ArtifactRegistryScanState = "FAILED" | "PENDING" | "RUNNING" | "SUCCEEDED" | "%future added value";
export type ArtifactScanSortKey = "CREATED" | "DOWNLOADS" | "LIKES" | "MODIFIED" | "%future added value";
export type ArtifactType = "IMAGE" | "MODEL" | "PACKAGE" | "%future added value";
export type ScanArtifactRegistryInput = {
  artifactType?: ArtifactType | null | undefined;
  limit?: number | null | undefined;
  models?: ReadonlyArray<ArtifactScanModelInput> | null | undefined;
  search?: string | null | undefined;
  sortKey?: ArtifactScanSortKey | null | undefined;
};
export type ArtifactScanModelInput = {
  modelId: string;
  revision?: string | null | undefined;
};
export type ScanArtifactModelsFromHuggingFaceModalMutation$variables = {
  input: ScanArtifactRegistryInput;
  registryId: string;
};
export type ScanArtifactModelsFromHuggingFaceModalMutation$data = {
  readonly scanArtifactRegistry: {
    readonly id: string;
    readonly state: ArtifactRegistryScanState;
  };
};
export type ScanArtifactModelsFromHuggingFaceModalMutation = {
  response: ScanArtifactModelsFromHuggingFaceModalMutation$data;
  variables: ScanArtifactModelsFromHuggingFaceModalMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "registryId"
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "registryId"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "ArtifactRegistryScan",
    "kind": "LinkedField",
    "name": "scanArtifactRegistry",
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ScanArtifactModelsFromHuggingFaceModalMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "ScanArtifactModelsFromHuggingFaceModalMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "8aacf8dc2a41e2f086dff5a8f1d0f7b2",
    "id": null,
    "metadata": {},
    "name": "ScanArtifactModelsFromHuggingFaceModalMutation",
    "operationKind": "mutation",
    "text": "mutation ScanArtifactModelsFromHuggingFaceModalMutation(\n  $registryId: UUID!\n  $input: ScanArtifactRegistryInput!\n) {\n  scanArtifactRegistry(id: $registryId, input: $input) {\n    id\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "538b3d9e5b219ef35ab40ea201d1b99f";

export default node;
