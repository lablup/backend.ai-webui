/**
 * @generated SignedSource<<693697af12c21fc9f52d5d23a2ce9d2d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type EduAppLauncherSessionQuery$variables = {
  id: string;
};
export type EduAppLauncherSessionQuery$data = {
  readonly session: {
    readonly " $fragmentSpreads": FragmentRefs<"useBackendAIAppLauncherFragment">;
  } | null | undefined;
};
export type EduAppLauncherSessionQuery = {
  response: EduAppLauncherSessionQuery$data;
  variables: EduAppLauncherSessionQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "EduAppLauncherSessionQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "EduAppLauncherSessionQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "0ccc4db5ad10fb9188d34f83e9cc0a20",
    "id": null,
    "metadata": {},
    "name": "EduAppLauncherSessionQuery",
    "operationKind": "query",
    "text": "query EduAppLauncherSessionQuery(\n  $id: UUID!\n) {\n  session(id: $id) {\n    ...useBackendAIAppLauncherFragment\n    id\n  }\n}\n\nfragment useBackendAIAppLauncherFragment on Session {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "ff3bb3bb9ee2c4243c55a3bbcf11d03c";

export default node;
