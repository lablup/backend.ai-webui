/**
 * @generated SignedSource<<cff88a90201fe73cae35bf4adad35f93>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation$variables = {
  allowListIds: ReadonlyArray<string>;
};
export type AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation$data = {
  readonly partialBulkPurgeAppConfigAllowListItem: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
  };
};
export type AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation = {
  response: AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation$data;
  variables: AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "allowListIds"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "ids",
            "variableName": "allowListIds"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      }
    ],
    "concreteType": "PartialBulkAppConfigAllowListItemPayload",
    "kind": "LinkedField",
    "name": "partialBulkPurgeAppConfigAllowListItem",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "PartialBulkFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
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
    "name": "AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "bdfd43ba2cd3637f0f7cbe2e442d34e8",
    "id": null,
    "metadata": {},
    "name": "AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation",
    "operationKind": "mutation",
    "text": "mutation AppConfigFixtureDiagnosticsSectionPurgeAllowListMutation(\n  $allowListIds: [UUID!]!\n) {\n  partialBulkPurgeAppConfigAllowListItem(input: {ids: $allowListIds}) {\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a4e74cd1a335553a81db95af036a1fce";

export default node;
