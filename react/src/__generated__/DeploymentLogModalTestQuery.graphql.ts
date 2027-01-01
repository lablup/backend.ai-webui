/**
 * @generated SignedSource<<59b661ea022a54fbd9ecec7f43fd5e30>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentLogModalTestQuery$variables = Record<PropertyKey, never>;
export type DeploymentLogModalTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentLogModal_deployment">;
  } | null | undefined;
};
export type DeploymentLogModalTestQuery = {
  response: DeploymentLogModalTestQuery$data;
  variables: DeploymentLogModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "deployment"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentLogModalTestQuery",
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
            "name": "DeploymentLogModal_deployment"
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
    "name": "DeploymentLogModalTestQuery",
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "terminatedAt",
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
        "storageKey": "deployment(id:\"deployment\")"
      }
    ]
  },
  "params": {
    "cacheID": "dffdae53ef0fde0ba11e2a202c8bf6ae",
    "id": null,
    "metadata": {},
    "name": "DeploymentLogModalTestQuery",
    "operationKind": "query",
    "text": "query DeploymentLogModalTestQuery {\n  deployment(id: \"deployment\") {\n    ...DeploymentLogModal_deployment\n    id\n  }\n}\n\nfragment DeploymentLogModal_deployment on Deployment {\n  entityId\n  name\n  terminatedAt\n}\n"
  }
};
})();

(node as any).hash = "b8dbfb3f319165539523fea83e491cf5";

export default node;
