/**
 * @generated SignedSource<<df2af07d8ab757273fb0581c36e31ef5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentBasicInfoCardTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentBasicInfoCardTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentBasicInfoCard_deployment">;
  } | null | undefined;
};
export type DeploymentBasicInfoCardTestQuery = {
  response: DeploymentBasicInfoCardTestQuery$data;
  variables: DeploymentBasicInfoCardTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "11111111-1111-1111-1111-111111111111"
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
v3 = [
  (v2/*: any*/),
  (v1/*: any*/)
],
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentBasicInfoCardTestQuery",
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
            "name": "DeploymentBasicInfoCard_deployment"
          }
        ],
        "storageKey": "deployment(id:\"11111111-1111-1111-1111-111111111111\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DeploymentBasicInfoCardTestQuery",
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
            "name": "state",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "desiredState",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "targetRevisionId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "projectId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "url",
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
            "name": "managedBy",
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
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": (v3/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Domain",
            "kind": "LinkedField",
            "name": "domain",
            "plural": false,
            "selections": (v3/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": (v3/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": [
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
                    "key": "ASC"
                  }
                ]
              }
            ],
            "concreteType": "EntityLabelPage",
            "kind": "LinkedField",
            "name": "entityLabels",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "EntityLabel",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "key",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "value",
                    "storageKey": null
                  },
                  (v1/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "fieldId",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "tags",
            "storageKey": null
          }
        ],
        "storageKey": "deployment(id:\"11111111-1111-1111-1111-111111111111\")"
      }
    ]
  },
  "params": {
    "cacheID": "49cdd3359f60fbacc4f73e58494bf634",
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
        "deployment.desiredState": {
          "enumValues": [
            "READY",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "DeploymentDesiredState"
        },
        "deployment.domain": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Domain"
        },
        "deployment.domain.id": (v4/*: any*/),
        "deployment.domain.name": (v5/*: any*/),
        "deployment.entityId": (v6/*: any*/),
        "deployment.entityLabels": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "EntityLabelPage"
        },
        "deployment.entityLabels.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "EntityLabel"
        },
        "deployment.entityLabels.items.fieldId": (v6/*: any*/),
        "deployment.entityLabels.items.id": (v4/*: any*/),
        "deployment.entityLabels.items.key": (v5/*: any*/),
        "deployment.entityLabels.items.value": (v5/*: any*/),
        "deployment.id": (v4/*: any*/),
        "deployment.managedBy": {
          "enumValues": [
            "MODEL_DEPLOYMENT"
          ],
          "nullable": true,
          "plural": false,
          "type": "DeploymentManager"
        },
        "deployment.name": (v5/*: any*/),
        "deployment.openToPublic": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "deployment.project": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Project"
        },
        "deployment.project.id": (v4/*: any*/),
        "deployment.project.name": (v5/*: any*/),
        "deployment.projectId": (v6/*: any*/),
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
        "deployment.resourceGroup.id": (v4/*: any*/),
        "deployment.resourceGroup.name": (v5/*: any*/),
        "deployment.state": {
          "enumValues": [
            "PENDING",
            "DEPLOYING",
            "ROLLING_BACK",
            "READY",
            "TERMINATING",
            "TERMINATED"
          ],
          "nullable": false,
          "plural": false,
          "type": "DeploymentState"
        },
        "deployment.tags": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "String"
        },
        "deployment.targetRevisionId": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "UUID"
        },
        "deployment.url": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "DeploymentBasicInfoCardTestQuery",
    "operationKind": "query",
    "text": "query DeploymentBasicInfoCardTestQuery {\n  deployment(id: \"11111111-1111-1111-1111-111111111111\") {\n    ...DeploymentBasicInfoCard_deployment\n    id\n  }\n}\n\nfragment BAIDeploymentTagTokens_deployment on Deployment {\n  tags\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n\nfragment DeploymentBasicInfoCard_deployment on Deployment {\n  id\n  entityId\n  name\n  state\n  desiredState\n  targetRevisionId\n  projectId\n  url\n  openToPublic\n  managedBy\n  replicaCount\n  desiredReplicaCount\n  project {\n    name\n    id\n  }\n  domain {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n  ...DeploymentSettingModal_deployment\n  ...BAIDeploymentTagTokens_deployment\n}\n\nfragment DeploymentSettingModal_deployment on Deployment {\n  id\n  entityId\n  name\n  tags\n  openToPublic\n  replicaCount\n  desiredReplicaCount\n  managedBy\n  resourceGroup {\n    id\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "09a5fe701f90eb4a382e948853a8772c";

export default node;
