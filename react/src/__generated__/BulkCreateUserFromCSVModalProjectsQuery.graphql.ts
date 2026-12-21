/**
 * @generated SignedSource<<8442c411f0ce541f7f470148f27b0af3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectScope = {
  containerRegistryNamespaceIds?: ReadonlyArray<string> | null | undefined;
  domainIds?: ReadonlyArray<string> | null | undefined;
  resourceGroupIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type BulkCreateUserFromCSVModalProjectsQuery$variables = {
  domainId: string;
  isSuperAdmin: boolean;
  limit: number;
  offset: number;
  scope: ProjectScope;
};
export type BulkCreateUserFromCSVModalProjectsQuery$data = {
  readonly adminProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
    readonly totalCount: number;
  };
  readonly scopedProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
    readonly totalCount: number;
  };
};
export type BulkCreateUserFromCSVModalProjectsQuery = {
  response: BulkCreateUserFromCSVModalProjectsQuery$data;
  variables: BulkCreateUserFromCSVModalProjectsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "isSuperAdmin"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v5 = {
  "equals": "GENERAL"
},
v6 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v7 = {
  "kind": "Variable",
  "name": "offset",
  "variableName": "offset"
},
v8 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "name": "ASC"
    }
  ]
},
v9 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "equals",
            "variableName": "domainId"
          }
        ],
        "kind": "ObjectValue",
        "name": "domainId"
      },
      {
        "kind": "Literal",
        "name": "type",
        "value": (v5/*: any*/)
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  (v6/*: any*/),
  (v7/*: any*/),
  (v8/*: any*/)
],
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v13 = [
  (v10/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v11/*: any*/),
      (v12/*: any*/)
    ],
    "storageKey": null
  }
],
v14 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "type": (v5/*: any*/)
    }
  },
  (v6/*: any*/),
  (v7/*: any*/),
  (v8/*: any*/),
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v15 = [
  (v10/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v11/*: any*/),
      (v12/*: any*/),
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
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BulkCreateUserFromCSVModalProjectsQuery",
    "selections": [
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v9/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v13/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v14/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v13/*: any*/),
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Operation",
    "name": "BulkCreateUserFromCSVModalProjectsQuery",
    "selections": [
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v9/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v15/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v14/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v15/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "1d8d2ebb8e5ca4b8e63a96eff45f3e31",
    "id": null,
    "metadata": {},
    "name": "BulkCreateUserFromCSVModalProjectsQuery",
    "operationKind": "query",
    "text": "query BulkCreateUserFromCSVModalProjectsQuery(\n  $domainId: UUID!\n  $limit: Int!\n  $offset: Int!\n  $isSuperAdmin: Boolean!\n  $scope: ProjectScope!\n) {\n  adminProjects(filter: {domainId: {equals: $domainId}, type: {equals: GENERAL}}, orderBy: [{name: ASC}], limit: $limit, offset: $offset) @include(if: $isSuperAdmin) {\n    totalCount\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  scopedProjects(scope: $scope, filter: {type: {equals: GENERAL}}, orderBy: [{name: ASC}], limit: $limit, offset: $offset) @skip(if: $isSuperAdmin) {\n    totalCount\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "7075391b5a6d2557ca9e4fc2569b60bd";

export default node;
