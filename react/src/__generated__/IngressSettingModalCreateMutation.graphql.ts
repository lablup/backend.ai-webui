/**
 * @generated SignedSource<<9a6d490d4679934f3830aec70fc3d99a>>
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
};
export type KubernetesGatewayInput = {
  name: string;
  namespace: string;
};
export type IngressSettingModalCreateMutation$variables = {
  input: CreateIngressGatewayInput;
};
export type IngressSettingModalCreateMutation$data = {
  readonly adminCreateIngressGateway: {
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
    "cacheID": "c17d7438ec2f0077a16a71a365efcde4",
    "id": null,
    "metadata": {},
    "name": "IngressSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressSettingModalCreateMutation(\n  $input: CreateIngressGatewayInput!\n) {\n  adminCreateIngressGateway(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "2d1469016ec20d3ed2a002eea04a7d2d";

export default node;
