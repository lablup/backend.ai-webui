/**
 * @generated SignedSource<<1c1b91b855662221b56e0ce27b3d7aa5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppConfigFragmentScope = {
  domainId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type appConfigScopedQuery$variables = {
  limit: number;
  scope: AppConfigFragmentScope;
};
export type appConfigScopedQuery$data = {
  readonly fragments: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly settings: unknown;
    }>;
  } | null | undefined;
};
export type appConfigScopedQuery = {
  response: appConfigScopedQuery$data;
  variables: appConfigScopedQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v2 = {
  "alias": "fragments",
  "args": [
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "limit"
    },
    {
      "kind": "Variable",
      "name": "scope",
      "variableName": "scope"
    }
  ],
  "concreteType": "AppConfigFragmentPage",
  "kind": "LinkedField",
  "name": "scopedAppConfigFragments",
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "appConfigScopedQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v2/*: any*/),
        "to": "NULL"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "appConfigScopedQuery",
    "selections": [
      (v2/*: any*/)
    ]
  },
  "params": {
    "cacheID": "44d2dc7b2fa2a2e7d7fc0cc6e6f575dc",
    "id": null,
    "metadata": {},
    "name": "appConfigScopedQuery",
    "operationKind": "query",
    "text": "query appConfigScopedQuery(\n  $scope: AppConfigFragmentScope!\n  $limit: Int!\n) {\n  fragments: scopedAppConfigFragments(scope: $scope, limit: $limit) {\n    items {\n      id\n      entityId\n      name\n      settings\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "53bae5287606e89a0ee25b962452c778";

export default node;
