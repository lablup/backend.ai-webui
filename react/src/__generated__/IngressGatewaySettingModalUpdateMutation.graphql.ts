/**
 * @generated SignedSource<<4df79de1ffca452bbe32d3c8e94b65f4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayAuthState = "APPLIED" | "FAILED" | "PENDING" | "%future added value";
export type UpdateIngressGatewayInput = {
  gateway?: KubernetesGatewayInput | null | undefined;
  kind?: string | null | undefined;
  settings?: unknown | null | undefined;
};
export type KubernetesGatewayInput = {
  name: string;
  namespace: string;
};
export type IngressGatewaySettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateIngressGatewayInput;
};
export type IngressGatewaySettingModalUpdateMutation$data = {
  readonly updateIngressGateway: {
    readonly authFailureReason: string | null | undefined;
    readonly authState: IngressGatewayAuthState | null | undefined;
    readonly gateway: {
      readonly name: string;
      readonly namespace: string;
    } | null | undefined;
    readonly id: string;
  };
};
export type IngressGatewaySettingModalUpdateMutation = {
  response: IngressGatewaySettingModalUpdateMutation$data;
  variables: IngressGatewaySettingModalUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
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
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "IngressGateway",
    "kind": "LinkedField",
    "name": "updateIngressGateway",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "KubernetesGateway",
        "kind": "LinkedField",
        "name": "gateway",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "namespace",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "authState",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "authFailureReason",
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
    "name": "IngressGatewaySettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewaySettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "439be73f9e04d0772760722b5e712cb9",
    "id": null,
    "metadata": {},
    "name": "IngressGatewaySettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewaySettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateIngressGatewayInput!\n) {\n  updateIngressGateway(id: $id, input: $input) {\n    id\n    gateway {\n      namespace\n      name\n    }\n    authState\n    authFailureReason\n  }\n}\n"
  }
};
})();

(node as any).hash = "c9de0231ebedcf819c718dd18b5c9c37";

export default node;
