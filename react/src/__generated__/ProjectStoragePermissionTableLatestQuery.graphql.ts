/**
 * @generated SignedSource<<0184371cabd9a807ceca87fcae57c251>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectStoragePermissionTableLatestQuery$variables = {
  id: string;
};
export type ProjectStoragePermissionTableLatestQuery$data = {
  readonly project: {
    readonly storageGroupAssignments: ReadonlyArray<{
      readonly storageGroupId: string;
      readonly storagePolicyId: string | null | undefined;
      readonly storageProfileId: string | null | undefined;
    }>;
  } | null | undefined;
};
export type ProjectStoragePermissionTableLatestQuery = {
  response: ProjectStoragePermissionTableLatestQuery$data;
  variables: ProjectStoragePermissionTableLatestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "concreteType": "ProjectStorageGroupAssignment",
  "kind": "LinkedField",
  "name": "storageGroupAssignments",
  "plural": true,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storageGroupId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storagePolicyId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storageProfileId",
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
    "name": "ProjectStoragePermissionTableLatestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v2/*: any*/)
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
    "name": "ProjectStoragePermissionTableLatestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
    ]
  },
  "params": {
    "cacheID": "2fd0ce777c510ec0972930b76038781f",
    "id": null,
    "metadata": {},
    "name": "ProjectStoragePermissionTableLatestQuery",
    "operationKind": "query",
    "text": "query ProjectStoragePermissionTableLatestQuery(\n  $id: UUID!\n) {\n  project(id: $id) {\n    storageGroupAssignments {\n      storageGroupId\n      storagePolicyId\n      storageProfileId\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "734e84aa60da7162ca9079a8595b9ba8";

export default node;
