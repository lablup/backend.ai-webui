/**
 * @generated SignedSource<<47273d5f7967273db8e6c4211d96cc5f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentSettingModalTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentSettingModalTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentSettingModal_deployment">;
  } | null | undefined;
};
export type DeploymentSettingModalTestQuery = {
  response: DeploymentSettingModalTestQuery$data;
  variables: DeploymentSettingModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-0000-0000-000000000001"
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
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v3 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentSettingModalTestQuery",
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
            "name": "DeploymentSettingModal_deployment"
          }
        ],
        "storageKey": "deployment(id:\"00000000-0000-0000-0000-000000000001\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentSettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "tags",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "openToPublic",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "replicaCount",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "desiredReplicaCount",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "managedBy",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "deployment(id:\"00000000-0000-0000-0000-000000000001\")"
      }
    ]
  },
  "params": {
    "cacheID": "9b56ce7eb82c3489e62d40762c48e865",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Deployment"
        },
        "deployment.desiredReplicaCount": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Int"
        },
        "deployment.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "deployment.id": (v3/*: any*/),
        "deployment.managedBy": {
          "enumValues": [
            "MODEL_DEPLOYMENT"
          ],
          "nullable": true,
          "plural": false,
          "type": "DeploymentManager"
        },
        "deployment.name": (v4/*: any*/),
        "deployment.openToPublic": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "deployment.replicaCount": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Int"
        },
        "deployment.resourceGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourceGroup"
        },
        "deployment.resourceGroup.id": (v3/*: any*/),
        "deployment.resourceGroup.name": (v4/*: any*/),
        "deployment.tags": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "String"
        }
      }
    },
    "name": "DeploymentSettingModalTestQuery",
    "operationKind": "query",
    "text": "query DeploymentSettingModalTestQuery {\n  deployment(id: \"00000000-0000-0000-0000-000000000001\") {\n    ...DeploymentSettingModal_deployment\n    id\n  }\n}\n\nfragment DeploymentSettingModal_deployment on Deployment {\n  id\n  entityId\n  name\n  tags\n  openToPublic\n  replicaCount\n  desiredReplicaCount\n  managedBy\n  resourceGroup {\n    id\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "327cdf74c64a39c13dfe9191ba500f88";

export default node;
