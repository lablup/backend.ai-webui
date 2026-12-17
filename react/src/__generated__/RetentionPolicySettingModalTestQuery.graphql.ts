/**
 * @generated SignedSource<<8b7dddf746edbc897eee5a574af401ea>>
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
      readonly " $fragmentSpreads": FragmentRefs<"RetentionPolicySettingModalFragment">;
    }>;
  };
};
export type RetentionPolicySettingModalTestQuery = {
  response: RetentionPolicySettingModalTestQuery$data;
  variables: RetentionPolicySettingModalTestQuery$variables;
};

const node: ConcreteRequest = {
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
                "name": "retentionPeriodDays",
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
    "cacheID": "3567d93330079400dc44585ba87ca9e1",
    "id": null,
    "metadata": {},
    "name": "RetentionPolicySettingModalTestQuery",
    "operationKind": "query",
    "text": "query RetentionPolicySettingModalTestQuery {\n  adminRetentionPolicies {\n    items {\n      ...RetentionPolicySettingModalFragment\n      id\n    }\n  }\n}\n\nfragment RetentionPolicySettingModalFragment on RetentionPolicy {\n  id\n  entityId\n  category\n  retentionPeriodDays\n  enabled\n}\n"
  }
};

(node as any).hash = "f3a46d54512804a354bde305056b8976";

export default node;
