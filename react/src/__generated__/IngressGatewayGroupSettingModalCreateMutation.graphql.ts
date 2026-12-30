/**
 * @generated SignedSource<<be032775aac0d7a81829ff8e60287907>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type CreateIngressGatewayGroupInput = {
  allowedClientIps?: ReadonlyArray<string> | null | undefined;
  httpsPorts?: ReadonlyArray<number> | null | undefined;
  isDefault?: boolean;
  name: string;
  network: IngressGatewayGroupNetwork;
  purpose: IngressGatewayGroupPurpose;
  tcpPorts?: ReadonlyArray<number> | null | undefined;
  wildcardDomain?: string | null | undefined;
};
export type IngressGatewayGroupSettingModalCreateMutation$variables = {
  input: CreateIngressGatewayGroupInput;
};
export type IngressGatewayGroupSettingModalCreateMutation$data = {
  readonly adminCreateIngressGatewayGroup: {
    readonly id: string;
  };
};
export type IngressGatewayGroupSettingModalCreateMutation = {
  response: IngressGatewayGroupSettingModalCreateMutation$data;
  variables: IngressGatewayGroupSettingModalCreateMutation$variables;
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
    "concreteType": "IngressGatewayGroup",
    "kind": "LinkedField",
    "name": "adminCreateIngressGatewayGroup",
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
    "name": "IngressGatewayGroupSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayGroupSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "e960c367d0b7e79bfb260693a29a9cfc",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewayGroupSettingModalCreateMutation(\n  $input: CreateIngressGatewayGroupInput!\n) {\n  adminCreateIngressGatewayGroup(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "73af8fde0393f42ea8415432a4ca1cad";

export default node;
