/**
 * @generated SignedSource<<97dd91837649edb62fb6262e998b7568>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ShellScriptEditModalBootstrapQuery$variables = Record<PropertyKey, never>;
export type ShellScriptEditModalBootstrapQuery$data = {
  readonly myBootstrapScripts: {
    readonly items: ReadonlyArray<{
      readonly fieldId: string;
      readonly latestRevision: {
        readonly script: string;
      };
    }>;
  };
};
export type ShellScriptEditModalBootstrapQuery = {
  response: ShellScriptEditModalBootstrapQuery$data;
  variables: ShellScriptEditModalBootstrapQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isDefault": true
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "script",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ShellScriptEditModalBootstrapQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "BootstrapScriptPage",
        "kind": "LinkedField",
        "name": "myBootstrapScripts",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "BootstrapScript",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "BootstrapScriptRevision",
                "kind": "LinkedField",
                "name": "latestRevision",
                "plural": false,
                "selections": [
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "myBootstrapScripts(filter:{\"isDefault\":true},limit:1)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ShellScriptEditModalBootstrapQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "BootstrapScriptPage",
        "kind": "LinkedField",
        "name": "myBootstrapScripts",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "BootstrapScript",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "BootstrapScriptRevision",
                "kind": "LinkedField",
                "name": "latestRevision",
                "plural": false,
                "selections": [
                  (v2/*: any*/),
                  (v3/*: any*/)
                ],
                "storageKey": null
              },
              (v3/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "myBootstrapScripts(filter:{\"isDefault\":true},limit:1)"
      }
    ]
  },
  "params": {
    "cacheID": "adeebbde70714f165a5d15abcc3faac2",
    "id": null,
    "metadata": {},
    "name": "ShellScriptEditModalBootstrapQuery",
    "operationKind": "query",
    "text": "query ShellScriptEditModalBootstrapQuery {\n  myBootstrapScripts(filter: {isDefault: true}, limit: 1) {\n    items {\n      fieldId\n      latestRevision {\n        script\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "50af03d727480ebc81dd892227ab1e64";

export default node;
