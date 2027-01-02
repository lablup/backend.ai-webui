/**
 * @generated SignedSource<<0f89a310c0b90b6c5287ef3515605792>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressPortEnforcement = "PREFERRED" | "STRICT" | "%future added value";
export type CreateIngressFrontendInput = {
  ingressGatewayGroupId: string;
  port?: number | null | undefined;
  portEnforcement?: IngressPortEnforcement | null | undefined;
  subdomain?: string | null | undefined;
};
export type DeploymentAddressAddModalMutation$variables = {
  ingressId: string;
  input: CreateIngressFrontendInput;
};
export type DeploymentAddressAddModalMutation$data = {
  readonly createIngressFrontend: {
    readonly fieldId: string;
    readonly state: IngressFrontendState;
  };
};
export type DeploymentAddressAddModalMutation = {
  response: DeploymentAddressAddModalMutation$data;
  variables: DeploymentAddressAddModalMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ingressId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "ingressId",
        "variableName": "ingressId"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "IngressFrontend",
    "kind": "LinkedField",
    "name": "createIngressFrontend",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "fieldId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "state",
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
    "name": "DeploymentAddressAddModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAddressAddModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "405e85c6e2b369f5a1ee984b0ffa1d2f",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressAddModalMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentAddressAddModalMutation(\n  $ingressId: UUID!\n  $input: CreateIngressFrontendInput!\n) {\n  createIngressFrontend(ingressId: $ingressId, input: $input) {\n    fieldId\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "74058d3012a86037efc2fb32aa9b2193";

export default node;
