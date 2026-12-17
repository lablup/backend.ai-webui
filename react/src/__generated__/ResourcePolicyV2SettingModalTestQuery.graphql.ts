/**
 * @generated SignedSource<<a6527bf7e30a4a330b3ce5da9628c1ae>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourcePolicyV2SettingModalTestQuery$variables = Record<PropertyKey, never>;
export type ResourcePolicyV2SettingModalTestQuery$data = {
  readonly adminResourcePolicies: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ResourcePolicyV2SettingModalFragment">;
    }>;
  };
};
export type ResourcePolicyV2SettingModalTestQuery = {
  response: ResourcePolicyV2SettingModalTestQuery$data;
  variables: ResourcePolicyV2SettingModalTestQuery$variables;
};

const node: ConcreteRequest = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourcePolicyV2SettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePolicyPage",
        "kind": "LinkedField",
        "name": "adminResourcePolicies",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ResourcePolicyV2SettingModalFragment"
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
    "name": "ResourcePolicyV2SettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePolicyPage",
        "kind": "LinkedField",
        "name": "adminResourcePolicies",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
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
                "name": "defaultForUnspecified",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceLimit",
                "kind": "LinkedField",
                "name": "totalResourceSlots",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "slotName",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "quantity",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxConcurrentSessions",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxConcurrentSftpSessions",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxContainersPerSession",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxPendingSessionCount",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxTier",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "allowSudo",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "containerUidMin",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "containerUidMax",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxSessionCountPerModelSession",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxCustomizedImageCount",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxConcurrentLogins",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "maxNetworkCount",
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
    "cacheID": "9c87916f77d8afa5d6c3e289a77a5710",
    "id": null,
    "metadata": {},
    "name": "ResourcePolicyV2SettingModalTestQuery",
    "operationKind": "query",
    "text": "query ResourcePolicyV2SettingModalTestQuery {\n  adminResourcePolicies {\n    items {\n      ...ResourcePolicyV2SettingModalFragment\n      id\n    }\n  }\n}\n\nfragment ResourcePolicyV2SettingModalFragment on ResourcePolicy {\n  id\n  entityId\n  name\n  defaultForUnspecified\n  totalResourceSlots {\n    slotName\n    quantity\n  }\n  maxConcurrentSessions\n  maxConcurrentSftpSessions\n  maxContainersPerSession\n  maxPendingSessionCount\n  maxTier\n  allowSudo\n  containerUidMin\n  containerUidMax\n  maxSessionCountPerModelSession\n  maxCustomizedImageCount\n  maxConcurrentLogins\n  maxNetworkCount\n}\n"
  }
};

(node as any).hash = "ca30f45414a33e0ffdbe57d9ddc0ee4b";

export default node;
