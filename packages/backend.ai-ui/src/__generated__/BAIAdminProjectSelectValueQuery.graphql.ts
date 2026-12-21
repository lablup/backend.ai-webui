/**
 * @generated SignedSource<<a0ece2d5858cc31e1c0e7fc88c250f6f>>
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
export type BAIAdminProjectSelectValueQuery$variables = {
  projectIds: ReadonlyArray<string>;
  scope: ProjectScope;
  skipAdmin: boolean;
  skipScoped: boolean;
};
export type BAIAdminProjectSelectValueQuery$data = {
  readonly adminProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
  readonly scopedProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type BAIAdminProjectSelectValueQuery = {
  response: BAIAdminProjectSelectValueQuery$data;
  variables: BAIAdminProjectSelectValueQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectIds"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipAdmin"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipScoped"
},
v4 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "in",
          "variableName": "projectIds"
        }
      ],
      "kind": "ObjectValue",
      "name": "entityId"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v5 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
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
      }
    ],
    "storageKey": null
  }
],
v7 = [
  {
    "condition": "skipAdmin",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          (v4/*: any*/),
          (v5/*: any*/)
        ],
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
    "condition": "skipScoped",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          (v4/*: any*/),
          (v5/*: any*/),
          {
            "kind": "Variable",
            "name": "scope",
            "variableName": "scope"
          }
        ],
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "scopedProjects",
        "plural": false,
        "selections": (v6/*: any*/),
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIAdminProjectSelectValueQuery",
    "selections": (v7/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIAdminProjectSelectValueQuery",
    "selections": (v7/*: any*/)
  },
  "params": {
    "cacheID": "2225646f8af142caa89517cec1c6a20d",
    "id": null,
    "metadata": {},
    "name": "BAIAdminProjectSelectValueQuery",
    "operationKind": "query",
    "text": "query BAIAdminProjectSelectValueQuery(\n  $projectIds: [UUID!]!\n  $skipAdmin: Boolean!\n  $skipScoped: Boolean!\n  $scope: ProjectScope!\n) {\n  adminProjects(filter: {entityId: {in: $projectIds}}, limit: 100) @skip(if: $skipAdmin) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n  scopedProjects(scope: $scope, filter: {entityId: {in: $projectIds}}, limit: 100) @skip(if: $skipScoped) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a82a9ff54618bc87743629bab5a31dc0";

export default node;
