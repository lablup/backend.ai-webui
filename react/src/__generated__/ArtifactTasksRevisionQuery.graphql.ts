/**
 * @generated SignedSource<<57b2971aa4e781b6018d30b50b14bed2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ArtifactRevisionDesiredState = "AVAILABLE" | "SCANNED" | "%future added value";
export type ArtifactRevisionState = "AVAILABLE" | "CLEANING" | "FAILED" | "NEEDS_APPROVAL" | "PULLING" | "REJECTED" | "SCANNED" | "VERIFYING" | "%future added value";
export type ArtifactTasksRevisionQuery$variables = {
  id: string;
};
export type ArtifactTasksRevisionQuery$data = {
  readonly artifactRevision: {
    readonly desiredState: ArtifactRevisionDesiredState | null | undefined;
    readonly id: string;
    readonly state: ArtifactRevisionState;
    readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
  } | null | undefined;
};
export type ArtifactTasksRevisionQuery = {
  response: ArtifactTasksRevisionQuery$data;
  variables: ArtifactTasksRevisionQuery$variables;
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
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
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
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ArtifactTasksRevisionQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ArtifactRevision",
        "kind": "LinkedField",
        "name": "artifactRevision",
        "plural": false,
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
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ArtifactTasksRevisionQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ArtifactRevision",
        "kind": "LinkedField",
        "name": "artifactRevision",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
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
      }
    ]
  },
  "params": {
    "cacheID": "7261f27ccd5436e1908550057a59be6b",
    "id": null,
    "metadata": {},
    "name": "ArtifactTasksRevisionQuery",
    "operationKind": "query",
    "text": "query ArtifactTasksRevisionQuery(\n  $id: UUID!\n) {\n  artifactRevision(id: $id) {\n    id\n    state\n    desiredState\n    ...BAIArtifactStatusBadgeFragment\n  }\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "844c316a4b17b4d4687ef8da9fa6e0ab";

export default node;
