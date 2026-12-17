/**
 * @generated SignedSource<<8c4c58e6374ec6eb81bc4ecf4c391053>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminDeploymentPresetSettingPageContentSourceImageQuery$variables = {
  ids?: ReadonlyArray<string> | null | undefined;
  skip: boolean;
};
export type AdminDeploymentPresetSettingPageContentSourceImageQuery$data = {
  readonly publicImages?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type AdminDeploymentPresetSettingPageContentSourceImageQuery = {
  response: AdminDeploymentPresetSettingPageContentSourceImageQuery$data;
  variables: AdminDeploymentPresetSettingPageContentSourceImageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "ids"
          }
        ],
        "kind": "ObjectValue",
        "name": "entityId"
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminDeploymentPresetSettingPageContentSourceImageQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "publicImages",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Image",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminDeploymentPresetSettingPageContentSourceImageQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "ImagePage",
            "kind": "LinkedField",
            "name": "publicImages",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Image",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v2/*: any*/),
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
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "e3b4bcebbe005b583cf3081fa517ef95",
    "id": null,
    "metadata": {},
    "name": "AdminDeploymentPresetSettingPageContentSourceImageQuery",
    "operationKind": "query",
    "text": "query AdminDeploymentPresetSettingPageContentSourceImageQuery(\n  $ids: [UUID!]\n  $skip: Boolean!\n) {\n  publicImages(filter: {entityId: {in: $ids}}, limit: 1) @skip(if: $skip) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "97b276d15dcb9d49c71771def9a6a973";

export default node;
