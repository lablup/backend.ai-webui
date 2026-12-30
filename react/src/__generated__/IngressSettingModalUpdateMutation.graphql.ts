/**
 * @generated SignedSource<<51cbae9d827a5347c71b4ca20ed64d6c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressAuthState = "APPLIED" | "FAILED" | "PENDING" | "%future added value";
export type UpdateIngressInput = {
  gateway?: IngressGatewayInput | null | undefined;
};
export type IngressGatewayInput = {
  name: string;
  namespace: string;
};
export type IngressSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateIngressInput;
};
export type IngressSettingModalUpdateMutation$data = {
  readonly updateIngress: {
    readonly authFailureReason: string | null | undefined;
    readonly authState: IngressAuthState | null | undefined;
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
    "concreteType": "Ingress",
    "kind": "LinkedField",
    "name": "updateIngress",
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
        "concreteType": "IngressGateway",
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
    "cacheID": "3a0fb6e8fb5a4c021df6eb7494f8a1f5",
    "id": null,
    "metadata": {},
    "name": "IngressSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateIngressInput!\n) {\n  updateIngress(id: $id, input: $input) {\n    id\n    gateway {\n      namespace\n      name\n    }\n    authState\n    authFailureReason\n  }\n}\n"
  }
};
})();

(node as any).hash = "930123fda407a8bfb5a94b22b4f037f2";

export default node;
