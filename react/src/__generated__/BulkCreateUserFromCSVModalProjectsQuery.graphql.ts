/**
 * @generated SignedSource<<a0cb9bbede0d3ebb46e77ac4cb87dee4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BulkCreateUserFromCSVModalProjectsQuery$variables = {
  domainId: string;
  limit: number;
  offset: number;
};
export type BulkCreateUserFromCSVModalProjectsQuery$data = {
  readonly adminProjects: {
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
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "domainId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "offset"
  }
],
v1 = [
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
        "value": {
          "equals": "GENERAL"
        }
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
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
    "name": "BulkCreateUserFromCSVModalProjectsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "adminProjects",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BulkCreateUserFromCSVModalProjectsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "adminProjects",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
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
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "27becf0ea72002d4ae734012e84d0687",
    "id": null,
    "metadata": {},
    "name": "BulkCreateUserFromCSVModalProjectsQuery",
    "operationKind": "query",
    "text": "query BulkCreateUserFromCSVModalProjectsQuery(\n  $domainId: UUID!\n  $limit: Int!\n  $offset: Int!\n) {\n  adminProjects(filter: {domainId: {equals: $domainId}, type: {equals: GENERAL}}, orderBy: [{name: ASC}], limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "eefd678d5400c937e5a07bb077da2337";

export default node;
