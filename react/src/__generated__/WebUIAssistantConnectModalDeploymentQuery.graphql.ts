/**
 * @generated SignedSource<<5de1cfc37c2390a0c1a831f8e67ed4b3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type WebUIAssistantConnectModalDeploymentQuery$variables = {
  id: string;
};
export type WebUIAssistantConnectModalDeploymentQuery$data = {
  readonly deployment: Result<{
    readonly ingressFrontends: {
      readonly items: ReadonlyArray<{
        readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        readonly ingressId: string;
        readonly previousAddress: {
          readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        } | null | undefined;
        readonly url: string | null | undefined;
      }>;
    };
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
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupPurpose",
  "storageKey": null
},
v4 = {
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
        (v3/*: any*/),
        {
          "alias": null,
          "args": null,
          "concreteType": "IngressFrontendPreviousAddress",
          "kind": "LinkedField",
          "name": "previousAddress",
          "plural": false,
          "selections": [
            (v3/*: any*/)
          ],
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
            (v2/*: any*/),
            (v4/*: any*/)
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
          (v4/*: any*/),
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
    "cacheID": "467d5eb2a0574aac9a88c1559e94924d",
    "id": null,
    "metadata": {},
    "name": "WebUIAssistantConnectModalDeploymentQuery",
    "operationKind": "query",
    "text": "query WebUIAssistantConnectModalDeploymentQuery(\n  $id: UUID!\n) {\n  deployment(id: $id) {\n    url\n    ingressFrontends(limit: 100) {\n      items {\n        ingressId\n        url\n        ingressGatewayGroupPurpose\n        previousAddress {\n          ingressGatewayGroupPurpose\n        }\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "126b393cae5d5fd8f2106b7a7511cca1";

export default node;
