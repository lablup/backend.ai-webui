/**
 * @generated SignedSource<<575e51a86f861fff8c1594b19dba5711>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGroupDeleteModalTestQuery$variables = Record<PropertyKey, never>;
export type IngressGroupDeleteModalTestQuery$data = {
  readonly ingressGatewayGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"IngressGroupDeleteModalFragment">;
  } | null | undefined;
};
export type IngressGroupDeleteModalTestQuery = {
  response: IngressGroupDeleteModalTestQuery$data;
  variables: IngressGroupDeleteModalTestQuery$variables;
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
    "name": "IngressGroupDeleteModalTestQuery",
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
            "name": "IngressGroupDeleteModalFragment"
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
    "name": "IngressGroupDeleteModalTestQuery",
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
    "cacheID": "bc53d1a8083521cd1a34eccb8e5b0be5",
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
    "name": "IngressGroupDeleteModalTestQuery",
    "operationKind": "query",
    "text": "query IngressGroupDeleteModalTestQuery {\n  ingressGatewayGroup(id: \"g1\") {\n    ...IngressGroupDeleteModalFragment\n    id\n  }\n}\n\nfragment IngressGroupDeleteModalFragment on IngressGatewayGroup {\n  entityId\n  name\n  isDefault\n  addresses: ingressFrontends {\n    totalCount\n  }\n  ingressGateways {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "94b5724163357cbf7de54776f29b2bd7";

export default node;
