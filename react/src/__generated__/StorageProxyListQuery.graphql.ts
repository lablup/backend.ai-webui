/**
 * @generated SignedSource<<ecd1ab05a8a0c2a3c31154799484f59b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type StorageVolumeState = "DELETED" | "READY" | "%future added value";
export type StorageProxyListQuery$variables = {
  limit: number;
  offset: number;
};
export type StorageProxyListQuery$data = {
  readonly adminStorageVolumes: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly name: string;
      readonly state: StorageVolumeState;
      readonly storageBackend: {
        readonly name: string;
        readonly storageBackendType: {
          readonly capabilities: ReadonlyArray<string>;
          readonly name: string;
        } | null | undefined;
      } | null | undefined;
      readonly storageGroup: {
        readonly name: string;
      } | null | undefined;
      readonly storageVolumeFrgmt: {
        readonly " $fragmentSpreads": FragmentRefs<"StorageHostDetailDrawerFragment">;
      };
    }>;
    readonly totalCount: number;
  };
};
export type StorageProxyListQuery = {
  response: StorageProxyListQuery$data;
  variables: StorageProxyListQuery$variables;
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
  "name": "offset"
},
v2 = [
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  },
  {
    "kind": "Variable",
    "name": "offset",
    "variableName": "offset"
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
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "capabilities",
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
    "name": "StorageProxyListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "StorageVolumePage",
        "kind": "LinkedField",
        "name": "adminStorageVolumes",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "StorageVolume",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "StorageBackend",
                "kind": "LinkedField",
                "name": "storageBackend",
                "plural": false,
                "selections": [
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "StorageBackendType",
                    "kind": "LinkedField",
                    "name": "storageBackendType",
                    "plural": false,
                    "selections": [
                      (v5/*: any*/),
                      (v7/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "StorageGroup",
                "kind": "LinkedField",
                "name": "storageGroup",
                "plural": false,
                "selections": [
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
              {
                "fragment": {
                  "kind": "InlineFragment",
                  "selections": [
                    {
                      "args": null,
                      "kind": "FragmentSpread",
                      "name": "StorageHostDetailDrawerFragment"
                    }
                  ],
                  "type": "StorageVolume",
                  "abstractKey": null
                },
                "kind": "AliasedInlineFragmentSpread",
                "name": "storageVolumeFrgmt"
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
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "StorageProxyListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "StorageVolumePage",
        "kind": "LinkedField",
        "name": "adminStorageVolumes",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "StorageVolume",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "StorageBackend",
                "kind": "LinkedField",
                "name": "storageBackend",
                "plural": false,
                "selections": [
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "StorageBackendType",
                    "kind": "LinkedField",
                    "name": "storageBackendType",
                    "plural": false,
                    "selections": [
                      (v5/*: any*/),
                      (v7/*: any*/),
                      (v4/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v4/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "StorageGroup",
                "kind": "LinkedField",
                "name": "storageGroup",
                "plural": false,
                "selections": [
                  (v5/*: any*/),
                  (v4/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "storageGroupId",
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
    "cacheID": "25949cc82678e5f1e5b84cee60daf22e",
    "id": null,
    "metadata": {},
    "name": "StorageProxyListQuery",
    "operationKind": "query",
    "text": "query StorageProxyListQuery(\n  $offset: Int!\n  $limit: Int!\n) {\n  adminStorageVolumes(limit: $limit, offset: $offset, orderBy: [{name: ASC}]) {\n    totalCount\n    items {\n      id\n      name\n      state\n      storageBackend {\n        name\n        storageBackendType {\n          name\n          capabilities\n          id\n        }\n        id\n      }\n      storageGroup {\n        name\n        id\n      }\n      ...StorageHostDetailDrawerFragment\n    }\n  }\n}\n\nfragment DomainStoragePermissionTable_storageVolumeFrgmt on StorageVolume {\n  storageGroupId\n}\n\nfragment ProjectFolderPermissionPanel_storageVolumeFrgmt on StorageVolume {\n  storageGroupId\n  ...DomainStoragePermissionTable_storageVolumeFrgmt\n  ...ProjectStoragePermissionTable_storageVolumeFrgmt\n}\n\nfragment ProjectStoragePermissionTable_storageVolumeFrgmt on StorageVolume {\n  storageGroupId\n}\n\nfragment StorageHostDetailDrawerContentFragment on StorageVolume {\n  name\n  ...StorageHostResourcePanelFragment\n  ...ProjectFolderPermissionPanel_storageVolumeFrgmt\n}\n\nfragment StorageHostDetailDrawerFragment on StorageVolume {\n  ...StorageHostDetailDrawerContentFragment\n}\n\nfragment StorageHostResourcePanelFragment on StorageVolume {\n  state\n  storageBackend {\n    name\n    storageBackendType {\n      name\n      capabilities\n      id\n    }\n    id\n  }\n  storageGroup {\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "b3f52b7a8faa36edf6384d4ff787bf0d";

export default node;
