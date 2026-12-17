/**
 * @generated SignedSource<<e1d549fbca9df6cc9654f290ebe7f764>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type VFolderAutoMountScope = {
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
  vfolderIds?: ReadonlyArray<string> | null | undefined;
};
export type useMountableVFoldersAutoMountedQuery$variables = {
  autoMountScope: VFolderAutoMountScope;
  limit: number;
};
export type useMountableVFoldersAutoMountedQuery$data = {
  readonly scopedVFolderAutoMounts: Result<{
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly mountDestination: string;
      readonly vfolder: {
        readonly mountPermission: VFolderMountPermission;
        readonly name: string;
        readonly state: VFolderState;
        readonly storageVolumeId: string | null | undefined;
      } | null | undefined;
      readonly vfolderId: string;
    }>;
  }, unknown>;
};
export type useMountableVFoldersAutoMountedQuery = {
  response: useMountableVFoldersAutoMountedQuery$data;
  variables: useMountableVFoldersAutoMountedQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "autoMountScope"
  },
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
        "mountDestination": "ASC"
      }
    ]
  },
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "autoMountScope"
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
  "name": "vfolderId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "storageVolumeId",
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
  "name": "mountPermission",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useMountableVFoldersAutoMountedQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "VFolderAutoMountPage",
          "kind": "LinkedField",
          "name": "scopedVFolderAutoMounts",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "VFolderAutoMount",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v2/*: any*/),
                (v3/*: any*/),
                (v4/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "VFolder",
                  "kind": "LinkedField",
                  "name": "vfolder",
                  "plural": false,
                  "selections": [
                    (v5/*: any*/),
                    (v6/*: any*/),
                    (v7/*: any*/),
                    (v8/*: any*/)
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useMountableVFoldersAutoMountedQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolderAutoMountPage",
        "kind": "LinkedField",
        "name": "scopedVFolderAutoMounts",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "VFolderAutoMount",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "VFolder",
                "kind": "LinkedField",
                "name": "vfolder",
                "plural": false,
                "selections": [
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v7/*: any*/),
                  (v8/*: any*/),
                  (v2/*: any*/)
                ],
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
    "cacheID": "747888c0f4903ebfe53916ee970ca7b4",
    "id": null,
    "metadata": {},
    "name": "useMountableVFoldersAutoMountedQuery",
    "operationKind": "query",
    "text": "query useMountableVFoldersAutoMountedQuery(\n  $autoMountScope: VFolderAutoMountScope!\n  $limit: Int!\n) {\n  scopedVFolderAutoMounts(scope: $autoMountScope, limit: $limit, orderBy: [{mountDestination: ASC}]) {\n    items {\n      id\n      vfolderId\n      mountDestination\n      vfolder {\n        storageVolumeId\n        state\n        mountPermission\n        name\n        id\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fb85c92f862fa1b3cbad563f6d834691";

export default node;
