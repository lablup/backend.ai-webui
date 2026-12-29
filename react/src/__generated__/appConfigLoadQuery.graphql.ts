/**
 * @generated SignedSource<<a3a7c5a8efba58f0c98dc928c18290f8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GetAppConfigsInput = {
  names: ReadonlyArray<string>;
};
export type appConfigLoadQuery$variables = {
  input: GetAppConfigsInput;
};
export type appConfigLoadQuery$data = {
  readonly myAppConfigs: {
    readonly items: ReadonlyArray<{
      readonly name: string;
      readonly settings: unknown;
    }>;
  };
};
export type appConfigLoadQuery = {
  response: appConfigLoadQuery$data;
  variables: appConfigLoadQuery$variables;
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
    "concreteType": "AppConfigList",
    "kind": "LinkedField",
    "name": "myAppConfigs",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "AppConfig",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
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
            "name": "settings",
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
    "name": "appConfigLoadQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "appConfigLoadQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "0510f9f93bed972d55eb4d7bc66a2bc9",
    "id": null,
    "metadata": {},
    "name": "appConfigLoadQuery",
    "operationKind": "query",
    "text": "query appConfigLoadQuery(\n  $input: GetAppConfigsInput!\n) {\n  myAppConfigs(input: $input) {\n    items {\n      name\n      settings\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "1f142e518ade94b2a63a278b9aee481b";

export default node;
