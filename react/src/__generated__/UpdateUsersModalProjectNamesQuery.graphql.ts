/**
 * @generated SignedSource<<2b4dd9da27d32696cdbc6c67afdb1708>>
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
export type UpdateUsersModalProjectNamesQuery$variables = {
  ids: ReadonlyArray<string>;
  isSuperAdmin: boolean;
  scope: ProjectScope;
};
export type UpdateUsersModalProjectNamesQuery$data = {
  readonly adminProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
  readonly scopedProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
};
export type UpdateUsersModalProjectNamesQuery = {
  response: UpdateUsersModalProjectNamesQuery$data;
  variables: UpdateUsersModalProjectNamesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "isSuperAdmin"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "scope"
  }
],
v1 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "in",
          "variableName": "ids"
        }
      ],
      "kind": "ObjectValue",
      "name": "entityId"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v2 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v3 = [
  (v1/*: any*/),
  (v2/*: any*/)
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v6 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/),
      (v5/*: any*/)
    ],
    "storageKey": null
  }
],
v7 = [
  (v1/*: any*/),
  (v2/*: any*/),
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v8 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/),
      (v5/*: any*/),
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "UpdateUsersModalProjectNamesQuery",
    "selections": [
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v6/*: any*/),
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
            "args": (v7/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v6/*: any*/),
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UpdateUsersModalProjectNamesQuery",
    "selections": [
      {
        "condition": "isSuperAdmin",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "adminProjects",
            "plural": false,
            "selections": (v8/*: any*/),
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
            "args": (v7/*: any*/),
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "scopedProjects",
            "plural": false,
            "selections": (v8/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "e68fbe60d42c448fdad4a9f6cf49ea1e",
    "id": null,
    "metadata": {},
    "name": "UpdateUsersModalProjectNamesQuery",
    "operationKind": "query",
    "text": "query UpdateUsersModalProjectNamesQuery(\n  $ids: [UUID!]!\n  $isSuperAdmin: Boolean!\n  $scope: ProjectScope!\n) {\n  adminProjects(filter: {entityId: {in: $ids}}, limit: 100) @include(if: $isSuperAdmin) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  scopedProjects(scope: $scope, filter: {entityId: {in: $ids}}, limit: 100) @skip(if: $isSuperAdmin) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "2ea55da3f63c6ceb50a9ee0837afcacc";

export default node;
