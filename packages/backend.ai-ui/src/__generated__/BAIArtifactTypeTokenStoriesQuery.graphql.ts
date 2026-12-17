/**
 * @generated SignedSource<<91f460fd26017f5a27f9e8c2f01d66fc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactTypeTokenStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIArtifactTypeTokenStoriesQuery$data = {
  readonly artifact: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactTypeTokenFragment">;
  } | null | undefined;
};
export type BAIArtifactTypeTokenStoriesQuery = {
  response: BAIArtifactTypeTokenStoriesQuery$data;
  variables: BAIArtifactTypeTokenStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000001"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIArtifactTypeTokenStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "artifact",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIArtifactTypeTokenFragment"
          }
        ],
        "storageKey": "artifact(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIArtifactTypeTokenStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Artifact",
        "kind": "LinkedField",
        "name": "artifact",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "type",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "artifact(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "a8f989fc8dd00e2a4f9c7f26a07f9325",
    "id": null,
    "metadata": {},
    "name": "BAIArtifactTypeTokenStoriesQuery",
    "operationKind": "query",
    "text": "query BAIArtifactTypeTokenStoriesQuery {\n  artifact(id: \"00000000-0000-4000-8000-000000000001\") {\n    ...BAIArtifactTypeTokenFragment\n    id\n  }\n}\n\nfragment BAIArtifactTypeTokenFragment on Artifact {\n  type\n}\n"
  }
};
})();

(node as any).hash = "fac472da10d46786febe3669ae7a14db";

export default node;
