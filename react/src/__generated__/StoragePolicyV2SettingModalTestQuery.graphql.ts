/**
 * @generated SignedSource<<459144ad656f6237f82519701b7aab77>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type StoragePolicyV2SettingModalTestQuery$variables = Record<PropertyKey, never>;
export type StoragePolicyV2SettingModalTestQuery$data = {
  readonly adminStoragePolicies: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"StoragePolicyV2SettingModalFragment">;
    }>;
  };
};
export type StoragePolicyV2SettingModalTestQuery = {
  response: StoragePolicyV2SettingModalTestQuery$data;
  variables: StoragePolicyV2SettingModalTestQuery$variables;
};

const node: ConcreteRequest = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "StoragePolicyV2SettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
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
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "StoragePolicyV2SettingModalFragment"
              }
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
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "StoragePolicyV2SettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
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
                "name": "maxVfolderCount",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxQuotaScopeSize",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "permissions",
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
    "cacheID": "d2bd5be29a4a3ce06de1b5515069101c",
    "id": null,
    "metadata": {},
    "name": "StoragePolicyV2SettingModalTestQuery",
    "operationKind": "query",
    "text": "query StoragePolicyV2SettingModalTestQuery {\n  adminStoragePolicies {\n    items {\n      ...StoragePolicyV2SettingModalFragment\n      id\n    }\n  }\n}\n\nfragment StoragePolicyV2SettingModalFragment on StoragePolicy {\n  id\n  entityId\n  name\n  maxVfolderCount\n  maxQuotaScopeSize\n  permissions\n}\n"
  }
};

(node as any).hash = "b176650bbb1f03380b53545df4bc27d5";

export default node;
