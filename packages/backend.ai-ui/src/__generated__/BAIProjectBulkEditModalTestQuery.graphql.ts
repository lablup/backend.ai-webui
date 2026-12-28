/**
 * @generated SignedSource<<204310b54e9b23dce31f3535f1fcecef>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIProjectBulkEditModalTestQuery$variables = Record<PropertyKey, never>;
export type BAIProjectBulkEditModalTestQuery$data = {
  readonly group_nodes: {
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly " $fragmentSpreads": FragmentRefs<"BAIProjectBulkEditModalFragment">;
      } | null | undefined;
    } | null | undefined>;
  } | null | undefined;
};
export type BAIProjectBulkEditModalTestQuery = {
  response: BAIProjectBulkEditModalTestQuery$data;
  variables: BAIProjectBulkEditModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 2
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIProjectBulkEditModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "GroupConnection",
        "kind": "LinkedField",
        "name": "group_nodes",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "GroupEdge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "GroupNode",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": [
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIProjectBulkEditModalFragment"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "group_nodes(first:2)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIProjectBulkEditModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "GroupConnection",
        "kind": "LinkedField",
        "name": "group_nodes",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "GroupEdge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "GroupNode",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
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
                    "name": "name",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "row_id",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "group_nodes(first:2)"
      }
    ]
  },
  "params": {
    "cacheID": "d41ab250238195152dac4f7d68aa0e7d",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "group_nodes": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "GroupConnection"
        },
        "group_nodes.edges": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "GroupEdge"
        },
        "group_nodes.edges.node": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "GroupNode"
        },
        "group_nodes.edges.node.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "group_nodes.edges.node.name": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "group_nodes.edges.node.row_id": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "UUID"
        }
      }
    },
    "name": "BAIProjectBulkEditModalTestQuery",
    "operationKind": "query",
    "text": "query BAIProjectBulkEditModalTestQuery {\n  group_nodes(first: 2) {\n    edges {\n      node {\n        ...BAIProjectBulkEditModalFragment\n        id\n      }\n    }\n  }\n}\n\nfragment BAIProjectBulkEditModalFragment on GroupNode {\n  id\n  name\n  row_id\n}\n"
  }
};
})();

(node as any).hash = "927feb6d681d7b785ba6726cf8bb831e";

export default node;
