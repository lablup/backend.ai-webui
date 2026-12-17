/**
 * @generated SignedSource<<b59095dfa6cd41c23081e2c4af8c95bd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainStoragePermissionTableLatestQuery$variables = {
  id: string;
};
export type DomainStoragePermissionTableLatestQuery$data = {
  readonly domain: {
    readonly storageGroupAssignments: ReadonlyArray<{
      readonly storageGroupId: string;
      readonly storagePolicyId: string | null | undefined;
      readonly storageProfileId: string | null | undefined;
    }>;
  } | null | undefined;
};
export type DomainStoragePermissionTableLatestQuery = {
  response: DomainStoragePermissionTableLatestQuery$data;
  variables: DomainStoragePermissionTableLatestQuery$variables;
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
  "concreteType": "DomainStorageGroupAssignment",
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
    "name": "DomainStoragePermissionTableLatestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Domain",
        "kind": "LinkedField",
        "name": "domain",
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
    "name": "DomainStoragePermissionTableLatestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Domain",
        "kind": "LinkedField",
        "name": "domain",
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
    "cacheID": "b4a60a39006cf937d99428d25c0a5494",
    "id": null,
    "metadata": {},
    "name": "DomainStoragePermissionTableLatestQuery",
    "operationKind": "query",
    "text": "query DomainStoragePermissionTableLatestQuery(\n  $id: UUID!\n) {\n  domain(id: $id) {\n    storageGroupAssignments {\n      storageGroupId\n      storagePolicyId\n      storageProfileId\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "21bd90f37d65ad066b81e5ba337c21c6";

export default node;
