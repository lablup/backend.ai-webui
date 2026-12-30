/**
 * @generated SignedSource<<ab896aede6acc5796c6829f7f44bb1fa>>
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
  readonly ingressGroup: {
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
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "ingressGroup",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "IngressGroupDeleteModalFragment"
          }
        ],
        "storageKey": "ingressGroup(id:\"g1\")"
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
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "ingressGroup",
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
            "concreteType": "IngressPage",
            "kind": "LinkedField",
            "name": "ingresses",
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
        "storageKey": "ingressGroup(id:\"g1\")"
      }
    ]
  },
  "params": {
    "cacheID": "4fa5730fe930f37a8a559b10d3403891",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "ingressGroup": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "IngressGroup"
        },
        "ingressGroup.addresses": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "IngressFrontendPage"
        },
        "ingressGroup.addresses.totalCount": (v2/*: any*/),
        "ingressGroup.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "ingressGroup.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "ingressGroup.ingresses": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "IngressPage"
        },
        "ingressGroup.ingresses.totalCount": (v2/*: any*/),
        "ingressGroup.isDefault": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "ingressGroup.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "IngressGroupDeleteModalTestQuery",
    "operationKind": "query",
    "text": "query IngressGroupDeleteModalTestQuery {\n  ingressGroup(id: \"g1\") {\n    ...IngressGroupDeleteModalFragment\n    id\n  }\n}\n\nfragment IngressGroupDeleteModalFragment on IngressGroup {\n  entityId\n  name\n  isDefault\n  addresses: ingressFrontends {\n    totalCount\n  }\n  ingresses {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "98ba280ddc4a08e45ea349e9e1405be1";

export default node;
