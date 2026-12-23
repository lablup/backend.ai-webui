/**
 * @generated SignedSource<<68da39668d7dad46e441c5745bd1d94d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAddRevisionModalPresetCountQuery$variables = Record<PropertyKey, never>;
export type DeploymentAddRevisionModalPresetCountQuery$data = {
  readonly publicDeploymentRevisionPresets: {
    readonly items: ReadonlyArray<{
      readonly runtimeVariant: {
        readonly name: string;
      } | null | undefined;
    }>;
    readonly totalCount: number;
  };
};
export type DeploymentAddRevisionModalPresetCountQuery = {
  response: DeploymentAddRevisionModalPresetCountQuery$data;
  variables: DeploymentAddRevisionModalPresetCountQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v3 = {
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
    "name": "DeploymentAddRevisionModalPresetCountQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "DeploymentRevisionPresetPage",
        "kind": "LinkedField",
        "name": "publicDeploymentRevisionPresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevisionPreset",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "runtimeVariant",
                "plural": false,
                "selections": [
                  (v1/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v2/*: any*/)
        ],
        "storageKey": "publicDeploymentRevisionPresets(limit:100)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentAddRevisionModalPresetCountQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "DeploymentRevisionPresetPage",
        "kind": "LinkedField",
        "name": "publicDeploymentRevisionPresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevisionPreset",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "RuntimeVariant",
                "kind": "LinkedField",
                "name": "runtimeVariant",
                "plural": false,
                "selections": [
                  (v1/*: any*/),
                  (v3/*: any*/)
                ],
                "storageKey": null
              },
              (v3/*: any*/)
            ],
            "storageKey": null
          },
          (v2/*: any*/)
        ],
        "storageKey": "publicDeploymentRevisionPresets(limit:100)"
      }
    ]
  },
  "params": {
    "cacheID": "d140c334e0e3f20aaa9696d993a390e0",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalPresetCountQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalPresetCountQuery {\n  publicDeploymentRevisionPresets(limit: 100) {\n    items {\n      runtimeVariant {\n        name\n        id\n      }\n      id\n    }\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "bce53dc9ee8c7283c04bda7cdf42d086";

export default node;
