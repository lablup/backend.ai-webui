/**
 * @generated SignedSource<<17ff166da9891aa458bca8594201b40c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type CreateIngressFrontendInput = {
  ingressGatewayGroupId: string;
  port?: number | null | undefined;
  subdomain?: string | null | undefined;
  targetPort: number;
};
export type DeploymentAddressAddModalMutation$variables = {
  deploymentId: string;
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
    "name": "deploymentId"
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
        "name": "deploymentId",
        "variableName": "deploymentId"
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
    "cacheID": "463d828f4bc21e35beb74f99a04b3efa",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressAddModalMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentAddressAddModalMutation(\n  $deploymentId: UUID!\n  $input: CreateIngressFrontendInput!\n) {\n  createIngressFrontend(deploymentId: $deploymentId, input: $input) {\n    fieldId\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "13dd122ddc6ec7c9967cd81d78cd5454";

export default node;
