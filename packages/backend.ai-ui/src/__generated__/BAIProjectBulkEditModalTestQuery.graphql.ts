/**
 * @generated SignedSource<<ce51f7f43d94e9f55f4a7f2597582f9d>>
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
  readonly group_node: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIProjectBulkEditModalFragment">;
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
    "name": "id",
    "value": "global-1"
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
        "concreteType": "GroupNode",
        "kind": "LinkedField",
        "name": "group_node",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIProjectBulkEditModalFragment"
          }
        ],
        "storageKey": "group_node(id:\"global-1\")"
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
        "concreteType": "GroupNode",
        "kind": "LinkedField",
        "name": "group_node",
        "plural": false,
        "selections": [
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
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "group_node(id:\"global-1\")"
      }
    ]
  },
  "params": {
    "cacheID": "9184ca1915ca46169bbbf566099fbb5d",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "group_node": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "GroupNode"
        },
        "group_node.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "group_node.name": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "group_node.row_id": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "UUID"
        }
      }
    },
    "name": "BAIProjectBulkEditModalTestQuery",
    "operationKind": "query",
    "text": "query BAIProjectBulkEditModalTestQuery {\n  group_node(id: \"global-1\") {\n    ...BAIProjectBulkEditModalFragment\n    id\n  }\n}\n\nfragment BAIProjectBulkEditModalFragment on GroupNode {\n  name\n  row_id\n}\n"
  }
};
})();

(node as any).hash = "8e4ea876681a8992021da9059238e27c";

export default node;
