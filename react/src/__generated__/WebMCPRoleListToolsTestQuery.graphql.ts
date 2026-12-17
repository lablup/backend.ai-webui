/**
 * @generated SignedSource<<25c6c5d2d342aa8a5e9eb1091bb1ade8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type WebMCPRoleListToolsTestQuery$variables = Record<PropertyKey, never>;
export type WebMCPRoleListToolsTestQuery$data = {
  readonly adminRoles: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"WebMCPRoleListToolsFragment">;
    }>;
  };
};
export type WebMCPRoleListToolsTestQuery = {
  response: WebMCPRoleListToolsTestQuery$data;
  variables: WebMCPRoleListToolsTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 10
  },
  {
    "kind": "Literal",
    "name": "offset",
    "value": 0
  }
],
v1 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "DateTime"
},
v2 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "UUID"
},
v3 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "WebMCPRoleListToolsTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "RolePage",
        "kind": "LinkedField",
        "name": "adminRoles",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Role",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "WebMCPRoleListToolsFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminRoles(limit:10,offset:0)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "WebMCPRoleListToolsTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "RolePage",
        "kind": "LinkedField",
        "name": "adminRoles",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Role",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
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
                "name": "source",
                "storageKey": null
              },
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
                "name": "autoAssign",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "createdAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "updatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "scopeType",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "scopeId",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminRoles(limit:10,offset:0)"
      }
    ]
  },
  "params": {
    "cacheID": "b4140621a34ace9b1122ef0af393ab04",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminRoles": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "RolePage"
        },
        "adminRoles.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Role"
        },
        "adminRoles.items.autoAssign": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "adminRoles.items.createdAt": (v1/*: any*/),
        "adminRoles.items.description": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "adminRoles.items.entityId": (v2/*: any*/),
        "adminRoles.items.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "adminRoles.items.name": (v3/*: any*/),
        "adminRoles.items.scopeId": (v2/*: any*/),
        "adminRoles.items.scopeType": (v3/*: any*/),
        "adminRoles.items.source": {
          "enumValues": [
            "SYSTEM",
            "CUSTOM"
          ],
          "nullable": false,
          "plural": false,
          "type": "RoleSource"
        },
        "adminRoles.items.state": {
          "enumValues": [
            "READY",
            "DELETED"
          ],
          "nullable": false,
          "plural": false,
          "type": "RoleState"
        },
        "adminRoles.items.updatedAt": (v1/*: any*/)
      }
    },
    "name": "WebMCPRoleListToolsTestQuery",
    "operationKind": "query",
    "text": "query WebMCPRoleListToolsTestQuery {\n  adminRoles(limit: 10, offset: 0) {\n    items {\n      ...WebMCPRoleListToolsFragment\n      id\n    }\n  }\n}\n\nfragment WebMCPRoleListToolsFragment on Role {\n  id\n  entityId\n  name\n  description\n  source\n  state\n  autoAssign\n  createdAt\n  updatedAt\n  scopeType\n  scopeId\n}\n"
  }
};
})();

(node as any).hash = "cf56a6d5587278a3d322cd0ec9a8c84a";

export default node;
