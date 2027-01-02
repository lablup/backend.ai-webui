/**
 * @generated SignedSource<<a9f7a88d222d822811dadee28fc353de>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type CreateResourceGroupInput = {
  allowedSessionTypes?: ReadonlyArray<SessionType> | null | undefined;
  description?: string | null | undefined;
  executionEnvironmentId?: string | null | undefined;
  isActive?: boolean | null | undefined;
  isDefault?: boolean | null | undefined;
  isPublic?: boolean | null | undefined;
  name: string;
  networkDriver?: string | null | undefined;
  nodeLabelValues?: ReadonlyArray<string> | null | undefined;
  schedulingProfileId?: string | null | undefined;
  sessionProfileId?: string | null | undefined;
  useHostNetwork?: boolean | null | undefined;
};
export type ResourceGroupSettingModalCreateMutation$variables = {
  input: CreateResourceGroupInput;
};
export type ResourceGroupSettingModalCreateMutation$data = {
  readonly adminCreateResourceGroup: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly schedulingProfileId: string;
  };
};
export type ResourceGroupSettingModalCreateMutation = {
  response: ResourceGroupSettingModalCreateMutation$data;
  variables: ResourceGroupSettingModalCreateMutation$variables;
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
    "concreteType": "ResourceGroup",
    "kind": "LinkedField",
    "name": "adminCreateResourceGroup",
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
        "name": "name",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "schedulingProfileId",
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
    "name": "ResourceGroupSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "9bc88cdc9b98f6e0e370058e8d8ca512",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupSettingModalCreateMutation(\n  $input: CreateResourceGroupInput!\n) {\n  adminCreateResourceGroup(input: $input) {\n    id\n    entityId\n    name\n    schedulingProfileId\n  }\n}\n"
  }
};
})();

(node as any).hash = "bf6d455da9223e36b40887227ed5fe13";

export default node;
