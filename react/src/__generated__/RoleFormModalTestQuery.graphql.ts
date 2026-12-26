/**
 * @generated SignedSource<<4f702a5c0378e48cb7f5073a6283b138>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type RoleFormModalTestQuery$variables = Record<PropertyKey, never>;
export type RoleFormModalTestQuery$data = {
  readonly adminRole: {
    readonly " $fragmentSpreads": FragmentRefs<"RoleFormModalFragment">;
  } | null | undefined;
};
export type RoleFormModalTestQuery = {
  response: RoleFormModalTestQuery$data;
  variables: RoleFormModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "00000000-0000-0000-0000-000000000000"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RoleFormModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "adminRole",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "RoleFormModalFragment"
          }
        ],
        "storageKey": "adminRole(id:\"00000000-0000-0000-0000-000000000000\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "RoleFormModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "adminRole",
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
            "name": "description",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "autoAssign",
            "storageKey": null
          }
        ],
        "storageKey": "adminRole(id:\"00000000-0000-0000-0000-000000000000\")"
      }
    ]
  },
  "params": {
    "cacheID": "800a2824d0ebd30486bb298ab30b433e",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminRole": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Role"
        },
        "adminRole.autoAssign": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "adminRole.description": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "adminRole.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "adminRole.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "adminRole.name": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "RoleFormModalTestQuery",
    "operationKind": "query",
    "text": "query RoleFormModalTestQuery {\n  adminRole(id: \"00000000-0000-0000-0000-000000000000\") {\n    ...RoleFormModalFragment\n    id\n  }\n}\n\nfragment RoleFormModalFragment on Role {\n  id\n  entityId\n  name\n  description\n  autoAssign\n}\n"
  }
};
})();

(node as any).hash = "8862b11c44e0bd25c97c94ed4b93c79f";

export default node;
