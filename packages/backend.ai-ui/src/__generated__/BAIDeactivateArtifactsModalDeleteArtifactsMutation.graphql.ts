/**
 * @generated SignedSource<<9903bcb8c2328e3e3b77e63e34115241>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ArtifactState = "DELETED" | "READY" | "%future added value";
export type PartialBulkDeleteArtifactInput = {
  ids: ReadonlyArray<string>;
};
export type BAIDeactivateArtifactsModalDeleteArtifactsMutation$variables = {
  input: PartialBulkDeleteArtifactInput;
};
export type BAIDeactivateArtifactsModalDeleteArtifactsMutation$data = {
  readonly partialBulkDeleteArtifact: {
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
export type BAIDeactivateArtifactsModalDeleteArtifactsMutation = {
  response: BAIDeactivateArtifactsModalDeleteArtifactsMutation$data;
  variables: BAIDeactivateArtifactsModalDeleteArtifactsMutation$variables;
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
    "name": "partialBulkDeleteArtifact",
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
    "name": "BAIDeactivateArtifactsModalDeleteArtifactsMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIDeactivateArtifactsModalDeleteArtifactsMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "d66a07370602e5f71a7d0d44734b0dde",
    "id": null,
    "metadata": {},
    "name": "BAIDeactivateArtifactsModalDeleteArtifactsMutation",
    "operationKind": "mutation",
    "text": "mutation BAIDeactivateArtifactsModalDeleteArtifactsMutation(\n  $input: PartialBulkDeleteArtifactInput!\n) {\n  partialBulkDeleteArtifact(input: $input) {\n    successes {\n      id\n      state\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e843aa8f422be2d5f0a1ff00b64b0c08";

export default node;
