/**
 * @generated SignedSource<<c986cdb9c2915a0557b2595d180d7f01>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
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
        readonly previousAddress: {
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
v1 = [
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
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useBackendAIAppLauncherRequestQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "d63a9ea8b381c46515a3e4a84af64b14",
    "id": null,
    "metadata": {},
    "name": "useBackendAIAppLauncherRequestQuery",
    "operationKind": "query",
    "text": "query useBackendAIAppLauncherRequestQuery(\n  $id: UUID!\n) {\n  sessionAppRequest(id: $id) {\n    status\n    errorMessage\n    ingress {\n      id\n      frontends {\n        state\n        url\n        failureReason\n        previousAddress {\n          port\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f7687a31d326549edfacf7659794af8b";

export default node;
