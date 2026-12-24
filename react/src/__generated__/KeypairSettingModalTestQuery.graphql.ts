/**
 * @generated SignedSource<<580b5ac52080341acba820bf688331dc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type KeypairSettingModalTestQuery$variables = Record<PropertyKey, never>;
export type KeypairSettingModalTestQuery$data = {
  readonly keypair: {
    readonly " $fragmentSpreads": FragmentRefs<"KeypairSettingModalFragment">;
  } | null | undefined;
};
export type KeypairSettingModalTestQuery = {
  response: KeypairSettingModalTestQuery$data;
  variables: KeypairSettingModalTestQuery$variables;
};

const node: ConcreteRequest = {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "KeypairSettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "KeyPair",
        "kind": "LinkedField",
        "name": "keypair",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "KeypairSettingModalFragment"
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
    "name": "KeypairSettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "KeyPair",
        "kind": "LinkedField",
        "name": "keypair",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "rate_limit",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "access_key",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resource_policy",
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
    "cacheID": "85395a187924119ca2de0446d8acb28f",
    "id": null,
    "metadata": {},
    "name": "KeypairSettingModalTestQuery",
    "operationKind": "query",
    "text": "query KeypairSettingModalTestQuery {\n  keypair {\n    ...KeypairSettingModalFragment\n    id\n  }\n}\n\nfragment KeypairSettingModalFragment on KeyPair {\n  rate_limit\n  access_key\n  resource_policy\n}\n"
  }
};

(node as any).hash = "7a6e2679a610206082a66fe05e74f73e";

export default node;
