/**
 * @generated SignedSource<<0c2e32554062077bb2b69d5f6f83eaff>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type UsersPanelDomainQuery$variables = {
  domainId: string;
};
export type UsersPanelDomainQuery$data = {
  readonly active: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly admins: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly inactive: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type UsersPanelDomainQuery = {
  response: UsersPanelDomainQuery$data;
  variables: UsersPanelDomainQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "domainId"
  }
],
v1 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v2 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "email": "ASC"
    }
  ]
},
v3 = {
  "fields": [
    {
      "items": [
        {
          "kind": "Variable",
          "name": "domainIds.0",
          "variableName": "domainId"
        }
      ],
      "kind": "ListValue",
      "name": "domainIds"
    }
  ],
  "kind": "ObjectValue",
  "name": "scope"
},
v4 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v5 = {
  "alias": "active",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "isActive": true
      }
    },
    (v1/*: any*/),
    (v2/*: any*/),
    (v3/*: any*/)
  ],
  "concreteType": "UserPage",
  "kind": "LinkedField",
  "name": "scopedUsers",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": null
},
v6 = {
  "alias": "inactive",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "isActive": false
      }
    },
    (v1/*: any*/),
    (v2/*: any*/),
    (v3/*: any*/)
  ],
  "concreteType": "UserPage",
  "kind": "LinkedField",
  "name": "scopedUsers",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": null
},
v7 = {
  "alias": "admins",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "isActive": true,
        "role": {
          "equals": "ADMIN"
        }
      }
    },
    (v1/*: any*/),
    (v2/*: any*/),
    (v3/*: any*/)
  ],
  "concreteType": "UserPage",
  "kind": "LinkedField",
  "name": "scopedUsers",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "UsersPanelDomainQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v5/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v6/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v7/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UsersPanelDomainQuery",
    "selections": [
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/)
    ]
  },
  "params": {
    "cacheID": "f9c86558f3c255a30fcc09cb01e4e847",
    "id": null,
    "metadata": {},
    "name": "UsersPanelDomainQuery",
    "operationKind": "query",
    "text": "query UsersPanelDomainQuery(\n  $domainId: UUID!\n) {\n  active: scopedUsers(orderBy: [{email: ASC}], scope: {domainIds: [$domainId]}, filter: {isActive: true}, limit: 1) {\n    totalCount\n  }\n  inactive: scopedUsers(orderBy: [{email: ASC}], scope: {domainIds: [$domainId]}, filter: {isActive: false}, limit: 1) {\n    totalCount\n  }\n  admins: scopedUsers(orderBy: [{email: ASC}], scope: {domainIds: [$domainId]}, filter: {isActive: true, role: {equals: ADMIN}}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "96392867f20cd743457c6ce49b6bd365";

export default node;
