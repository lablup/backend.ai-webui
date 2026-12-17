/**
 * @generated SignedSource<<3ddb61bb0c509ae5436f65424de4fd25>>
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
        "storageKey": "adminSchedulingProfiles(limit:100)"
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
        "storageKey": "adminSchedulingProfiles(limit:100)"
      }
    ]
  },
  "params": {
    "cacheID": "1332a6ee0617ee5b433dac1f86e41904",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupSettingModalSchedulingProfilesQuery",
    "operationKind": "query",
    "text": "query ResourceGroupSettingModalSchedulingProfilesQuery {\n  adminSchedulingProfiles(limit: 100) {\n    items {\n      entityId\n      name\n      scheduler\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9b7c37baf18b132abe04124cc022fba1";

export default node;
