/**
 * @generated SignedSource<<7c36829e3c0c38f783e397887eafc113>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type RestoreVFolderModalV2TestQuery$variables = Record<PropertyKey, never>;
export type RestoreVFolderModalV2TestQuery$data = {
  readonly vfolderV2: {
    readonly " $fragmentSpreads": FragmentRefs<"RestoreVFolderModalV2Fragment">;
  } | null | undefined;
};
export type RestoreVFolderModalV2TestQuery = {
  response: RestoreVFolderModalV2TestQuery$data;
  variables: RestoreVFolderModalV2TestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "vfolderId",
    "value": "folder-1"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RestoreVFolderModalV2TestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolderV2",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RestoreVFolderModalV2Fragment"
          }
        ],
        "storageKey": "vfolderV2(vfolderId:\"folder-1\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "RestoreVFolderModalV2TestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolderV2",
        "plural": false,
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
            "concreteType": "VFolderMetadataInfo",
            "kind": "LinkedField",
            "name": "metadata",
            "plural": false,
            "selections": [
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
        "storageKey": "vfolderV2(vfolderId:\"folder-1\")"
      }
    ]
  },
  "params": {
    "cacheID": "b90a5425284e93e6181f56771c9de1b5",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "vfolderV2": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "VFolder"
        },
        "vfolderV2.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "vfolderV2.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "vfolderV2.metadata": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "VFolderMetadataInfo"
        },
        "vfolderV2.metadata.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "RestoreVFolderModalV2TestQuery",
    "operationKind": "query",
    "text": "query RestoreVFolderModalV2TestQuery {\n  vfolderV2(vfolderId: \"folder-1\") {\n    ...RestoreVFolderModalV2Fragment\n    id\n  }\n}\n\nfragment RestoreVFolderModalV2Fragment on VFolder {\n  id\n  entityId\n  metadata {\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "7891782e278de686f5bf43764b1e78ac";

export default node;
