/**
 * @generated SignedSource<<943acddad3770138585915b79d91a93a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useAppConfigPublicQuery$variables = {
  limit: number;
};
export type useAppConfigPublicQuery$data = {
  readonly fragments: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly settings: unknown;
    }>;
  } | null | undefined;
};
export type useAppConfigPublicQuery = {
  response: useAppConfigPublicQuery$data;
  variables: useAppConfigPublicQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = {
  "alias": "fragments",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "scopeType": {
          "equals": "PUBLIC"
        }
      }
    },
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "limit"
    }
  ],
  "concreteType": "AppConfigFragmentPage",
  "kind": "LinkedField",
  "name": "adminAppConfigFragments",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "AppConfigFragment",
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
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "settings",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useAppConfigPublicQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v1/*: any*/),
        "to": "NULL"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useAppConfigPublicQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "805b36947b504ebecf1cbca6cdd9446d",
    "id": null,
    "metadata": {},
    "name": "useAppConfigPublicQuery",
    "operationKind": "query",
    "text": "query useAppConfigPublicQuery(\n  $limit: Int!\n) {\n  fragments: adminAppConfigFragments(filter: {scopeType: {equals: PUBLIC}}, limit: $limit) {\n    items {\n      id\n      entityId\n      name\n      settings\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f635a4ca15066147e372ca16ad5a1a90";

export default node;
