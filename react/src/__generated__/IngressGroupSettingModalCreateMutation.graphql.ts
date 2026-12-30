/**
 * @generated SignedSource<<c7736784c009d8f5ee271591074885c4>>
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
export type IngressGroupSettingModalCreateMutation$variables = {
  input: CreateIngressGatewayGroupInput;
};
export type IngressGroupSettingModalCreateMutation$data = {
  readonly adminCreateIngressGatewayGroup: {
    readonly id: string;
  };
};
export type IngressGroupSettingModalCreateMutation = {
  response: IngressGroupSettingModalCreateMutation$data;
  variables: IngressGroupSettingModalCreateMutation$variables;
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
    "name": "IngressGroupSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "05ce3f32fd8e66b4f783527c21ac4d7d",
    "id": null,
    "metadata": {},
    "name": "IngressGroupSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupSettingModalCreateMutation(\n  $input: CreateIngressGatewayGroupInput!\n) {\n  adminCreateIngressGatewayGroup(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "37e717655c6cd9ce2c83a8dc2e03a232";

export default node;
