/**
 * @generated SignedSource<<8925115faee6023d3e67ec719613b042>>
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
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminStoragePolicies": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "StoragePolicyPage"
        },
        "adminStoragePolicies.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "StoragePolicy"
        },
        "adminStoragePolicies.items.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "adminStoragePolicies.items.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "adminStoragePolicies.items.maxQuotaScopeSize": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "BigInt"
        },
        "adminStoragePolicies.items.maxVfolderCount": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Int"
        },
        "adminStoragePolicies.items.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        },
        "adminStoragePolicies.items.permissions": {
          "enumValues": [
            "CREATE",
            "MODIFY",
            "DELETE",
            "MOUNT_IN_SESSION",
            "UPLOAD_FILE",
            "DOWNLOAD_FILE",
            "INVITE_OTHERS",
            "SET_USER_PERM"
          ],
          "nullable": false,
          "plural": true,
          "type": "StorageVolumePermission"
        }
      }
    },
    "name": "StoragePolicyV2SettingModalTestQuery",
    "operationKind": "query",
    "text": "query StoragePolicyV2SettingModalTestQuery {\n  adminStoragePolicies {\n    items {\n      ...StoragePolicyV2SettingModalFragment\n      id\n    }\n  }\n}\n\nfragment StoragePolicyV2SettingModalFragment on StoragePolicy {\n  id\n  entityId\n  name\n  maxVfolderCount\n  maxQuotaScopeSize\n  permissions\n}\n"
  }
};

(node as any).hash = "546d9f6d86b0287d82852e5847666f8a";

export default node;
