/**
 * @generated SignedSource<<b0456ab592be50774ef9f434624339ca>>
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
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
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
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v4/*: any*/)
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
    "cacheID": "6c7a2660caccf16c549e9409c2a20af8",
    "id": null,
    "metadata": {},
    "name": "EduAppLauncherSessionQuery",
    "operationKind": "query",
    "text": "query EduAppLauncherSessionQuery(\n  $id: UUID!\n) {\n  session(id: $id) {\n    ...useBackendAIAppLauncherFragment\n    id\n  }\n}\n\nfragment useBackendAIAppLauncherFragment on Session {\n  entityId\n  name\n  resourceGroup {\n    name\n    id\n  }\n  project {\n    entityId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "ff3bb3bb9ee2c4243c55a3bbcf11d03c";

export default node;
