/**
 * @generated SignedSource<<bd79b64687135b58d29fbdfa34c27083>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectResourceGroupNameSelectDefaultQuery$variables = {
  projectIds: ReadonlyArray<string>;
  skip: boolean;
};
export type ProjectResourceGroupNameSelectDefaultQuery$data = {
  readonly defaults?: {
    readonly items: ReadonlyArray<{
      readonly name: string;
    }>;
  };
  readonly firsts?: {
    readonly items: ReadonlyArray<{
      readonly name: string;
    }>;
  };
};
export type ProjectResourceGroupNameSelectDefaultQuery = {
  response: ProjectResourceGroupNameSelectDefaultQuery$data;
  variables: ProjectResourceGroupNameSelectDefaultQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectIds"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v2 = {
  "fields": [
    {
      "kind": "Variable",
      "name": "projectIds",
      "variableName": "projectIds"
    }
  ],
  "kind": "ObjectValue",
  "name": "scope"
},
v3 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isActive": true,
      "isDefault": true
    }
  },
  (v1/*: any*/),
  (v2/*: any*/)
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "ResourceGroup",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/)
    ],
    "storageKey": null
  }
],
v6 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isActive": true
    }
  },
  (v1/*: any*/),
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "name": "ASC"
      }
    ]
  },
  (v2/*: any*/)
],
v7 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "ResourceGroup",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/),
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
    "name": "ProjectResourceGroupNameSelectDefaultQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "defaults",
            "args": (v3/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "scopedResourceGroups",
            "plural": false,
            "selections": (v5/*: any*/),
            "storageKey": null
          },
          {
            "alias": "firsts",
            "args": (v6/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "scopedResourceGroups",
            "plural": false,
            "selections": (v5/*: any*/),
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
    "name": "ProjectResourceGroupNameSelectDefaultQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": "defaults",
            "args": (v3/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "scopedResourceGroups",
            "plural": false,
            "selections": (v7/*: any*/),
            "storageKey": null
          },
          {
            "alias": "firsts",
            "args": (v6/*: any*/),
            "concreteType": "ResourceGroupPage",
            "kind": "LinkedField",
            "name": "scopedResourceGroups",
            "plural": false,
            "selections": (v7/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "0d80d7bf2b7524201d797ab9e5ee64c8",
    "id": null,
    "metadata": {},
    "name": "ProjectResourceGroupNameSelectDefaultQuery",
    "operationKind": "query",
    "text": "query ProjectResourceGroupNameSelectDefaultQuery(\n  $projectIds: [UUID!]!\n  $skip: Boolean!\n) {\n  defaults: scopedResourceGroups(scope: {projectIds: $projectIds}, filter: {isActive: true, isDefault: true}, limit: 1) @skip(if: $skip) {\n    items {\n      name\n      id\n    }\n  }\n  firsts: scopedResourceGroups(scope: {projectIds: $projectIds}, filter: {isActive: true}, orderBy: [{name: ASC}], limit: 1) @skip(if: $skip) {\n    items {\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e7d01dee63236e02332db0118c8a5ebf";

export default node;
