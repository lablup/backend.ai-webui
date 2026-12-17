/**
 * @generated SignedSource<<42317a7d90dd1b98b758f718eb8cdebe>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ManageImageResourceLimitModalTestQuery$variables = Record<PropertyKey, never>;
export type ManageImageResourceLimitModalTestQuery$data = {
  readonly image: {
    readonly " $fragmentSpreads": FragmentRefs<"ManageImageResourceLimitModal_image">;
  } | null | undefined;
};
export type ManageImageResourceLimitModalTestQuery = {
  response: ManageImageResourceLimitModalTestQuery$data;
  variables: ManageImageResourceLimitModalTestQuery$variables;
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
},
v3 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ManageImageResourceLimitModalTestQuery",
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
            "name": "ManageImageResourceLimitModal_image"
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
    "name": "ManageImageResourceLimitModalTestQuery",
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
            "concreteType": "ImageResourceLimit",
            "kind": "LinkedField",
            "name": "resourceLimits",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "slotName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "min",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "max",
                "storageKey": null
              }
            ],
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
    "cacheID": "175940e88a2163fa4a6af13c8627be29",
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
        "image.labelOverrides.value": (v3/*: any*/),
        "image.labels": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ImageLabel"
        },
        "image.labels.key": (v2/*: any*/),
        "image.labels.value": (v2/*: any*/),
        "image.resourceLimits": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "ImageResourceLimit"
        },
        "image.resourceLimits.max": (v3/*: any*/),
        "image.resourceLimits.min": (v3/*: any*/),
        "image.resourceLimits.slotName": (v2/*: any*/)
      }
    },
    "name": "ManageImageResourceLimitModalTestQuery",
    "operationKind": "query",
    "text": "query ManageImageResourceLimitModalTestQuery {\n  image(id: \"00000000-0000-4000-8000-000000000001\") {\n    ...ManageImageResourceLimitModal_image\n    id\n  }\n}\n\nfragment ManageImageResourceLimitModal_image on Image {\n  entityId\n  labels {\n    key\n    value\n  }\n  labelOverrides {\n    key\n    value\n  }\n  resourceLimits {\n    slotName\n    min\n    max\n  }\n}\n"
  }
};
})();

(node as any).hash = "aad92bd692a207e896000c857455354a";

export default node;
