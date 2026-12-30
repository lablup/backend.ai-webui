/**
 * @generated SignedSource<<221786f2b6e0fb0cf6ad2ab3b57907f4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AppAddressDetailQuery$variables = {
  entityId: string;
  groupId: string;
  isDeployment: boolean;
};
export type AppAddressDetailQuery$data = {
  readonly deployment?: {
    readonly name: string;
  } | null | undefined;
  readonly ingressGatewayGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"AppAddressIngressGatewayTab_group">;
  } | null | undefined;
  readonly session?: {
    readonly name: string;
  } | null | undefined;
};
export type AppAddressDetailQuery = {
  response: AppAddressDetailQuery$data;
  variables: AppAddressDetailQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "entityId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "groupId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "isDeployment"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "groupId"
  }
],
v2 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "entityId"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = [
  (v3/*: any*/)
],
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v6 = [
  (v3/*: any*/),
  (v5/*: any*/)
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressDetailQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "IngressGatewayGroup",
          "kind": "LinkedField",
          "name": "ingressGatewayGroup",
          "plural": false,
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "AppAddressIngressGatewayTab_group"
            }
          ],
          "storageKey": null
        },
        "to": "NULL"
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v2/*: any*/),
              "concreteType": "Deployment",
              "kind": "LinkedField",
              "name": "deployment",
              "plural": false,
              "selections": (v4/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v2/*: any*/),
              "concreteType": "Session",
              "kind": "LinkedField",
              "name": "session",
              "plural": false,
              "selections": (v4/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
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
    "name": "AppAddressDetailQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "wildcardDomain",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "httpsPorts",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "tcpPorts",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "allowedClientIps",
            "storageKey": null
          },
          (v5/*: any*/)
        ],
        "storageKey": null
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "Deployment",
            "kind": "LinkedField",
            "name": "deployment",
            "plural": false,
            "selections": (v6/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "isDeployment",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "Session",
            "kind": "LinkedField",
            "name": "session",
            "plural": false,
            "selections": (v6/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "1a138d5a69230a666e760b2ed99ba77f",
    "id": null,
    "metadata": {},
    "name": "AppAddressDetailQuery",
    "operationKind": "query",
    "text": "query AppAddressDetailQuery(\n  $entityId: UUID!\n  $groupId: UUID!\n  $isDeployment: Boolean!\n) {\n  ingressGatewayGroup(id: $groupId) {\n    ...AppAddressIngressGatewayTab_group\n    id\n  }\n  deployment(id: $entityId) @include(if: $isDeployment) {\n    name\n    id\n  }\n  session(id: $entityId) @skip(if: $isDeployment) {\n    name\n    id\n  }\n}\n\nfragment AppAddressIngressGatewayTab_group on IngressGatewayGroup {\n  wildcardDomain\n  httpsPorts\n  tcpPorts\n  allowedClientIps\n}\n"
  }
};
})();

(node as any).hash = "00b838daef2553b6349ed3d14db24fff";

export default node;
