/**
 * @generated SignedSource<<25d61ac4d193f83a694f9e47acb35d4f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type WebUIAssistantConnectModalDeploymentQuery$variables = {
  id: string;
};
export type WebUIAssistantConnectModalDeploymentQuery$data = {
  readonly deployment: Result<{
    readonly url: string | null | undefined;
  } | null | undefined, unknown>;
};
export type WebUIAssistantConnectModalDeploymentQuery = {
  response: WebUIAssistantConnectModalDeploymentQuery$data;
  variables: WebUIAssistantConnectModalDeploymentQuery$variables;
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
  "name": "url",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "WebUIAssistantConnectModalDeploymentQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "Deployment",
          "kind": "LinkedField",
          "name": "deployment",
          "plural": false,
          "selections": [
            (v2/*: any*/)
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "WebUIAssistantConnectModalDeploymentQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
    "cacheID": "ec35e9f2b2a7015cf37df91d8396ad1f",
    "id": null,
    "metadata": {},
    "name": "WebUIAssistantConnectModalDeploymentQuery",
    "operationKind": "query",
    "text": "query WebUIAssistantConnectModalDeploymentQuery(\n  $id: UUID!\n) {\n  deployment(id: $id) {\n    url\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "852c4a3edafb65b9f56be4ca3395c38f";

export default node;
