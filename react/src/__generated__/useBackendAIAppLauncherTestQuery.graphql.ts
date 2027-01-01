/**
 * @generated SignedSource<<5c707e71bc70e38c2fa11b776c769989>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type useBackendAIAppLauncherTestQuery$variables = Record<PropertyKey, never>;
export type useBackendAIAppLauncherTestQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"useBackendAIAppLauncherFragment">;
  } | null | undefined;
};
export type useBackendAIAppLauncherTestQuery = {
  response: useBackendAIAppLauncherTestQuery$data;
  variables: useBackendAIAppLauncherTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "session"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useBackendAIAppLauncherTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "useBackendAIAppLauncherFragment"
          }
        ],
        "storageKey": "session(id:\"session\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useBackendAIAppLauncherTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Session",
        "kind": "LinkedField",
        "name": "session",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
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
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "session(id:\"session\")"
      }
    ]
  },
  "params": {
    "cacheID": "0ff482cc146c2f5692afc719affc882f",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "session": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Session"
        },
        "session.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "session.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "session.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "useBackendAIAppLauncherTestQuery",
    "operationKind": "query",
    "text": "query useBackendAIAppLauncherTestQuery {\n  session(id: \"session\") {\n    ...useBackendAIAppLauncherFragment\n    id\n  }\n}\n\nfragment useBackendAIAppLauncherFragment on Session {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "a8aa51b1613db8b213444f3922c199de";

export default node;
