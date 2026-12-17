/**
 * @generated SignedSource<<0a8dc112f71cfdf9b27ce5054ca28cdd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ProjectAllocationsPanelQuery$variables = {
  domainId: string;
  limit: number;
  offset: number;
};
export type ProjectAllocationsPanelQuery$data = {
  readonly projects: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
    readonly totalCount: number;
  }, unknown>;
};
export type ProjectAllocationsPanelQuery = {
  response: ProjectAllocationsPanelQuery$data;
  variables: ProjectAllocationsPanelQuery$variables;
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
    "kind": "Literal",
    "name": "filter",
    "value": {
      "state": {
        "equals": "READY"
      }
    }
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
  },
  {
    "fields": [
      {
        "items": [
          {
            "kind": "Variable",
            "name": "domainIds.0",
            "variableName": "domainId"
          }
        ],
        "kind": "ListValue",
        "name": "domainIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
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
    "name": "ProjectAllocationsPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": "projects",
          "args": (v1/*: any*/),
          "concreteType": "ProjectPage",
          "kind": "LinkedField",
          "name": "scopedProjects",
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
    "name": "ProjectAllocationsPanelQuery",
    "selections": [
      {
        "alias": "projects",
        "args": (v1/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "scopedProjects",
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
    "cacheID": "cba57073792a0d1d1f44589e30ca1d0e",
    "id": null,
    "metadata": {},
    "name": "ProjectAllocationsPanelQuery",
    "operationKind": "query",
    "text": "query ProjectAllocationsPanelQuery(\n  $domainId: UUID!\n  $limit: Int!\n  $offset: Int!\n) {\n  projects: scopedProjects(scope: {domainIds: [$domainId]}, filter: {state: {equals: READY}}, orderBy: [{name: ASC}], limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5ade30ce6c9cde209a7845a848c42f14";

export default node;
