/**
 * @generated SignedSource<<b2b726b967b6e133898564766f054f20>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ArtifactState = "DELETED" | "READY" | "%future added value";
export type PartialBulkRestoreArtifactInput = {
  ids: ReadonlyArray<string>;
};
export type BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation$variables = {
  input: PartialBulkRestoreArtifactInput;
};
export type BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation$data = {
  readonly partialBulkRestoreArtifact: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
      readonly state: ArtifactState;
    }>;
  };
};
export type BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation = {
  response: BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation$data;
  variables: BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "PartialBulkArtifactPayload",
    "kind": "LinkedField",
    "name": "partialBulkRestoreArtifact",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "successes",
        "plural": true,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "state",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "PartialBulkFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "message",
            "storageKey": null
          }
        ],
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
    "name": "BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "5d0dacc081f2642ecd594be10c73ed76",
    "id": null,
    "metadata": {},
    "name": "BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation",
    "operationKind": "mutation",
    "text": "mutation BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation(\n  $input: PartialBulkRestoreArtifactInput!\n) {\n  partialBulkRestoreArtifact(input: $input) {\n    successes {\n      id\n      state\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c17c705b41ab9f97adbfd5f0ab2fd5dc";

export default node;
