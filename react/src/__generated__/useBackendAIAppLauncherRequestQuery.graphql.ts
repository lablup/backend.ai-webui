/**
 * @generated SignedSource<<59ba91a537efc801966989421b58784d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type SessionAppRequestStatus = "FAILED" | "PENDING" | "RUNNING" | "SUCCEEDED" | "SUPERSEDED" | "%future added value";
export type useBackendAIAppLauncherRequestQuery$variables = {
  id: string;
};
export type useBackendAIAppLauncherRequestQuery$data = {
  readonly sessionAppRequest: {
    readonly errorMessage: string | null | undefined;
    readonly ingress: {
      readonly frontends: ReadonlyArray<{
        readonly failureReason: string | null | undefined;
        readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        readonly previousAddress: {
          readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
          readonly port: number;
        } | null | undefined;
        readonly state: IngressFrontendState;
        readonly url: string | null | undefined;
      }>;
      readonly id: string;
    } | null | undefined;
    readonly status: SessionAppRequestStatus;
  } | null | undefined;
};
export type useBackendAIAppLauncherRequestQuery = {
  response: useBackendAIAppLauncherRequestQuery$data;
  variables: useBackendAIAppLauncherRequestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupPurpose",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "SessionAppRequest",
    "kind": "LinkedField",
    "name": "sessionAppRequest",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "status",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "errorMessage",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "Ingress",
        "kind": "LinkedField",
        "name": "ingress",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "IngressFrontend",
            "kind": "LinkedField",
            "name": "frontends",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "state",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "url",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "failureReason",
                "storageKey": null
              },
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressFrontendPreviousAddress",
                "kind": "LinkedField",
                "name": "previousAddress",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "port",
                    "storageKey": null
                  },
                  (v1/*: any*/)
                ],
                "storageKey": null
              }
            ],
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
    "name": "useBackendAIAppLauncherRequestQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useBackendAIAppLauncherRequestQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "2291b82acf4261f79e43aaa97cf93f99",
    "id": null,
    "metadata": {},
    "name": "useBackendAIAppLauncherRequestQuery",
    "operationKind": "query",
    "text": "query useBackendAIAppLauncherRequestQuery(\n  $id: UUID!\n) {\n  sessionAppRequest(id: $id) {\n    status\n    errorMessage\n    ingress {\n      id\n      frontends {\n        state\n        url\n        failureReason\n        ingressGatewayGroupPurpose\n        previousAddress {\n          port\n          ingressGatewayGroupPurpose\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9e47d978faf4a826ef3b1f53657f698d";

export default node;
