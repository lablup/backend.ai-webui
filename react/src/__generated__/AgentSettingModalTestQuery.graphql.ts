/**
 * @generated SignedSource<<df0a32ba73daebc36bd707263109405c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AgentSettingModalTestQuery$variables = Record<PropertyKey, never>;
export type AgentSettingModalTestQuery$data = {
  readonly agent_nodes: {
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly scaling_group: string | null | undefined;
        readonly " $fragmentSpreads": FragmentRefs<"AgentSettingModalFragment">;
      } | null | undefined;
    } | null | undefined>;
  } | null | undefined;
};
export type AgentSettingModalTestQuery = {
  response: AgentSettingModalTestQuery$data;
  variables: AgentSettingModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "first",
    "value": 1
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "scaling_group",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "AgentSettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "AgentConnection",
        "kind": "LinkedField",
        "name": "agent_nodes",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "AgentEdge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "AgentNode",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": [
                  (v1/*: any*/),
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "AgentSettingModalFragment"
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "agent_nodes(first:1)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "AgentSettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "AgentConnection",
        "kind": "LinkedField",
        "name": "agent_nodes",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "AgentEdge",
            "kind": "LinkedField",
            "name": "edges",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "AgentNode",
                "kind": "LinkedField",
                "name": "node",
                "plural": false,
                "selections": [
                  (v1/*: any*/),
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
                    "name": "schedulable",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "agent_nodes(first:1)"
      }
    ]
  },
  "params": {
    "cacheID": "a69737df77231aff4975ea2b706a4801",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "agent_nodes": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "AgentConnection"
        },
        "agent_nodes.edges": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "AgentEdge"
        },
        "agent_nodes.edges.node": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "AgentNode"
        },
        "agent_nodes.edges.node.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "agent_nodes.edges.node.scaling_group": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "agent_nodes.edges.node.schedulable": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Boolean"
        }
      }
    },
    "name": "AgentSettingModalTestQuery",
    "operationKind": "query",
    "text": "query AgentSettingModalTestQuery {\n  agent_nodes(first: 1) {\n    edges {\n      node {\n        scaling_group\n        ...AgentSettingModalFragment\n        id\n      }\n    }\n  }\n}\n\nfragment AgentSettingModalFragment on AgentNode {\n  id\n  scaling_group\n  schedulable\n}\n"
  }
};
})();

(node as any).hash = "28161cf4b3e011b82612a9b6c626b2aa";

export default node;
