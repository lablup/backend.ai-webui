/**
 * @generated SignedSource<<125966627b66d527911bdc8ba83adef3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type UpdateResourceGroupInput = {
  allowedSessionTypes?: ReadonlyArray<SessionType> | null | undefined;
  description?: string | null | undefined;
  executionEnvironmentId?: string | null | undefined;
  isActive?: boolean | null | undefined;
  isDefault?: boolean | null | undefined;
  isPublic?: boolean | null | undefined;
  networkDriver?: string | null | undefined;
  nodeLabelValues?: ReadonlyArray<string> | null | undefined;
  schedulingProfileId?: string | null | undefined;
  sessionProfileId?: string | null | undefined;
  useHostNetwork?: boolean | null | undefined;
};
export type ResourceGroupSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateResourceGroupInput;
};
export type ResourceGroupSettingModalUpdateMutation$data = {
  readonly updateResourceGroup: {
    readonly allowedSessionTypes: ReadonlyArray<SessionType>;
    readonly description: string | null | undefined;
    readonly id: string;
    readonly isActive: boolean;
    readonly isPublic: boolean;
    readonly schedulingProfile: {
      readonly entityId: string;
      readonly name: string;
      readonly pendingTimeoutSeconds: number;
      readonly scheduler: string;
    } | null | undefined;
    readonly schedulingProfileId: string;
  };
};
export type ResourceGroupSettingModalUpdateMutation = {
  response: ResourceGroupSettingModalUpdateMutation$data;
  variables: ResourceGroupSettingModalUpdateMutation$variables;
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "description",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "isActive",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "isPublic",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "allowedSessionTypes",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "schedulingProfileId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "scheduler",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "pendingTimeoutSeconds",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupSettingModalUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "updateResourceGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingProfile",
            "kind": "LinkedField",
            "name": "schedulingProfile",
            "plural": false,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupSettingModalUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "updateResourceGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
          (v7/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingProfile",
            "kind": "LinkedField",
            "name": "schedulingProfile",
            "plural": false,
            "selections": [
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "22c52dd832b0a8b334bee8fd0f3f4ca4",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateResourceGroupInput!\n) {\n  updateResourceGroup(id: $id, input: $input) {\n    id\n    description\n    isActive\n    isPublic\n    allowedSessionTypes\n    schedulingProfileId\n    schedulingProfile {\n      entityId\n      name\n      scheduler\n      pendingTimeoutSeconds\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f4adc60cba47a56e609bfef932ad69ac";

export default node;
