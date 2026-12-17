/**
 * @generated SignedSource<<da664dc597f9ab5bd9fc1e51465ae83f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkSetEntityLabelInput = {
  items: ReadonlyArray<PartialBulkSetEntityLabelItemInput>;
};
export type PartialBulkSetEntityLabelItemInput = {
  key: string;
  target: EntityLabelTargetInput;
  value: string;
};
export type EntityLabelTargetInput = {
  id: string;
  type: string;
};
export type BAIEntityLabelSettingModalSetMutation$variables = {
  input: PartialBulkSetEntityLabelInput;
};
export type BAIEntityLabelSettingModalSetMutation$data = {
  readonly partialBulkSetEntityLabel: {
    readonly failed: ReadonlyArray<{
      readonly entityId: string;
      readonly key: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
      readonly key: string;
      readonly value: string;
    }>;
  };
};
export type BAIEntityLabelSettingModalSetMutation = {
  response: BAIEntityLabelSettingModalSetMutation$data;
  variables: BAIEntityLabelSettingModalSetMutation$variables;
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
  "name": "key",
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
    "concreteType": "PartialBulkSetEntityLabelPayload",
    "kind": "LinkedField",
    "name": "partialBulkSetEntityLabel",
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "value",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "PartialBulkSetEntityLabelFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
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
    "name": "BAIEntityLabelSettingModalSetMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIEntityLabelSettingModalSetMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "79474e6a7fd8028ca00099674d7f34b1",
    "id": null,
    "metadata": {},
    "name": "BAIEntityLabelSettingModalSetMutation",
    "operationKind": "mutation",
    "text": "mutation BAIEntityLabelSettingModalSetMutation(\n  $input: PartialBulkSetEntityLabelInput!\n) {\n  partialBulkSetEntityLabel(input: $input) {\n    successes {\n      id\n      key\n      value\n    }\n    failed {\n      entityId\n      key\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "017ae0fac559cb7057c13c1f287ce6fe";

export default node;
