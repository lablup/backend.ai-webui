/**
 * @generated SignedSource<<26cea37bbfd75ad34cb64e21de8e8f88>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RetentionCategory = "DEPLOYMENTS" | "LOGIN" | "LOGS" | "PROJECTS" | "ROLES_INVITATIONS" | "RUNTIME_OBSERVATIONS" | "SESSIONS" | "TRANSITION_HISTORY" | "USAGE_BUCKETS" | "USAGE_RECORDS" | "%future added value";
export type CreateRetentionPolicyInput = {
  category: RetentionCategory;
  enabled?: boolean | null | undefined;
  retentionPeriodDays: number;
};
export type RetentionPolicySettingModalCreateMutation$variables = {
  input: CreateRetentionPolicyInput;
};
export type RetentionPolicySettingModalCreateMutation$data = {
  readonly adminCreateRetentionPolicy: {
    readonly id: string;
  };
};
export type RetentionPolicySettingModalCreateMutation = {
  response: RetentionPolicySettingModalCreateMutation$data;
  variables: RetentionPolicySettingModalCreateMutation$variables;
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
    "concreteType": "RetentionPolicy",
    "kind": "LinkedField",
    "name": "adminCreateRetentionPolicy",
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
    "name": "RetentionPolicySettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RetentionPolicySettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c48ce1cbbadf911655b7f56f377c84ed",
    "id": null,
    "metadata": {},
    "name": "RetentionPolicySettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation RetentionPolicySettingModalCreateMutation(\n  $input: CreateRetentionPolicyInput!\n) {\n  adminCreateRetentionPolicy(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "cd5f782c9b60c874c2b890f2f1637ef8";

export default node;
