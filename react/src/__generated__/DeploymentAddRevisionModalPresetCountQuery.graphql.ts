/**
 * @generated SignedSource<<8bb912bf69cfead488d554b9f40e43ab>>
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
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "limit",
        "value": 1
      }
    ],
    "concreteType": "DeploymentRevisionPresetPage",
    "kind": "LinkedField",
    "name": "publicDeploymentRevisionPresets",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
        "storageKey": null
      }
    ],
    "storageKey": "publicDeploymentRevisionPresets(limit:1)"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddRevisionModalPresetCountQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentAddRevisionModalPresetCountQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "293c66d0c5c6fc791d0439915e22a0bf",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalPresetCountQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalPresetCountQuery {\n  publicDeploymentRevisionPresets(limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "cf15b74c5522a8ef67b29ee16be321d8";

export default node;
