/**
 * @generated SignedSource<<1c54da68f62f19e98ceadf34f6825eca>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClientIPMaskingMode = "DROP" | "NONE" | "TRUNCATE" | "%future added value";
export type ClientIPMaskingTarget = "AUDIT_LOGS" | "DEFAULT" | "LOGIN_HISTORY" | "%future added value";
export type CreateClientIPMaskingPolicyInput = {
  ipv4Prefix?: number | null | undefined;
  ipv6Prefix?: number | null | undefined;
  mode: ClientIPMaskingMode;
  targetType: ClientIPMaskingTarget;
};
export type ClientIpMaskingPolicySettingModalCreateMutation$variables = {
  input: CreateClientIPMaskingPolicyInput;
};
export type ClientIpMaskingPolicySettingModalCreateMutation$data = {
  readonly adminCreateClientIpMaskingPolicy: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type ClientIpMaskingPolicySettingModalCreateMutation = {
  response: ClientIpMaskingPolicySettingModalCreateMutation$data;
  variables: ClientIpMaskingPolicySettingModalCreateMutation$variables;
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
    "concreteType": "ClientIPMaskingPolicy",
    "kind": "LinkedField",
    "name": "adminCreateClientIpMaskingPolicy",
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
        "kind": "ScalarField",
        "name": "entityId",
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
    "name": "ClientIpMaskingPolicySettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ClientIpMaskingPolicySettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "91547588ab7188c928f3cd026a7ef3f1",
    "id": null,
    "metadata": {},
    "name": "ClientIpMaskingPolicySettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ClientIpMaskingPolicySettingModalCreateMutation(\n  $input: CreateClientIPMaskingPolicyInput!\n) {\n  adminCreateClientIpMaskingPolicy(input: $input) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "b6778fccaa2e98d89d61e8040241391f";

export default node;
