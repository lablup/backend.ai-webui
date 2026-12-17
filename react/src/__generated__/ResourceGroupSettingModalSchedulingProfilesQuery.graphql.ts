/**
 * @generated SignedSource<<fae74125d7d578152495e2bd7f22628d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourceGroupSettingModalSchedulingProfilesQuery$variables = Record<PropertyKey, never>;
export type ResourceGroupSettingModalSchedulingProfilesQuery$data = {
  readonly adminSchedulingProfiles: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
      readonly scheduler: string;
    }>;
  };
};
export type ResourceGroupSettingModalSchedulingProfilesQuery = {
  response: ResourceGroupSettingModalSchedulingProfilesQuery$data;
  variables: ResourceGroupSettingModalSchedulingProfilesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "ASC"
      }
    ]
  }
],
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
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "scheduler",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupSettingModalSchedulingProfilesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "SchedulingProfilePage",
        "kind": "LinkedField",
        "name": "adminSchedulingProfiles",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingProfile",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminSchedulingProfiles(limit:100,orderBy:[{\"name\":\"ASC\"}])"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ResourceGroupSettingModalSchedulingProfilesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "SchedulingProfilePage",
        "kind": "LinkedField",
        "name": "adminSchedulingProfiles",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingProfile",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/),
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
        ],
        "storageKey": "adminSchedulingProfiles(limit:100,orderBy:[{\"name\":\"ASC\"}])"
      }
    ]
  },
  "params": {
    "cacheID": "dda01d8ee159e006bce0b302bf76aa54",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupSettingModalSchedulingProfilesQuery",
    "operationKind": "query",
    "text": "query ResourceGroupSettingModalSchedulingProfilesQuery {\n  adminSchedulingProfiles(orderBy: [{name: ASC}], limit: 100) {\n    items {\n      entityId\n      name\n      scheduler\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ac7d2e9b323db6ac3ee9d7622bde5d6c";

export default node;
