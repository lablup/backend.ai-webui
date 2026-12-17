/**
 * @generated SignedSource<<c6cb7d4a6807ea242224880f61451d91>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClientIPMaskingMode = "DROP" | "NONE" | "TRUNCATE" | "%future added value";
export type ClientIPMaskingTarget = "AUDIT_LOGS" | "DEFAULT" | "LOGIN_HISTORY" | "%future added value";
export type UpdateClientIPMaskingPolicyInput = {
  ipv4Prefix?: number | null | undefined;
  ipv6Prefix?: number | null | undefined;
  mode?: ClientIPMaskingMode | null | undefined;
};
export type ClientIpMaskingPolicySettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateClientIPMaskingPolicyInput;
};
export type ClientIpMaskingPolicySettingModalUpdateMutation$data = {
  readonly updateClientIpMaskingPolicy: {
    readonly entityId: string;
    readonly id: string;
    readonly ipv4Prefix: number | null | undefined;
    readonly ipv6Prefix: number | null | undefined;
    readonly mode: ClientIPMaskingMode;
    readonly targetType: ClientIPMaskingTarget;
    readonly updatedAt: string;
  };
};
export type ClientIpMaskingPolicySettingModalUpdateMutation = {
  response: ClientIpMaskingPolicySettingModalUpdateMutation$data;
  variables: ClientIpMaskingPolicySettingModalUpdateMutation$variables;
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
    "concreteType": "ClientIPMaskingPolicy",
    "kind": "LinkedField",
    "name": "updateClientIpMaskingPolicy",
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "targetType",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "mode",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "ipv4Prefix",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "ipv6Prefix",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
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
    "name": "ClientIpMaskingPolicySettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ClientIpMaskingPolicySettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "1de78cfd88b05259804212cc93800133",
    "id": null,
    "metadata": {},
    "name": "ClientIpMaskingPolicySettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation ClientIpMaskingPolicySettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateClientIPMaskingPolicyInput!\n) {\n  updateClientIpMaskingPolicy(id: $id, input: $input) {\n    id\n    entityId\n    targetType\n    mode\n    ipv4Prefix\n    ipv6Prefix\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "fc327cc5db46f24dca979f8a1fb39212";

export default node;
