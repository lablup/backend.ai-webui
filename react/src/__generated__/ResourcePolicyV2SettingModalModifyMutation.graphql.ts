/**
 * @generated SignedSource<<0c5bb3013ff8467992416d518acd2fbb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DefaultForUnspecified = "LIMITED" | "UNLIMITED" | "%future added value";
export type UpdateResourcePolicyInput = {
  allowSudo?: boolean | null | undefined;
  containerUidMax?: number | null | undefined;
  containerUidMin?: number | null | undefined;
  defaultForUnspecified?: DefaultForUnspecified | null | undefined;
  isProjectDefault?: boolean | null | undefined;
  isUserDefault?: boolean | null | undefined;
  maxConcurrentLogins?: number | null | undefined;
  maxConcurrentSessions?: number | null | undefined;
  maxConcurrentSftpSessions?: number | null | undefined;
  maxContainersPerSession?: number | null | undefined;
  maxCustomizedImageCount?: number | null | undefined;
  maxNetworkCount?: number | null | undefined;
  maxPendingSessionCount?: number | null | undefined;
  maxPendingSessionResourceSlots?: ReadonlyArray<ResourceLimitInput> | null | undefined;
  maxSessionCountPerModelSession?: number | null | undefined;
  maxTier?: number | null | undefined;
  totalResourceSlots?: ReadonlyArray<ResourceLimitInput> | null | undefined;
};
export type ResourceLimitInput = {
  quantity?: string | null | undefined;
  slotName: string;
};
export type ResourcePolicyV2SettingModalModifyMutation$variables = {
  id: string;
  input: UpdateResourcePolicyInput;
};
export type ResourcePolicyV2SettingModalModifyMutation$data = {
  readonly updateResourcePolicy: {
    readonly allowSudo: boolean | null | undefined;
    readonly containerUidMax: number | null | undefined;
    readonly containerUidMin: number | null | undefined;
    readonly createdAt: string;
    readonly defaultForUnspecified: DefaultForUnspecified;
    readonly id: string;
    readonly maxConcurrentLogins: number | null | undefined;
    readonly maxConcurrentSessions: number | null | undefined;
    readonly maxConcurrentSftpSessions: number | null | undefined;
    readonly maxContainersPerSession: number | null | undefined;
    readonly maxCustomizedImageCount: number | null | undefined;
    readonly maxNetworkCount: number | null | undefined;
    readonly maxPendingSessionCount: number | null | undefined;
    readonly maxPendingSessionResourceSlots: ReadonlyArray<{
      readonly quantity: string | null | undefined;
      readonly slotName: string;
    }> | null | undefined;
    readonly maxSessionCountPerModelSession: number | null | undefined;
    readonly maxTier: number | null | undefined;
    readonly name: string;
    readonly totalResourceSlots: ReadonlyArray<{
      readonly quantity: string | null | undefined;
      readonly slotName: string;
    }>;
  };
};
export type ResourcePolicyV2SettingModalModifyMutation = {
  response: ResourcePolicyV2SettingModalModifyMutation$data;
  variables: ResourcePolicyV2SettingModalModifyMutation$variables;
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
    "args": null,
    "kind": "ScalarField",
    "name": "slotName",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "quantity",
    "storageKey": null
  }
],
v2 = [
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
    "concreteType": "ResourcePolicy",
    "kind": "LinkedField",
    "name": "updateResourcePolicy",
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
        "name": "name",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "createdAt",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "defaultForUnspecified",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourceLimit",
        "kind": "LinkedField",
        "name": "totalResourceSlots",
        "plural": true,
        "selections": (v1/*: any*/),
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourceLimit",
        "kind": "LinkedField",
        "name": "maxPendingSessionResourceSlots",
        "plural": true,
        "selections": (v1/*: any*/),
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxConcurrentSessions",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxConcurrentSftpSessions",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxContainersPerSession",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxPendingSessionCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxTier",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "allowSudo",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "containerUidMin",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "containerUidMax",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxSessionCountPerModelSession",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxCustomizedImageCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxConcurrentLogins",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxNetworkCount",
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
    "name": "ResourcePolicyV2SettingModalModifyMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePolicyV2SettingModalModifyMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "8405031700b1aa4387017f8707a720ff",
    "id": null,
    "metadata": {},
    "name": "ResourcePolicyV2SettingModalModifyMutation",
    "operationKind": "mutation",
    "text": "mutation ResourcePolicyV2SettingModalModifyMutation(\n  $id: UUID!\n  $input: UpdateResourcePolicyInput!\n) {\n  updateResourcePolicy(id: $id, input: $input) {\n    id\n    name\n    createdAt\n    defaultForUnspecified\n    totalResourceSlots {\n      slotName\n      quantity\n    }\n    maxPendingSessionResourceSlots {\n      slotName\n      quantity\n    }\n    maxConcurrentSessions\n    maxConcurrentSftpSessions\n    maxContainersPerSession\n    maxPendingSessionCount\n    maxTier\n    allowSudo\n    containerUidMin\n    containerUidMax\n    maxSessionCountPerModelSession\n    maxCustomizedImageCount\n    maxConcurrentLogins\n    maxNetworkCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "4d29eca4c782a1ffd580e40edafdb497";

export default node;
