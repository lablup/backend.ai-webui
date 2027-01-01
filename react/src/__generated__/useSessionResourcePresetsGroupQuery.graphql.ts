/**
 * @generated SignedSource<<eba3e1cbde01bd353497ff47ba3d8c77>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useSessionResourcePresetsGroupQuery$variables = {
  name: string;
  projectId: string;
  projectIds: ReadonlyArray<string>;
  skipLinked: boolean;
  skipUsable: boolean;
};
export type useSessionResourcePresetsGroupQuery$data = {
  readonly project?: {
    readonly usableResourceGroups: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
      }>;
    };
  } | null | undefined;
  readonly scopedResourceGroups?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type useSessionResourcePresetsGroupQuery = {
  response: useSessionResourcePresetsGroupQuery$data;
  variables: useSessionResourcePresetsGroupQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "name"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectIds"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipLinked"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipUsable"
},
v5 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "equals",
          "variableName": "name"
        }
      ],
      "kind": "ObjectValue",
      "name": "name"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v6 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v7 = [
  (v5/*: any*/),
  (v6/*: any*/),
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "projectIds",
        "variableName": "projectIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v9 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "ResourceGroup",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v8/*: any*/)
    ],
    "storageKey": null
  }
],
v10 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v11 = [
  (v5/*: any*/),
  (v6/*: any*/)
],
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v13 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "ResourceGroup",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v8/*: any*/),
      (v12/*: any*/)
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
    "name": "useSessionResourcePresetsGroupQuery",
    "selections": [
      {
        "condition": "skipLinked",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v7/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "scopedResourceGroups",
            "plural": false,
            "selections": (v9/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipUsable",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v10/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v11/*: any*/),
                "concreteType": "ResourceGroupPage",
                "kind": "LinkedField",
                "name": "usableResourceGroups",
                "plural": false,
                "selections": (v9/*: any*/),
                "storageKey": null
              }
            ],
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
      (v2/*: any*/),
      (v1/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Operation",
    "name": "useSessionResourcePresetsGroupQuery",
    "selections": [
      {
        "condition": "skipLinked",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v7/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "scopedResourceGroups",
            "plural": false,
            "selections": (v13/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "skipUsable",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v10/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v11/*: any*/),
                "concreteType": "ResourceGroupPage",
                "kind": "LinkedField",
                "name": "usableResourceGroups",
                "plural": false,
                "selections": (v13/*: any*/),
                "storageKey": null
              },
              (v12/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "4d61369d2f4bf2464f9c6d5e38d03a1e",
    "id": null,
    "metadata": {},
    "name": "useSessionResourcePresetsGroupQuery",
    "operationKind": "query",
    "text": "query useSessionResourcePresetsGroupQuery(\n  $projectIds: [UUID!]!\n  $projectId: UUID!\n  $name: String!\n  $skipLinked: Boolean!\n  $skipUsable: Boolean!\n) {\n  scopedResourceGroups(scope: {projectIds: $projectIds}, filter: {name: {equals: $name}}, limit: 1) @skip(if: $skipLinked) {\n    items {\n      entityId\n      id\n    }\n  }\n  project(id: $projectId) @skip(if: $skipUsable) {\n    usableResourceGroups(filter: {name: {equals: $name}}, limit: 1) {\n      items {\n        entityId\n        id\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "4e3d846ef20596e9c2c8cd607a9ba5bf";

export default node;
