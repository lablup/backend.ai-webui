/**
 * @generated SignedSource<<1eca129e4152acf36dbd7a3c83065bc8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIProjectSettingModalQuery$variables = {
  limit: number;
};
export type BAIProjectSettingModalQuery$data = {
  readonly adminResourcePolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly totalResourceSlots: ReadonlyArray<{
        readonly quantity: string | null | undefined;
        readonly slotName: string;
      }>;
    }>;
  };
  readonly adminStoragePolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type BAIProjectSettingModalQuery = {
  response: BAIProjectSettingModalQuery$data;
  variables: BAIProjectSettingModalQuery$variables;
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
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "name": "ASC"
      }
    ]
  }
],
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
v4 = [
  {
    "alias": null,
    "args": (v1/*: any*/),
    "concreteType": "StoragePolicyPage",
    "kind": "LinkedField",
    "name": "adminStoragePolicies",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "StoragePolicy",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  },
  {
    "alias": null,
    "args": (v1/*: any*/),
    "concreteType": "ResourcePolicyPage",
    "kind": "LinkedField",
    "name": "adminResourcePolicies",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePolicy",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceLimit",
            "kind": "LinkedField",
            "name": "totalResourceSlots",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "slotName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "quantity",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIProjectSettingModalQuery",
    "selections": (v4/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIProjectSettingModalQuery",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "f2eaca601fe0d51359a3567e4fb5bf39",
    "id": null,
    "metadata": {},
    "name": "BAIProjectSettingModalQuery",
    "operationKind": "query",
    "text": "query BAIProjectSettingModalQuery(\n  $limit: Int!\n) {\n  adminStoragePolicies(orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n  adminResourcePolicies(orderBy: [{name: ASC}], limit: $limit) {\n    items {\n      id\n      entityId\n      totalResourceSlots {\n        slotName\n        quantity\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "131d77c1d42b79c977c44d697feb18e2";

export default node;
