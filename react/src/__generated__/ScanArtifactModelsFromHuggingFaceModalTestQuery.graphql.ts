/**
 * @generated SignedSource<<fbaa774903f9e8ab63142d6862831c6e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ScanArtifactModelsFromHuggingFaceModalTestQuery$variables = Record<PropertyKey, never>;
export type ScanArtifactModelsFromHuggingFaceModalTestQuery$data = {
  readonly adminArtifactRegistries: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ScanArtifactModelsFromHuggingFaceModalRegistriesFragment">;
    }>;
  };
};
export type ScanArtifactModelsFromHuggingFaceModalTestQuery = {
  response: ScanArtifactModelsFromHuggingFaceModalTestQuery$data;
  variables: ScanArtifactModelsFromHuggingFaceModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 10
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ScanArtifactModelsFromHuggingFaceModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ArtifactRegistryPage",
        "kind": "LinkedField",
        "name": "adminArtifactRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ScanArtifactModelsFromHuggingFaceModalRegistriesFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminArtifactRegistries(limit:10)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ScanArtifactModelsFromHuggingFaceModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ArtifactRegistryPage",
        "kind": "LinkedField",
        "name": "adminArtifactRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ArtifactRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              },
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
          }
        ],
        "storageKey": "adminArtifactRegistries(limit:10)"
      }
    ]
  },
  "params": {
    "cacheID": "0ecd4cbcbf4ce84bb92fa0861dcf21df",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminArtifactRegistries": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ArtifactRegistryPage"
        },
        "adminArtifactRegistries.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ArtifactRegistry"
        },
        "adminArtifactRegistries.items.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "adminArtifactRegistries.items.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "adminArtifactRegistries.items.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "ScanArtifactModelsFromHuggingFaceModalTestQuery",
    "operationKind": "query",
    "text": "query ScanArtifactModelsFromHuggingFaceModalTestQuery {\n  adminArtifactRegistries(limit: 10) {\n    items {\n      ...ScanArtifactModelsFromHuggingFaceModalRegistriesFragment\n      id\n    }\n  }\n}\n\nfragment ScanArtifactModelsFromHuggingFaceModalRegistriesFragment on ArtifactRegistry {\n  id\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "5be98afaa56e693d67d40352f5fa7aa1";

export default node;
