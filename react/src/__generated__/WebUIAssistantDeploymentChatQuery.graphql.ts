/**
 * @generated SignedSource<<0cf3ad10684f15fdec10afe2e05d766e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type WebUIAssistantDeploymentChatQuery$variables = {
  id: string;
};
export type WebUIAssistantDeploymentChatQuery$data = {
  readonly deployment: Result<{
    readonly ingressFrontends: {
      readonly items: ReadonlyArray<{
        readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        readonly ingressId: string;
        readonly url: string | null | undefined;
      }>;
    };
    readonly url: string | null | undefined;
  } | null | undefined, unknown>;
};
export type WebUIAssistantDeploymentChatQuery = {
  response: WebUIAssistantDeploymentChatQuery$data;
  variables: WebUIAssistantDeploymentChatQuery$variables;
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
},
v3 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "limit",
      "value": 100
    }
  ],
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressFrontend",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "ingressId",
          "storageKey": null
        },
        (v2/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "ingressGatewayGroupPurpose",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": "ingressFrontends(limit:100)"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "WebUIAssistantDeploymentChatQuery",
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
            (v2/*: any*/),
            (v3/*: any*/)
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
    "name": "WebUIAssistantDeploymentChatQuery",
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
          (v3/*: any*/),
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
    "cacheID": "e03b9e976c06e953a1f7ddd5ec80b087",
    "id": null,
    "metadata": {},
    "name": "WebUIAssistantDeploymentChatQuery",
    "operationKind": "query",
    "text": "query WebUIAssistantDeploymentChatQuery(\n  $id: UUID!\n) {\n  deployment(id: $id) {\n    url\n    ingressFrontends(limit: 100) {\n      items {\n        ingressId\n        url\n        ingressGatewayGroupPurpose\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "90478a360f4f5d4f889226c1ab7e1d1a";

export default node;
