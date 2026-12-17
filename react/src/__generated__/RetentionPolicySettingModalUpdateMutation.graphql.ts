/**
 * @generated SignedSource<<8a0a8ea300cc8d7932c919c67c3812ed>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RetentionCategory = "DEPLOYMENTS" | "LOGIN" | "LOGS" | "PROJECTS" | "ROLES_INVITATIONS" | "RUNTIME_OBSERVATIONS" | "SESSIONS" | "TRANSITION_HISTORY" | "USAGE_BUCKETS" | "USAGE_RECORDS" | "%future added value";
export type UpdateRetentionPolicyInput = {
  enabled?: boolean | null | undefined;
  retentionPeriodDays?: number | null | undefined;
};
export type RetentionPolicySettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateRetentionPolicyInput;
};
export type RetentionPolicySettingModalUpdateMutation$data = {
  readonly updateRetentionPolicy: {
    readonly category: RetentionCategory;
    readonly enabled: boolean;
    readonly id: string;
    readonly retentionPeriodDays: number;
    readonly updatedAt: string;
  };
};
export type RetentionPolicySettingModalUpdateMutation = {
  response: RetentionPolicySettingModalUpdateMutation$data;
  variables: RetentionPolicySettingModalUpdateMutation$variables;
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
    "concreteType": "RetentionPolicy",
    "kind": "LinkedField",
    "name": "updateRetentionPolicy",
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
        "name": "category",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "retentionPeriodDays",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "enabled",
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
    "name": "RetentionPolicySettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RetentionPolicySettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "507f3125cf8d08efab996bd099656d87",
    "id": null,
    "metadata": {},
    "name": "RetentionPolicySettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation RetentionPolicySettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateRetentionPolicyInput!\n) {\n  updateRetentionPolicy(id: $id, input: $input) {\n    id\n    category\n    retentionPeriodDays\n    enabled\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "58ea8e2a0cf911f8e9816759486cefcc";

export default node;
