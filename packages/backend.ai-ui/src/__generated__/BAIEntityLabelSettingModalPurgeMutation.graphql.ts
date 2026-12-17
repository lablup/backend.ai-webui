/**
 * @generated SignedSource<<b66fc9dc5a407c7e049e17d8be841da7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkPurgeEntityLabelInput = {
  ids: ReadonlyArray<string>;
};
export type BAIEntityLabelSettingModalPurgeMutation$variables = {
  input: PartialBulkPurgeEntityLabelInput;
};
export type BAIEntityLabelSettingModalPurgeMutation$data = {
  readonly partialBulkPurgeEntityLabel: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
    }>;
  };
};
export type BAIEntityLabelSettingModalPurgeMutation = {
  response: BAIEntityLabelSettingModalPurgeMutation$data;
  variables: BAIEntityLabelSettingModalPurgeMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "PartialBulkEntityLabelPayload",
    "kind": "LinkedField",
    "name": "partialBulkPurgeEntityLabel",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "EntityLabel",
        "kind": "LinkedField",
        "name": "successes",
        "plural": true,
        "selections": [
          (v1/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "PartialBulkFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          (v1/*: any*/),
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
    "name": "BAIEntityLabelSettingModalPurgeMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIEntityLabelSettingModalPurgeMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "7e931bcd3ea0ac01ab6067e42b73c178",
    "id": null,
    "metadata": {},
    "name": "BAIEntityLabelSettingModalPurgeMutation",
    "operationKind": "mutation",
    "text": "mutation BAIEntityLabelSettingModalPurgeMutation(\n  $input: PartialBulkPurgeEntityLabelInput!\n) {\n  partialBulkPurgeEntityLabel(input: $input) {\n    successes {\n      id\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d956c3a6ba7f16c80f10d289e1de1f09";

export default node;
