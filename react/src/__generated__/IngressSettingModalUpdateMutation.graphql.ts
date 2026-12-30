/**
 * @generated SignedSource<<27e387558b9c4665cee213ec63a0ea26>>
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
};
export type KubernetesGatewayInput = {
  name: string;
  namespace: string;
};
export type IngressSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateIngressGatewayInput;
};
export type IngressSettingModalUpdateMutation$data = {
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
export type IngressSettingModalUpdateMutation = {
  response: IngressSettingModalUpdateMutation$data;
  variables: IngressSettingModalUpdateMutation$variables;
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
    "name": "IngressSettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressSettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "1b5ca597bf7d1faf37b6614dbba07ae7",
    "id": null,
    "metadata": {},
    "name": "IngressSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateIngressGatewayInput!\n) {\n  updateIngressGateway(id: $id, input: $input) {\n    id\n    gateway {\n      namespace\n      name\n    }\n    authState\n    authFailureReason\n  }\n}\n"
  }
};
})();

(node as any).hash = "1685545507988e94567263684e761506";

export default node;
