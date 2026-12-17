/**
 * @generated SignedSource<<059e222b101685df43de766237878649>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIPullingArtifactRevisionAlertCancelMutation$variables = {
  id: string;
};
export type BAIPullingArtifactRevisionAlertCancelMutation$data = {
  readonly cancelArtifactRevisionImport: {
    readonly id: string;
    readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
  };
};
export type BAIPullingArtifactRevisionAlertCancelMutation = {
  response: BAIPullingArtifactRevisionAlertCancelMutation$data;
  variables: BAIPullingArtifactRevisionAlertCancelMutation$variables;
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIPullingArtifactRevisionAlertCancelMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ArtifactRevision",
        "kind": "LinkedField",
        "name": "cancelArtifactRevisionImport",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIArtifactStatusBadgeFragment"
          }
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
    "name": "BAIPullingArtifactRevisionAlertCancelMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ArtifactRevision",
        "kind": "LinkedField",
        "name": "cancelArtifactRevisionImport",
        "plural": false,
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
      }
    ]
  },
  "params": {
    "cacheID": "07b2c56b5a33ed3ba744a53fb7fc39b2",
    "id": null,
    "metadata": {},
    "name": "BAIPullingArtifactRevisionAlertCancelMutation",
    "operationKind": "mutation",
    "text": "mutation BAIPullingArtifactRevisionAlertCancelMutation(\n  $id: UUID!\n) {\n  cancelArtifactRevisionImport(id: $id) {\n    id\n    ...BAIArtifactStatusBadgeFragment\n  }\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "aa403f15df138d47e436c82d76bb3ae3";

export default node;
