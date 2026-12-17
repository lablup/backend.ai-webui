/**
 * @generated SignedSource<<4058f63aa8791dc4aee141843a5e16f4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type RetentionPolicySettingModalTestQuery$variables = Record<PropertyKey, never>;
export type RetentionPolicySettingModalTestQuery$data = {
  readonly adminRetentionPolicies: {
    readonly items: ReadonlyArray<{
      readonly retentionPeriodDays: number;
      readonly " $fragmentSpreads": FragmentRefs<"RetentionPolicySettingModalFragment">;
    }>;
  };
};
export type RetentionPolicySettingModalTestQuery = {
  response: RetentionPolicySettingModalTestQuery$data;
  variables: RetentionPolicySettingModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "retentionPeriodDays",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "RetentionPolicySettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "RetentionPolicyPage",
        "kind": "LinkedField",
        "name": "adminRetentionPolicies",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "RetentionPolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v0/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "RetentionPolicySettingModalFragment"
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
    "name": "RetentionPolicySettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "RetentionPolicyPage",
        "kind": "LinkedField",
        "name": "adminRetentionPolicies",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "RetentionPolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v0/*: any*/),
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
                "name": "category",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "enabled",
                "storageKey": null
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
    "cacheID": "baca625dc650ee9cbc7245c6bc677cb9",
    "id": null,
    "metadata": {},
    "name": "RetentionPolicySettingModalTestQuery",
    "operationKind": "query",
    "text": "query RetentionPolicySettingModalTestQuery {\n  adminRetentionPolicies {\n    items {\n      retentionPeriodDays\n      ...RetentionPolicySettingModalFragment\n      id\n    }\n  }\n}\n\nfragment RetentionPolicySettingModalFragment on RetentionPolicy {\n  id\n  entityId\n  category\n  retentionPeriodDays\n  enabled\n}\n"
  }
};
})();

(node as any).hash = "3843e05ce34a4be58b23478db7708e0d";

export default node;
