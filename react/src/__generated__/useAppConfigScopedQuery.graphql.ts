/**
 * @generated SignedSource<<a5d38885f8064904ca3b878033fd00a9>>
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
export type useAppConfigScopedQuery$variables = {
  limit: number;
  scope: AppConfigFragmentScope;
};
export type useAppConfigScopedQuery$data = {
  readonly fragments: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly settings: unknown;
    }>;
  } | null | undefined;
};
export type useAppConfigScopedQuery = {
  response: useAppConfigScopedQuery$data;
  variables: useAppConfigScopedQuery$variables;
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
    "name": "useAppConfigScopedQuery",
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
    "name": "useAppConfigScopedQuery",
    "selections": [
      (v2/*: any*/)
    ]
  },
  "params": {
    "cacheID": "3f5b74485913ac6464dd1d629ebd611a",
    "id": null,
    "metadata": {},
    "name": "useAppConfigScopedQuery",
    "operationKind": "query",
    "text": "query useAppConfigScopedQuery(\n  $scope: AppConfigFragmentScope!\n  $limit: Int!\n) {\n  fragments: scopedAppConfigFragments(scope: $scope, limit: $limit) {\n    items {\n      id\n      entityId\n      name\n      settings\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "446e1f6e683929f3bbd42e213275c622";

export default node;
