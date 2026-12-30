/**
 * @generated SignedSource<<923c4659708089a4a35754816ba8722f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateIngressInput = {
  executionEnvironmentId: string;
  gateway?: IngressGatewayInput | null | undefined;
  ingressGroupId: string;
  kind: string;
};
export type IngressGatewayInput = {
  name: string;
  namespace: string;
};
export type IngressSettingModalCreateMutation$variables = {
  input: CreateIngressInput;
};
export type IngressSettingModalCreateMutation$data = {
  readonly adminCreateIngress: {
    readonly id: string;
  };
};
export type IngressSettingModalCreateMutation = {
  response: IngressSettingModalCreateMutation$data;
  variables: IngressSettingModalCreateMutation$variables;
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
    "concreteType": "Ingress",
    "kind": "LinkedField",
    "name": "adminCreateIngress",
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
    "name": "IngressSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "de71a15b5bc61b8345da41b15545dd8b",
    "id": null,
    "metadata": {},
    "name": "IngressSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressSettingModalCreateMutation(\n  $input: CreateIngressInput!\n) {\n  adminCreateIngress(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "13db37127230947ebd57faab8f729fbf";

export default node;
