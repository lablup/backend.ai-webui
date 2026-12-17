/**
 * @generated SignedSource<<b2dc8f91131339c094751cc50b4fb393>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkLinkProjectResourceGroupInput = {
  items: ReadonlyArray<ProjectResourceGroupPairInput>;
};
export type ProjectResourceGroupPairInput = {
  projectId: string;
  resourceGroupId: string;
};
export type BAIProjectSettingModalLinkMutation$variables = {
  input: PartialBulkLinkProjectResourceGroupInput;
};
export type BAIProjectSettingModalLinkMutation$data = {
  readonly partialBulkLinkProjectResourceGroup: {
    readonly failed: ReadonlyArray<{
      readonly message: string;
      readonly resourceGroupId: string;
    }>;
  };
};
export type BAIProjectSettingModalLinkMutation = {
  response: BAIProjectSettingModalLinkMutation$data;
  variables: BAIProjectSettingModalLinkMutation$variables;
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
    "concreteType": "PartialBulkLinkProjectResourceGroupPayload",
    "kind": "LinkedField",
    "name": "partialBulkLinkProjectResourceGroup",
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
    "name": "BAIProjectSettingModalLinkMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIProjectSettingModalLinkMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "daf7d89f046b056133072acc84308095",
    "id": null,
    "metadata": {},
    "name": "BAIProjectSettingModalLinkMutation",
    "operationKind": "mutation",
    "text": "mutation BAIProjectSettingModalLinkMutation(\n  $input: PartialBulkLinkProjectResourceGroupInput!\n) {\n  partialBulkLinkProjectResourceGroup(input: $input) {\n    failed {\n      resourceGroupId\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "98f0cafa281b5900b5a4c4b9dd6ce8bb";

export default node;
