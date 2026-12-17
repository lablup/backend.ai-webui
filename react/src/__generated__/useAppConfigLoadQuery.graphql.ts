/**
 * @generated SignedSource<<3664455122a56f695fd11fd59324a737>>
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
export type useAppConfigLoadQuery$variables = {
  input: GetAppConfigsInput;
};
export type useAppConfigLoadQuery$data = {
  readonly myAppConfigs: {
    readonly items: ReadonlyArray<{
      readonly name: string;
      readonly settings: unknown;
    }>;
  };
};
export type useAppConfigLoadQuery = {
  response: useAppConfigLoadQuery$data;
  variables: useAppConfigLoadQuery$variables;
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
    "name": "useAppConfigLoadQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useAppConfigLoadQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "16000cfa5133ae7511e8e10b49bd9f4d",
    "id": null,
    "metadata": {},
    "name": "useAppConfigLoadQuery",
    "operationKind": "query",
    "text": "query useAppConfigLoadQuery(\n  $input: GetAppConfigsInput!\n) {\n  myAppConfigs(input: $input) {\n    items {\n      name\n      settings\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d78fb9368398f9ccd29d174fc3fe47cf";

export default node;
