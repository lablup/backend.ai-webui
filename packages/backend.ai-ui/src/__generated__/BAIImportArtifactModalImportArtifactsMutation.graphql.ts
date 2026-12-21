/**
 * @generated SignedSource<<d4754e349746a533ffaca7763fcb3a69>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type PartialBulkImportArtifactRevisionInput = {
  items: ReadonlyArray<PartialBulkImportArtifactRevisionItemInput>;
};
export type PartialBulkImportArtifactRevisionItemInput = {
  id: string;
  input: ImportArtifactRevisionInput;
};
export type ImportArtifactRevisionInput = {
  credentialId?: string | null | undefined;
  force?: boolean | null | undefined;
  storagePrefix?: string | null | undefined;
  targetVfolderId?: string | null | undefined;
};
export type BAIImportArtifactModalImportArtifactsMutation$variables = {
  input: PartialBulkImportArtifactRevisionInput;
};
export type BAIImportArtifactModalImportArtifactsMutation$data = {
  readonly partialBulkImportArtifactRevision: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly fieldId: string;
      readonly id: string;
      readonly version: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
    }>;
  };
};
export type BAIImportArtifactModalImportArtifactsMutation = {
  response: BAIImportArtifactModalImportArtifactsMutation$data;
  variables: BAIImportArtifactModalImportArtifactsMutation$variables;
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
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "version",
  "storageKey": null
},
v5 = {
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
    "name": "BAIImportArtifactModalImportArtifactsMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PartialBulkArtifactRevisionPayload",
        "kind": "LinkedField",
        "name": "partialBulkImportArtifactRevision",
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
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIArtifactStatusBadgeFragment"
              }
            ],
            "storageKey": null
          },
          (v5/*: any*/)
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
    "name": "BAIImportArtifactModalImportArtifactsMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PartialBulkArtifactRevisionPayload",
        "kind": "LinkedField",
        "name": "partialBulkImportArtifactRevision",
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
              (v3/*: any*/),
              (v4/*: any*/),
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
          (v5/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "2524c992543420b70239736275f884d9",
    "id": null,
    "metadata": {},
    "name": "BAIImportArtifactModalImportArtifactsMutation",
    "operationKind": "mutation",
    "text": "mutation BAIImportArtifactModalImportArtifactsMutation(\n  $input: PartialBulkImportArtifactRevisionInput!\n) {\n  partialBulkImportArtifactRevision(input: $input) {\n    successes {\n      id\n      fieldId\n      version\n      ...BAIArtifactStatusBadgeFragment\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "b4bfb33af5ae91f84ea5b0e91b0069a5";

export default node;
