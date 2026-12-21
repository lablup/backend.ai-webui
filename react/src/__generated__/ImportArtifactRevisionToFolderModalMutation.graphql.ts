/**
 * @generated SignedSource<<dbb2c6460aa7274802142b3eb7a35b43>>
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
export type ImportArtifactRevisionToFolderModalMutation$variables = {
  input: PartialBulkImportArtifactRevisionInput;
};
export type ImportArtifactRevisionToFolderModalMutation$data = {
  readonly partialBulkImportArtifactRevision: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly artifact: {
        readonly entityId: string;
        readonly id: string;
        readonly name: string;
      } | null | undefined;
      readonly fieldId: string;
      readonly id: string;
      readonly version: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
    }>;
  };
};
export type ImportArtifactRevisionToFolderModalMutation = {
  response: ImportArtifactRevisionToFolderModalMutation$data;
  variables: ImportArtifactRevisionToFolderModalMutation$variables;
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
  "concreteType": "Artifact",
  "kind": "LinkedField",
  "name": "artifact",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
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
    "name": "ImportArtifactRevisionToFolderModalMutation",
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
              },
              (v5/*: any*/)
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
    "name": "ImportArtifactRevisionToFolderModalMutation",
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
              },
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
    "cacheID": "0b8a8ac3ded1da242d05a47fc7bd5979",
    "id": null,
    "metadata": {},
    "name": "ImportArtifactRevisionToFolderModalMutation",
    "operationKind": "mutation",
    "text": "mutation ImportArtifactRevisionToFolderModalMutation(\n  $input: PartialBulkImportArtifactRevisionInput!\n) {\n  partialBulkImportArtifactRevision(input: $input) {\n    successes {\n      id\n      fieldId\n      version\n      ...BAIArtifactStatusBadgeFragment\n      artifact {\n        id\n        entityId\n        name\n      }\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "56dcaaeddf81f4999ff388a0417e5b48";

export default node;
