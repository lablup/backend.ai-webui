/**
 * @generated SignedSource<<f1389b0f803c9dafc35cd787f00cbbd2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateIngressGatewayInput = {
  executionEnvironmentId: string;
  gateway?: KubernetesGatewayInput | null | undefined;
  ingressGatewayGroupId: string;
  kind: string;
  settings?: unknown | null | undefined;
};
export type KubernetesGatewayInput = {
  name: string;
  namespace: string;
};
export type IngressGatewaySettingModalCreateMutation$variables = {
  input: CreateIngressGatewayInput;
};
export type IngressGatewaySettingModalCreateMutation$data = {
  readonly adminCreateIngressGateway: {
    readonly id: string;
  };
};
export type IngressGatewaySettingModalCreateMutation = {
  response: IngressGatewaySettingModalCreateMutation$data;
  variables: IngressGatewaySettingModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "IngressGateway",
    "kind": "LinkedField",
    "name": "adminCreateIngressGateway",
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
    "name": "IngressGatewaySettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewaySettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "804c8f6d3c82f1f3bb4c0bb9d7960f48",
    "id": null,
    "metadata": {},
    "name": "IngressGatewaySettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewaySettingModalCreateMutation(\n  $input: CreateIngressGatewayInput!\n) {\n  adminCreateIngressGateway(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "3629a4b2fccea9db51c18341af0fe972";

export default node;
