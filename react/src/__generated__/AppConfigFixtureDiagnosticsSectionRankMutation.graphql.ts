/**
 * @generated SignedSource<<9365698574fa8c4a46b1f67ba74f972f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkUpdateAppConfigAllowListItemItemInput = {
  id: string;
  input: UpdateAppConfigAllowListItemInput;
};
export type UpdateAppConfigAllowListItemInput = {
  rank: number;
};
export type AppConfigFixtureDiagnosticsSectionRankMutation$variables = {
  items: ReadonlyArray<PartialBulkUpdateAppConfigAllowListItemItemInput>;
};
export type AppConfigFixtureDiagnosticsSectionRankMutation$data = {
  readonly partialBulkUpdateAppConfigAllowListItem: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
  };
};
export type AppConfigFixtureDiagnosticsSectionRankMutation = {
  response: AppConfigFixtureDiagnosticsSectionRankMutation$data;
  variables: AppConfigFixtureDiagnosticsSectionRankMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "items"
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
            "name": "items",
            "variableName": "items"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      }
    ],
    "concreteType": "PartialBulkAppConfigAllowListItemPayload",
    "kind": "LinkedField",
    "name": "partialBulkUpdateAppConfigAllowListItem",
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
    "name": "AppConfigFixtureDiagnosticsSectionRankMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppConfigFixtureDiagnosticsSectionRankMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "581167729014fcd112df237774bf8eaa",
    "id": null,
    "metadata": {},
    "name": "AppConfigFixtureDiagnosticsSectionRankMutation",
    "operationKind": "mutation",
    "text": "mutation AppConfigFixtureDiagnosticsSectionRankMutation(\n  $items: [PartialBulkUpdateAppConfigAllowListItemItemInput!]!\n) {\n  partialBulkUpdateAppConfigAllowListItem(input: {items: $items}) {\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e6814ae97331ff81727916d088febe58";

export default node;
