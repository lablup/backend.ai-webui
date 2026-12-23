/**
 * @generated SignedSource<<b0b288ed5bb2654893fd852bb4f08751>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentLogButtonTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentLogButtonTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentLogButton_deployment">;
  } | null | undefined;
};
export type DeploymentLogButtonTestQuery = {
  response: DeploymentLogButtonTestQuery$data;
  variables: DeploymentLogButtonTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "deployment"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentLogButtonTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentLogButton_deployment"
          }
        ],
        "storageKey": "deployment(id:\"deployment\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentLogButtonTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "alias": "logReplicas",
            "args": [
              {
                "kind": "Literal",
                "name": "filter",
                "value": {
                  "state": {
                    "equals": "RUNNING"
                  }
                }
              },
              {
                "kind": "Literal",
                "name": "limit",
                "value": 100
              },
              {
                "kind": "Literal",
                "name": "orderBy",
                "value": [
                  {
                    "createdAt": "DESC"
                  }
                ]
              }
            ],
            "concreteType": "ReplicaPage",
            "kind": "LinkedField",
            "name": "replicas",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Replica",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Session",
                    "kind": "LinkedField",
                    "name": "session",
                    "plural": false,
                    "selections": [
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
                      },
                      (v1/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v1/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "replicas(filter:{\"state\":{\"equals\":\"RUNNING\"}},limit:100,orderBy:[{\"createdAt\":\"DESC\"}])"
          },
          (v1/*: any*/)
        ],
        "storageKey": "deployment(id:\"deployment\")"
      }
    ]
  },
  "params": {
    "cacheID": "abac69c1098f888961d44486c6b08ba3",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Deployment"
        },
        "deployment.id": (v2/*: any*/),
        "deployment.logReplicas": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ReplicaPage"
        },
        "deployment.logReplicas.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Replica"
        },
        "deployment.logReplicas.items.id": (v2/*: any*/),
        "deployment.logReplicas.items.session": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Session"
        },
        "deployment.logReplicas.items.session.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "deployment.logReplicas.items.session.id": (v2/*: any*/),
        "deployment.logReplicas.items.session.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "DeploymentLogButtonTestQuery",
    "operationKind": "query",
    "text": "query DeploymentLogButtonTestQuery {\n  deployment(id: \"deployment\") {\n    ...DeploymentLogButton_deployment\n    id\n  }\n}\n\nfragment DeploymentLogButton_deployment on Deployment {\n  logReplicas: replicas(filter: {state: {equals: RUNNING}}, orderBy: [{createdAt: DESC}], limit: 100) {\n    items {\n      session {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "251a65e8906d304ae89c4c76a3e6084d";

export default node;
