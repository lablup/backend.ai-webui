/**
 * @generated SignedSource<<35ca3711109294663e3789d86ccb4a72>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DefaultForUnspecified = "LIMITED" | "UNLIMITED" | "%future added value";
export type CreateResourcePolicyInput = {
  allowSudo?: boolean | null | undefined;
  containerUidMax?: number | null | undefined;
  containerUidMin?: number | null | undefined;
  defaultForUnspecified?: DefaultForUnspecified | null | undefined;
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
  name: string;
  totalResourceSlots: ReadonlyArray<ResourceLimitInput>;
};
export type ResourceLimitInput = {
  quantity?: string | null | undefined;
  slotName: string;
};
export type ResourcePolicyV2SettingModalCreateMutation$variables = {
  input: CreateResourcePolicyInput;
};
export type ResourcePolicyV2SettingModalCreateMutation$data = {
  readonly adminCreateResourcePolicy: {
    readonly id: string;
  };
};
export type ResourcePolicyV2SettingModalCreateMutation = {
  response: ResourcePolicyV2SettingModalCreateMutation$data;
  variables: ResourcePolicyV2SettingModalCreateMutation$variables;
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
    "concreteType": "ResourcePolicy",
    "kind": "LinkedField",
    "name": "adminCreateResourcePolicy",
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
    "name": "ResourcePolicyV2SettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourcePolicyV2SettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "bd68a89bbc35f6a23defcd94703db1a5",
    "id": null,
    "metadata": {},
    "name": "ResourcePolicyV2SettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ResourcePolicyV2SettingModalCreateMutation(\n  $input: CreateResourcePolicyInput!\n) {\n  adminCreateResourcePolicy(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "c43beda5d593e93410679b99f854708b";

export default node;
