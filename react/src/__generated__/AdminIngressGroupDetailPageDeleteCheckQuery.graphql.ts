/**
 * @generated SignedSource<<0b037c6ec5fae8c1fc5c080cd697e8ec>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AdminIngressGroupDetailPageDeleteCheckQuery$variables = {
  id: string;
};
export type AdminIngressGroupDetailPageDeleteCheckQuery$data = {
  readonly ingressGatewayGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"IngressGroupDeleteModalFragment">;
  } | null | undefined;
};
export type AdminIngressGroupDetailPageDeleteCheckQuery = {
  response: AdminIngressGroupDetailPageDeleteCheckQuery$data;
  variables: AdminIngressGroupDetailPageDeleteCheckQuery$variables;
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
v2 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminIngressGroupDetailPageDeleteCheckQuery",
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
            "args": null,
            "kind": "FragmentSpread",
            "name": "IngressGroupDeleteModalFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminIngressGroupDetailPageDeleteCheckQuery",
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
            "selections": (v2/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "IngressGatewayPage",
            "kind": "LinkedField",
            "name": "ingressGateways",
            "plural": false,
            "selections": (v2/*: any*/),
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
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "9e8aee1f03173a8da17a5a766338a956",
    "id": null,
    "metadata": {},
    "name": "AdminIngressGroupDetailPageDeleteCheckQuery",
    "operationKind": "query",
    "text": "query AdminIngressGroupDetailPageDeleteCheckQuery(\n  $id: UUID!\n) {\n  ingressGatewayGroup(id: $id) {\n    ...IngressGroupDeleteModalFragment\n    id\n  }\n}\n\nfragment IngressGroupDeleteModalFragment on IngressGatewayGroup {\n  entityId\n  name\n  isDefault\n  addresses: ingressFrontends {\n    totalCount\n  }\n  ingressGateways {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "881b317c6aa5db956e256a6f3790f67b";

export default node;
