/**
 * @generated SignedSource<<a95beb2340892ef992d19a74f559752e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGatewayGroupDeleteModalTestQuery$variables = Record<PropertyKey, never>;
export type IngressGatewayGroupDeleteModalTestQuery$data = {
  readonly ingressGatewayGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"IngressGatewayGroupDeleteModalFragment">;
  } | null | undefined;
};
export type IngressGatewayGroupDeleteModalTestQuery = {
  response: IngressGatewayGroupDeleteModalTestQuery$data;
  variables: IngressGatewayGroupDeleteModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "g1"
  }
],
v1 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v2 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Int"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGatewayGroupDeleteModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "IngressGatewayGroupDeleteModalFragment"
          }
        ],
        "storageKey": "ingressGatewayGroup(id:\"g1\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "IngressGatewayGroupDeleteModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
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
            "name": "isDefault",
            "storageKey": null
          },
          {
            "alias": "addresses",
            "args": null,
            "concreteType": "IngressFrontendPage",
            "kind": "LinkedField",
            "name": "ingressFrontends",
            "plural": false,
            "selections": (v1/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "IngressGatewayPage",
            "kind": "LinkedField",
            "name": "ingressGateways",
            "plural": false,
            "selections": (v1/*: any*/),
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
        "storageKey": "ingressGatewayGroup(id:\"g1\")"
      }
    ]
  },
  "params": {
    "cacheID": "e37dfff95496399c0373845a84d5ff44",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "ingressGatewayGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "IngressGatewayGroup"
        },
        "ingressGatewayGroup.addresses": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "IngressFrontendPage"
        },
        "ingressGatewayGroup.addresses.totalCount": (v2/*: any*/),
        "ingressGatewayGroup.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "ingressGatewayGroup.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "ingressGatewayGroup.ingressGateways": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "IngressGatewayPage"
        },
        "ingressGatewayGroup.ingressGateways.totalCount": (v2/*: any*/),
        "ingressGatewayGroup.isDefault": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "ingressGatewayGroup.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "IngressGatewayGroupDeleteModalTestQuery",
    "operationKind": "query",
    "text": "query IngressGatewayGroupDeleteModalTestQuery {\n  ingressGatewayGroup(id: \"g1\") {\n    ...IngressGatewayGroupDeleteModalFragment\n    id\n  }\n}\n\nfragment IngressGatewayGroupDeleteModalFragment on IngressGatewayGroup {\n  entityId\n  name\n  isDefault\n  addresses: ingressFrontends {\n    totalCount\n  }\n  ingressGateways {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "f1f3efda843199b8770f2310db7dddbb";

export default node;
