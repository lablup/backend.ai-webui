/**
 * @generated SignedSource<<e940a6b692b222b1aa7410a5aead8733>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ManageAppsModalTestQuery$variables = {
  id: any;
};
export type ManageAppsModalTestQuery$data = {
  readonly image_node: {
    readonly " $fragmentSpreads": FragmentRefs<"ManageAppsModal_image">;
  } | null | undefined;
};
export type ManageAppsModalTestQuery = {
  response: ManageAppsModalTestQuery$data;
  variables: ManageAppsModalTestQuery$variables;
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
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ManageAppsModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ImageNode",
        "kind": "LinkedField",
        "name": "image_node",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ManageAppsModal_image"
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
    "name": "ManageAppsModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ImageNode",
        "kind": "LinkedField",
        "name": "image_node",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "KVPair",
            "kind": "LinkedField",
            "name": "labels",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "key",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "value",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "registry",
            "storageKey": null
          },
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
            "name": "namespace",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "architecture",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "tag",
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "409e6540728d811a7090dc1073335476",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "image_node": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ImageNode"
        },
        "image_node.architecture": (v2/*: any*/),
        "image_node.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "image_node.labels": {
          "enumValues": null,
          "nullable": true,
          "plural": true,
          "type": "KVPair"
        },
        "image_node.labels.key": (v2/*: any*/),
        "image_node.labels.value": (v2/*: any*/),
        "image_node.name": (v2/*: any*/),
        "image_node.namespace": (v2/*: any*/),
        "image_node.registry": (v2/*: any*/),
        "image_node.tag": (v2/*: any*/)
      }
    },
    "name": "ManageAppsModalTestQuery",
    "operationKind": "query",
    "text": "query ManageAppsModalTestQuery(\n  $id: GlobalIDField!\n) {\n  image_node(id: $id) {\n    ...ManageAppsModal_image\n    id\n  }\n}\n\nfragment ManageAppsModal_image on ImageNode {\n  labels {\n    key\n    value\n  }\n  registry\n  name @deprecatedSince(version: \"24.12.0\")\n  namespace @since(version: \"24.12.0\")\n  architecture\n  tag\n}\n"
  }
};
})();

(node as any).hash = "ffbf0de59a53f43d376536e20be514c7";

export default node;
