/**
 * @generated SignedSource<<ef5485a48a0e550f68886e672180978b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type appConfigPublicQuery$variables = {
  limit: number;
};
export type appConfigPublicQuery$data = {
  readonly fragments: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly settings: unknown;
    }>;
  } | null | undefined;
};
export type appConfigPublicQuery = {
  response: appConfigPublicQuery$data;
  variables: appConfigPublicQuery$variables;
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
    "name": "appConfigPublicQuery",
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
    "name": "appConfigPublicQuery",
    "selections": [
      (v1/*: any*/)
    ]
  },
  "params": {
    "cacheID": "dc4f80f226939b86fa0b1cba1fcd8d40",
    "id": null,
    "metadata": {},
    "name": "appConfigPublicQuery",
    "operationKind": "query",
    "text": "query appConfigPublicQuery(\n  $limit: Int!\n) {\n  fragments: adminAppConfigFragments(filter: {scopeType: {equals: PUBLIC}}, limit: $limit) {\n    items {\n      id\n      entityId\n      name\n      settings\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "24e64c8a6fa55fc5c8f079955d2f5273";

export default node;
