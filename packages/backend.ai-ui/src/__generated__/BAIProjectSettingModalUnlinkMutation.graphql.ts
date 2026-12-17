/**
 * @generated SignedSource<<d8a0440fdd1ac9f3b503f4189762d73d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkUnlinkProjectResourceGroupInput = {
  items: ReadonlyArray<ProjectResourceGroupPairInput>;
};
export type ProjectResourceGroupPairInput = {
  projectId: string;
  resourceGroupId: string;
};
export type BAIProjectSettingModalUnlinkMutation$variables = {
  input: PartialBulkUnlinkProjectResourceGroupInput;
};
export type BAIProjectSettingModalUnlinkMutation$data = {
  readonly partialBulkUnlinkProjectResourceGroup: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly resourceGroupId: string;
    }>;
  };
};
export type BAIProjectSettingModalUnlinkMutation = {
  response: BAIProjectSettingModalUnlinkMutation$data;
  variables: BAIProjectSettingModalUnlinkMutation$variables;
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
    "concreteType": "PartialBulkUnlinkProjectResourceGroupPayload",
    "kind": "LinkedField",
    "name": "partialBulkUnlinkProjectResourceGroup",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ProjectResourceGroupFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resourceGroupId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "message",
            "storageKey": null
          }
        ],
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
    "name": "BAIProjectSettingModalUnlinkMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIProjectSettingModalUnlinkMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ad7470d829cb4eecd255667c142dd1c6",
    "id": null,
    "metadata": {},
    "name": "BAIProjectSettingModalUnlinkMutation",
    "operationKind": "mutation",
    "text": "mutation BAIProjectSettingModalUnlinkMutation(\n  $input: PartialBulkUnlinkProjectResourceGroupInput!\n) {\n  partialBulkUnlinkProjectResourceGroup(input: $input) {\n    failed {\n      resourceGroupId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b5a68a0b35303cdd47024c97abf892ca";

export default node;
