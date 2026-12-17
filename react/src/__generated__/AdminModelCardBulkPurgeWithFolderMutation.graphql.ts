/**
 * @generated SignedSource<<2f77b31d18665524bf7aa08f14c21938>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type PartialBulkPurgeVFolderInput = {
  cascadeModelCard?: boolean | null | undefined;
  force?: boolean | null | undefined;
  ids: ReadonlyArray<string>;
};
export type AdminModelCardBulkPurgeWithFolderMutation$variables = {
  input: PartialBulkPurgeVFolderInput;
};
export type AdminModelCardBulkPurgeWithFolderMutation$data = {
  readonly partialBulkPurgeVFolder: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly desiredState: VFolderDesiredState | null | undefined;
      readonly entityId: string;
      readonly state: VFolderState;
    }>;
  };
};
export type AdminModelCardBulkPurgeWithFolderMutation = {
  response: AdminModelCardBulkPurgeWithFolderMutation$data;
  variables: AdminModelCardBulkPurgeWithFolderMutation$variables;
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
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "concreteType": "PartialBulkFailure",
  "kind": "LinkedField",
  "name": "failed",
  "plural": true,
  "selections": [
    (v5/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "message",
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminModelCardBulkPurgeWithFolderMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PartialBulkVFolderPayload",
        "kind": "LinkedField",
        "name": "partialBulkPurgeVFolder",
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
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
          },
          (v6/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminModelCardBulkPurgeWithFolderMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PartialBulkVFolderPayload",
        "kind": "LinkedField",
        "name": "partialBulkPurgeVFolder",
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
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/)
            ],
            "storageKey": null
          },
          (v6/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "2ebcec79104b3b3267fa7999ed73b5ba",
    "id": null,
    "metadata": {},
    "name": "AdminModelCardBulkPurgeWithFolderMutation",
    "operationKind": "mutation",
    "text": "mutation AdminModelCardBulkPurgeWithFolderMutation(\n  $input: PartialBulkPurgeVFolderInput!\n) {\n  partialBulkPurgeVFolder(input: $input) {\n    successes {\n      entityId\n      state\n      desiredState\n      id\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f10267998039e51acbbfadfdd0fe1852";

export default node;
