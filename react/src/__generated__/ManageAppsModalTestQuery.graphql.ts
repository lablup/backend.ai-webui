/**
 * @generated SignedSource<<20f52d3e27a36340d6f5449e28be690f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ManageAppsModalTestQuery$variables = Record<PropertyKey, never>;
export type ManageAppsModalTestQuery$data = {
  readonly image: {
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
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-4000-8000-000000000001"
  }
],
v1 = [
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
v2 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ManageAppsModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Image",
        "kind": "LinkedField",
        "name": "image",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ManageAppsModal_image"
          }
        ],
        "storageKey": "image(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ManageAppsModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Image",
        "kind": "LinkedField",
        "name": "image",
        "plural": false,
        "selections": [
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
            "concreteType": "ImageLabel",
            "kind": "LinkedField",
            "name": "labels",
            "plural": true,
            "selections": (v1/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ImageLabelOverride",
            "kind": "LinkedField",
            "name": "labelOverrides",
            "plural": true,
            "selections": (v1/*: any*/),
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
        "storageKey": "image(id:\"00000000-0000-4000-8000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "cda5523dca2e13742bfb0870ecd9f76b",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "image": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Image"
        },
        "image.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "image.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "image.labelOverrides": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ImageLabelOverride"
        },
        "image.labelOverrides.key": (v2/*: any*/),
        "image.labelOverrides.value": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "image.labels": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ImageLabel"
        },
        "image.labels.key": (v2/*: any*/),
        "image.labels.value": (v2/*: any*/)
      }
    },
    "name": "ManageAppsModalTestQuery",
    "operationKind": "query",
    "text": "query ManageAppsModalTestQuery {\n  image(id: \"00000000-0000-4000-8000-000000000001\") {\n    ...ManageAppsModal_image\n    id\n  }\n}\n\nfragment ManageAppsModal_image on Image {\n  entityId\n  labels {\n    key\n    value\n  }\n  labelOverrides {\n    key\n    value\n  }\n}\n"
  }
};
})();

(node as any).hash = "a26da910e6c9164d659b613231e95e7b";

export default node;
