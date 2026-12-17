/**
 * @generated SignedSource<<c9f8e0286b06a38a69c0199c49080dd9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useLabelableEntityTypesQuery$variables = Record<PropertyKey, never>;
export type useLabelableEntityTypesQuery$data = {
  readonly entityTypes: {
    readonly items: ReadonlyArray<string>;
  };
};
export type useLabelableEntityTypesQuery = {
  response: useLabelableEntityTypesQuery$data;
  variables: useLabelableEntityTypesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "EntityTypes",
    "kind": "LinkedField",
    "name": "entityTypes",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "items",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useLabelableEntityTypesQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useLabelableEntityTypesQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "e4c0ce0b1b25d1c8945209200c695914",
    "id": null,
    "metadata": {},
    "name": "useLabelableEntityTypesQuery",
    "operationKind": "query",
    "text": "query useLabelableEntityTypesQuery {\n  entityTypes {\n    items\n  }\n}\n"
  }
};
})();

(node as any).hash = "91987d93d3ae83ca20f786621ec7cb3f";

export default node;
