/**
 * @generated SignedSource<<a4dc010e0e0b6e8ff1bd7790386752d7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIAdminUserV2TableTestQuery$variables = Record<PropertyKey, never>;
export type BAIAdminUserV2TableTestQuery$data = {
  readonly adminUsers: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIAdminUserV2TableFragment">;
    }>;
  };
};
export type BAIAdminUserV2TableTestQuery = {
  response: BAIAdminUserV2TableTestQuery$data;
  variables: BAIAdminUserV2TableTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIAdminUserV2TableTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "UserPage",
        "kind": "LinkedField",
        "name": "adminUsers",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIAdminUserV2TableFragment"
              }
            ],
            "storageKey": null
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
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIAdminUserV2TableTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "UserPage",
        "kind": "LinkedField",
        "name": "adminUsers",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v0/*: any*/),
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "email",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "username",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fullName",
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
                "name": "integrationName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "role",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "isActive",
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
                "name": "desiredState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "allowedClientIps",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "UserTotp",
                "kind": "LinkedField",
                "name": "totp",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "activated",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "activatedAt",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "UserPassword",
                "kind": "LinkedField",
                "name": "password",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "changeRequired",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "UserContainer",
                "kind": "LinkedField",
                "name": "container",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "uid",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "mainGid",
                    "storageKey": null
                  }
                ],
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
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "domain",
                "plural": false,
                "selections": [
                  (v2/*: any*/),
                  (v0/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourcePolicy",
                "kind": "LinkedField",
                "name": "resourcePolicy",
                "plural": false,
                "selections": [
                  (v1/*: any*/),
                  (v2/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "allowSudo",
                    "storageKey": null
                  },
                  (v0/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "StoragePolicy",
                "kind": "LinkedField",
                "name": "storagePolicy",
                "plural": false,
                "selections": [
                  (v1/*: any*/),
                  (v2/*: any*/),
                  (v0/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": [
                  {
                    "kind": "Literal",
                    "name": "limit",
                    "value": 100
                  },
                  {
                    "kind": "Literal",
                    "name": "orderBy",
                    "value": [
                      {
                        "key": "ASC"
                      }
                    ]
                  }
                ],
                "concreteType": "EntityLabelPage",
                "kind": "LinkedField",
                "name": "entityLabels",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "EntityLabel",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "key",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "value",
                        "storageKey": null
                      },
                      (v0/*: any*/),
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
                ],
                "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "b7668b5091b3fc5bd121f64df1d28c9c",
    "id": null,
    "metadata": {},
    "name": "BAIAdminUserV2TableTestQuery",
    "operationKind": "query",
    "text": "query BAIAdminUserV2TableTestQuery {\n  adminUsers {\n    items {\n      ...BAIAdminUserV2TableFragment\n      id\n    }\n  }\n}\n\nfragment BAIAdminUserV2TableFragment on User {\n  id\n  entityId\n  email\n  username\n  fullName\n  description\n  integrationName\n  role\n  isActive\n  state\n  desiredState\n  allowedClientIps\n  totp {\n    activated\n    activatedAt\n  }\n  password {\n    changeRequired\n  }\n  container {\n    uid\n    mainGid\n  }\n  createdAt\n  updatedAt\n  domain {\n    name\n    id\n  }\n  resourcePolicy {\n    entityId\n    name\n    allowSudo\n    id\n  }\n  storagePolicy {\n    entityId\n    name\n    id\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "ddb3ecd43ead4dcb2fee7ca75c967ae2";

export default node;
