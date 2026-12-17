/**
 * @generated SignedSource<<8a8cbd03c978c4719203a3834d93a3ac>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type PartialBulkRestoreVFolderInput = {
  ids: ReadonlyArray<string>;
};
export type RestoreVFolderModalV2Mutation$variables = {
  input: PartialBulkRestoreVFolderInput;
};
export type RestoreVFolderModalV2Mutation$data = {
  readonly partialBulkRestoreVFolder: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly deletedAt: string | null | undefined;
      readonly desiredState: VFolderDesiredState | null | undefined;
      readonly id: string;
      readonly state: VFolderState;
    }>;
  };
};
export type RestoreVFolderModalV2Mutation = {
  response: RestoreVFolderModalV2Mutation$data;
  variables: RestoreVFolderModalV2Mutation$variables;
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
    "concreteType": "PartialBulkVFolderPayload",
    "kind": "LinkedField",
    "name": "partialBulkRestoreVFolder",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "VFolder",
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
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "desiredState",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "deletedAt",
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
    "name": "RestoreVFolderModalV2Mutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RestoreVFolderModalV2Mutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "2ec4a03b82e5e3ffa70950d3c6faaa0f",
    "id": null,
    "metadata": {},
    "name": "RestoreVFolderModalV2Mutation",
    "operationKind": "mutation",
    "text": "mutation RestoreVFolderModalV2Mutation(\n  $input: PartialBulkRestoreVFolderInput!\n) {\n  partialBulkRestoreVFolder(input: $input) {\n    successes {\n      id\n      state\n      desiredState\n      deletedAt\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6a01251d7432e8ee928183d82a2a36b5";

export default node;
