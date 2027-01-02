/**
 * @generated SignedSource<<bf8d9827d42a974dc0999ce916056750>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressPortEnforcement = "PREFERRED" | "STRICT" | "%future added value";
export type CreateDeploymentIngressInput = {
  frontends: ReadonlyArray<CreateIngressFrontendInput>;
  targetPort?: number | null | undefined;
};
export type CreateIngressFrontendInput = {
  ingressGatewayGroupId: string;
  port?: number | null | undefined;
  portEnforcement?: IngressPortEnforcement | null | undefined;
  subdomain?: string | null | undefined;
};
export type DeploymentAddressAddModalCreateAppMutation$variables = {
  deploymentId: string;
  input: CreateDeploymentIngressInput;
};
export type DeploymentAddressAddModalCreateAppMutation$data = {
  readonly createDeploymentIngress: {
    readonly id: string;
  };
};
export type DeploymentAddressAddModalCreateAppMutation = {
  response: DeploymentAddressAddModalCreateAppMutation$data;
  variables: DeploymentAddressAddModalCreateAppMutation$variables;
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
    "concreteType": "Ingress",
    "kind": "LinkedField",
    "name": "createDeploymentIngress",
    "plural": false,
    "selections": [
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentAddressAddModalCreateAppMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAddressAddModalCreateAppMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "cb4ccef04d84d30aafabb0df9c05bc2e",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressAddModalCreateAppMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentAddressAddModalCreateAppMutation(\n  $deploymentId: UUID!\n  $input: CreateDeploymentIngressInput!\n) {\n  createDeploymentIngress(deploymentId: $deploymentId, input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "3c3f28a985f0855c83f211a3c033d298";

export default node;
