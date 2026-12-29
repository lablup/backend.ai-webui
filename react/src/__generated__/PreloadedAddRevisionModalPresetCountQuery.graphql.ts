/**
 * @generated SignedSource<<a8d8b505b97aa11aab7d763d41243f65>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PreloadedAddRevisionModalPresetCountQuery$variables = Record<PropertyKey, never>;
export type PreloadedAddRevisionModalPresetCountQuery$data = {
  readonly deploymentRevisionPresets: {
    readonly count: number;
  } | null | undefined;
};
export type PreloadedAddRevisionModalPresetCountQuery = {
  response: PreloadedAddRevisionModalPresetCountQuery$data;
  variables: PreloadedAddRevisionModalPresetCountQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "first",
        "value": 1
      },
      {
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "direction": "ASC",
            "field": "RANK"
          }
        ]
      }
    ],
    "concreteType": "DeploymentRevisionPresetConnection",
    "kind": "LinkedField",
    "name": "deploymentRevisionPresets",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "count",
        "storageKey": null
      }
    ],
    "storageKey": "deploymentRevisionPresets(first:1,orderBy:[{\"direction\":\"ASC\",\"field\":\"RANK\"}])"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "PreloadedAddRevisionModalPresetCountQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "PreloadedAddRevisionModalPresetCountQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "6389a4e983a4acb2563b06570e596c55",
    "id": null,
    "metadata": {},
    "name": "PreloadedAddRevisionModalPresetCountQuery",
    "operationKind": "query",
    "text": "query PreloadedAddRevisionModalPresetCountQuery {\n  deploymentRevisionPresets(orderBy: [{field: RANK, direction: \"ASC\"}], first: 1) {\n    count\n  }\n}\n"
  }
};
})();

(node as any).hash = "2d5591c3e408e786627c0f3cacd48d74";

export default node;
