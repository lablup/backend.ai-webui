/**
 * @generated SignedSource<<feb794732d8aa6ab39301c36c8fcc489>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type AppAddressDetailPageQuery$variables = {
  id: string;
  skip: boolean;
};
export type AppAddressDetailPageQuery$data = {
  readonly ingressFrontend?: Result<{
    readonly state: IngressFrontendState;
    readonly subdomain: string;
    readonly " $fragmentSpreads": FragmentRefs<"AppAddressDetail_frontend">;
  } | null | undefined, unknown>;
};
export type AppAddressDetailPageQuery = {
  response: AppAddressDetailPageQuery$data;
  variables: AppAddressDetailPageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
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
  "name": "subdomain",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressDetailPageQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v1/*: any*/),
              "concreteType": "IngressFrontend",
              "kind": "LinkedField",
              "name": "ingressFrontend",
              "plural": false,
              "selections": [
                (v2/*: any*/),
                (v3/*: any*/),
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "AppAddressDetail_frontend"
                }
              ],
              "storageKey": null
            },
            "to": "RESULT"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressDetailPageQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "IngressFrontend",
            "kind": "LinkedField",
            "name": "ingressFrontend",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityType",
                "storageKey": null
              },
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
                "name": "appName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "targetPort",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "ingressGatewayGroupPurpose",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "port",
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
                "kind": "ScalarField",
                "name": "ingressId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "ingressGatewayGroupId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "ingressGatewayGroupName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "ingressGatewayGroupNetwork",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressFrontendIngressGateway",
                "kind": "LinkedField",
                "name": "ingressGateway",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "kind",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fieldId",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "78e3a63afbe19280aa36a53110866ffa",
    "id": null,
    "metadata": {},
    "name": "AppAddressDetailPageQuery",
    "operationKind": "query",
    "text": "query AppAddressDetailPageQuery(\n  $id: UUID!\n  $skip: Boolean!\n) {\n  ingressFrontend(id: $id) @skip(if: $skip) {\n    subdomain\n    state\n    ...AppAddressDetail_frontend\n  }\n}\n\nfragment AppAddressAccessTokensTab_frontend on IngressFrontend {\n  ingressId\n  entityType\n  entityId\n  appName\n  targetPort\n  ingressGatewayGroupPurpose\n}\n\nfragment AppAddressActions_frontend on IngressFrontend {\n  entityId\n  ingressId\n  ingressGatewayGroupId\n  targetPort\n  state\n  ...AppAddressSettingModal_frontend\n  ...AppAddressMoveModal_frontend\n  ...AppAddressReleaseModal_frontend\n}\n\nfragment AppAddressDetail_frontend on IngressFrontend {\n  entityType\n  subdomain\n  state\n  ...AppAddressOverview_frontend\n  ...AppAddressAccessTokensTab_frontend\n  ...AppAddressIngressGatewayTab_frontend\n  ...AppAddressActions_frontend\n}\n\nfragment AppAddressIngressGatewayTab_frontend on IngressFrontend {\n  entityType\n  ingressGatewayGroupId\n  ingressGatewayGroupName\n  ingressGatewayGroupPurpose\n  ingressGatewayGroupNetwork\n  ingressGateway {\n    kind\n  }\n}\n\nfragment AppAddressMoveModal_frontend on IngressFrontend {\n  fieldId\n  subdomain\n  port\n  url\n  ingressGatewayGroupId\n  ingressGatewayGroupName\n  ingressGatewayGroupPurpose\n  ingressGatewayGroupNetwork\n}\n\nfragment AppAddressOverview_frontend on IngressFrontend {\n  entityType\n  entityId\n  appName\n  targetPort\n  ingressGatewayGroupPurpose\n  port\n  url\n  state\n  failureReason\n}\n\nfragment AppAddressReleaseModal_frontend on IngressFrontend {\n  fieldId\n  subdomain\n  ingressGatewayGroupPurpose\n}\n\nfragment AppAddressSettingModal_frontend on IngressFrontend {\n  fieldId\n  subdomain\n  port\n  url\n  ingressGatewayGroupPurpose\n}\n"
  }
};
})();

(node as any).hash = "864b3eb9c90a640c74be0b2f9c7705fa";

export default node;
