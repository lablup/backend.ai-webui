/**
 * @generated SignedSource<<bec28586b1b331521997f9b8674209bd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppConfigFixtureDiagnosticsSectionPurgeMutation$variables = {
  definitionIds: ReadonlyArray<string>;
};
export type AppConfigFixtureDiagnosticsSectionPurgeMutation$data = {
  readonly partialBulkPurgeAppConfigDefinition: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
  };
};
export type AppConfigFixtureDiagnosticsSectionPurgeMutation = {
  response: AppConfigFixtureDiagnosticsSectionPurgeMutation$data;
  variables: AppConfigFixtureDiagnosticsSectionPurgeMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "definitionIds"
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
            "variableName": "definitionIds"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      }
    ],
    "concreteType": "PartialBulkAppConfigDefinitionPayload",
    "kind": "LinkedField",
    "name": "partialBulkPurgeAppConfigDefinition",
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
    "name": "AppConfigFixtureDiagnosticsSectionPurgeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppConfigFixtureDiagnosticsSectionPurgeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "9b368a573c8f4958c7908dd9f1d08678",
    "id": null,
    "metadata": {},
    "name": "AppConfigFixtureDiagnosticsSectionPurgeMutation",
    "operationKind": "mutation",
    "text": "mutation AppConfigFixtureDiagnosticsSectionPurgeMutation(\n  $definitionIds: [UUID!]!\n) {\n  partialBulkPurgeAppConfigDefinition(input: {ids: $definitionIds}) {\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "1a4bd6d8adb6c5e00fe038504f3c86a6";

export default node;
