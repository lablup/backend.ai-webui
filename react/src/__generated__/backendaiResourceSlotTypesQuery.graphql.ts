/**
 * @generated SignedSource<<b3ffa2358a04cec515dc2a5ba535fa66>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourceSlotKind = "BYTES" | "COUNT" | "UNIFIED" | "UNIQUE" | "%future added value";
export type backendaiResourceSlotTypesQuery$variables = {
  limit: number;
};
export type backendaiResourceSlotTypesQuery$data = {
  readonly publicResourceSlotTypes: {
    readonly items: ReadonlyArray<{
      readonly description: string;
      readonly displayIcon: string;
      readonly displayName: string;
      readonly displayUnit: string;
      readonly numberFormatBinary: boolean;
      readonly numberFormatRoundLength: number;
      readonly slotName: string;
      readonly slotType: ResourceSlotKind;
    }>;
  };
};
export type backendaiResourceSlotTypesQuery = {
  response: backendaiResourceSlotTypesQuery$data;
  variables: backendaiResourceSlotTypesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "enabled": true
    }
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "rank": "ASC"
      }
    ]
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotType",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "description",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "displayName",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "displayUnit",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "displayIcon",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "numberFormatBinary",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "numberFormatRoundLength",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "backendaiResourceSlotTypesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceSlotTypePage",
        "kind": "LinkedField",
        "name": "publicResourceSlotTypes",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceSlotType",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "backendaiResourceSlotTypesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceSlotTypePage",
        "kind": "LinkedField",
        "name": "publicResourceSlotTypes",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceSlotType",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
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
  },
  "params": {
    "cacheID": "52dd4d882ebfde177ec44ce8c4b163d5",
    "id": null,
    "metadata": {},
    "name": "backendaiResourceSlotTypesQuery",
    "operationKind": "query",
    "text": "query backendaiResourceSlotTypesQuery(\n  $limit: Int!\n) {\n  publicResourceSlotTypes(filter: {enabled: true}, orderBy: [{rank: ASC}], limit: $limit) {\n    items {\n      slotName\n      slotType\n      description\n      displayName\n      displayUnit\n      displayIcon\n      numberFormatBinary\n      numberFormatRoundLength\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9bd158b564eefb55b643c459b74b51e4";

export default node;
