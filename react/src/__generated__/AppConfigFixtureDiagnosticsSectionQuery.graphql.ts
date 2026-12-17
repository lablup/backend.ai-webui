/**
 * @generated SignedSource<<6b360575fa47a13bba374afdb285ae80>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppConfigScopeType = "DOMAIN" | "PUBLIC" | "USER" | "%future added value";
export type AppConfigFixtureDiagnosticsSectionQuery$variables = Record<PropertyKey, never>;
export type AppConfigFixtureDiagnosticsSectionQuery$data = {
  readonly adminAppConfigAllowListItems: {
    readonly items: ReadonlyArray<{
      readonly definition: {
        readonly name: string;
      } | null | undefined;
      readonly entityId: string;
      readonly id: string;
      readonly rank: number;
      readonly scopeType: AppConfigScopeType;
    }>;
    readonly totalCount: number;
  };
  readonly adminAppConfigDefinitions: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
    readonly totalCount: number;
  };
};
export type AppConfigFixtureDiagnosticsSectionQuery = {
  response: AppConfigFixtureDiagnosticsSectionQuery$data;
  variables: AppConfigFixtureDiagnosticsSectionQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  },
  {
    "kind": "Literal",
    "name": "offset",
    "value": 0
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": (v0/*: any*/),
  "concreteType": "AppConfigDefinitionPage",
  "kind": "LinkedField",
  "name": "adminAppConfigDefinitions",
  "plural": false,
  "selections": [
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "AppConfigDefinition",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v2/*: any*/),
        (v3/*: any*/),
        (v4/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": "adminAppConfigDefinitions(limit:100,offset:0)"
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "scopeType",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "rank",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "AppConfigFixtureDiagnosticsSectionQuery",
    "selections": [
      (v5/*: any*/),
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "AppConfigAllowListItemPage",
        "kind": "LinkedField",
        "name": "adminAppConfigAllowListItems",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "AppConfigAllowListItem",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "AppConfigDefinition",
                "kind": "LinkedField",
                "name": "definition",
                "plural": false,
                "selections": [
                  (v4/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminAppConfigAllowListItems(limit:100,offset:0)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "AppConfigFixtureDiagnosticsSectionQuery",
    "selections": [
      (v5/*: any*/),
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "AppConfigAllowListItemPage",
        "kind": "LinkedField",
        "name": "adminAppConfigAllowListItems",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "AppConfigAllowListItem",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "AppConfigDefinition",
                "kind": "LinkedField",
                "name": "definition",
                "plural": false,
                "selections": [
                  (v4/*: any*/),
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminAppConfigAllowListItems(limit:100,offset:0)"
      }
    ]
  },
  "params": {
    "cacheID": "1c73511a449a9988b0149a2fd3870353",
    "id": null,
    "metadata": {},
    "name": "AppConfigFixtureDiagnosticsSectionQuery",
    "operationKind": "query",
    "text": "query AppConfigFixtureDiagnosticsSectionQuery {\n  adminAppConfigDefinitions(limit: 100, offset: 0) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n    }\n  }\n  adminAppConfigAllowListItems(limit: 100, offset: 0) {\n    totalCount\n    items {\n      id\n      entityId\n      scopeType\n      rank\n      definition {\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "08a70390a196b29eba8cfd292cc684ad";

export default node;
