/**
 * @generated SignedSource<<93506a6b52eb289b0fe15137d67e04a1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type PartialBulkCleanupArtifactRevisionInput = {
  ids: ReadonlyArray<string>;
};
export type BAIDeleteArtifactRevisionsModalCleanupVersionMutation$variables = {
  input: PartialBulkCleanupArtifactRevisionInput;
};
export type BAIDeleteArtifactRevisionsModalCleanupVersionMutation$data = {
  readonly partialBulkCleanupArtifactRevision: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
    }>;
  };
};
export type BAIDeleteArtifactRevisionsModalCleanupVersionMutation = {
  response: BAIDeleteArtifactRevisionsModalCleanupVersionMutation$data;
  variables: BAIDeleteArtifactRevisionsModalCleanupVersionMutation$variables;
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
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "concreteType": "PartialBulkFailure",
  "kind": "LinkedField",
  "name": "failed",
  "plural": true,
  "selections": [
    (v2/*: any*/),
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
    "name": "BAIDeleteArtifactRevisionsModalCleanupVersionMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PartialBulkArtifactRevisionPayload",
        "kind": "LinkedField",
        "name": "partialBulkCleanupArtifactRevision",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRevision",
            "kind": "LinkedField",
            "name": "successes",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIArtifactStatusBadgeFragment"
              }
            ],
            "storageKey": null
          },
          (v3/*: any*/)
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
    "name": "BAIDeleteArtifactRevisionsModalCleanupVersionMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PartialBulkArtifactRevisionPayload",
        "kind": "LinkedField",
        "name": "partialBulkCleanupArtifactRevision",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRevision",
            "kind": "LinkedField",
            "name": "successes",
            "plural": true,
            "selections": [
              (v2/*: any*/),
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
                "concreteType": "ArtifactImportProgress",
                "kind": "LinkedField",
                "name": "progress",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "totalBytes",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "downloadedBytes",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "d456483d671b1c83dcccd6baead56dd4",
    "id": null,
    "metadata": {},
    "name": "BAIDeleteArtifactRevisionsModalCleanupVersionMutation",
    "operationKind": "mutation",
    "text": "mutation BAIDeleteArtifactRevisionsModalCleanupVersionMutation(\n  $input: PartialBulkCleanupArtifactRevisionInput!\n) {\n  partialBulkCleanupArtifactRevision(input: $input) {\n    successes {\n      id\n      ...BAIArtifactStatusBadgeFragment\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "a14fe78e113da86d38d11575aaee0318";

export default node;
