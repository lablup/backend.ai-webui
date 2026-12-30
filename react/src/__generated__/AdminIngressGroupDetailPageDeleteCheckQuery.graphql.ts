/**
 * @generated SignedSource<<22840f3d4dcda55f0be4c5907e234f24>>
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
  readonly ingressGroup: {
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
            "selections": (v2/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "IngressPage",
            "kind": "LinkedField",
            "name": "ingresses",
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
    "cacheID": "5d89238f0ee45717923773966a178871",
    "id": null,
    "metadata": {},
    "name": "AdminIngressGroupDetailPageDeleteCheckQuery",
    "operationKind": "query",
    "text": "query AdminIngressGroupDetailPageDeleteCheckQuery(\n  $id: UUID!\n) {\n  ingressGroup(id: $id) {\n    ...IngressGroupDeleteModalFragment\n    id\n  }\n}\n\nfragment IngressGroupDeleteModalFragment on IngressGroup {\n  entityId\n  name\n  isDefault\n  addresses: ingressFrontends {\n    totalCount\n  }\n  ingresses {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "74be044aeb5884880b802bb8b9a25030";

export default node;
