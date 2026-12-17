/**
 * @generated SignedSource<<ca1334c60d22afd5b921a04136ae765a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIArtifactDescriptionsStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIArtifactDescriptionsStoriesQuery$data = {
  readonly artifact: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactDescriptionsFragment">;
  } | null | undefined;
};
export type BAIArtifactDescriptionsStoriesQuery = {
  response: BAIArtifactDescriptionsStoriesQuery$data;
  variables: BAIArtifactDescriptionsStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000001"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "type",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIArtifactDescriptionsStoriesQuery",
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
            "name": "BAIArtifactDescriptionsFragment"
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
    "name": "BAIArtifactDescriptionsStoriesQuery",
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
            "name": "name",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "description",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "sourceRegistryType",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRegistry",
            "kind": "LinkedField",
            "name": "registry",
            "plural": false,
            "selections": [
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "url",
                "storageKey": null
              },
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          (v1/*: any*/),
          (v2/*: any*/)
        ],
        "storageKey": "artifact(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "66fb8c25dedc49d977c657802f140eea",
    "id": null,
    "metadata": {},
    "name": "BAIArtifactDescriptionsStoriesQuery",
    "operationKind": "query",
    "text": "query BAIArtifactDescriptionsStoriesQuery {\n  artifact(id: \"00000000-0000-4000-8000-000000000001\") {\n    ...BAIArtifactDescriptionsFragment\n    id\n  }\n}\n\nfragment BAIArtifactDescriptionsFragment on Artifact {\n  name\n  description\n  sourceRegistryType\n  registry {\n    type\n    url\n    id\n  }\n  ...BAIArtifactTypeTokenFragment\n}\n\nfragment BAIArtifactTypeTokenFragment on Artifact {\n  type\n}\n"
  }
};
})();

(node as any).hash = "650a5c92546f205449063252f47e0042";

export default node;
