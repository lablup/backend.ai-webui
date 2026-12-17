/**
 * @generated SignedSource<<8e016881cac665570f92e7df0280439b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkPurgeModelCardInput = {
  ids: ReadonlyArray<string>;
};
export type AdminModelCardBulkDeleteMutation$variables = {
  input: PartialBulkPurgeModelCardInput;
};
export type AdminModelCardBulkDeleteMutation$data = {
  readonly partialBulkPurgeModelCard: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type AdminModelCardBulkDeleteMutation = {
  response: AdminModelCardBulkDeleteMutation$data;
  variables: AdminModelCardBulkDeleteMutation$variables;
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
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "concreteType": "PartialBulkFailure",
  "kind": "LinkedField",
  "name": "failed",
  "plural": true,
  "selections": [
    (v3/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "message",
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminModelCardBulkDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PartialBulkModelCardPayload",
        "kind": "LinkedField",
        "name": "partialBulkPurgeModelCard",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelCard",
            "kind": "LinkedField",
            "name": "successes",
            "plural": true,
            "selections": [
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          (v4/*: any*/)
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
    "name": "AdminModelCardBulkDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "PartialBulkModelCardPayload",
        "kind": "LinkedField",
        "name": "partialBulkPurgeModelCard",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelCard",
            "kind": "LinkedField",
            "name": "successes",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/)
            ],
            "storageKey": null
          },
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "1a7d4803b901ad3ba362f53a2b830669",
    "id": null,
    "metadata": {},
    "name": "AdminModelCardBulkDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AdminModelCardBulkDeleteMutation(\n  $input: PartialBulkPurgeModelCardInput!\n) {\n  partialBulkPurgeModelCard(input: $input) {\n    successes {\n      entityId\n      id\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c92ce29fa98cfd46021b1c56f767d5d0";

export default node;
