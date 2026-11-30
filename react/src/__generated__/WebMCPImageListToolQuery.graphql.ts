/**
 * @generated SignedSource<<47d998192ebbce56287050dd409333d3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type WebMCPImageListToolQuery$variables = {
  installed?: boolean | null | undefined;
};
export type WebMCPImageListToolQuery$data = {
  readonly images: ReadonlyArray<{
    readonly architecture: string | null | undefined;
    readonly id: string | null | undefined;
    readonly installed: boolean | null | undefined;
    readonly labels: ReadonlyArray<{
      readonly key: string | null | undefined;
      readonly value: string | null | undefined;
    } | null | undefined> | null | undefined;
    readonly namespace: string | null | undefined;
    readonly registry: string | null | undefined;
    readonly tag: string | null | undefined;
  } | null | undefined> | null | undefined;
};
export type WebMCPImageListToolQuery = {
  response: WebMCPImageListToolQuery$data;
  variables: WebMCPImageListToolQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "installed"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "is_installed",
        "variableName": "installed"
      }
    ],
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "images",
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
        "name": "registry",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "namespace",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "tag",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "architecture",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "installed",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "KVPair",
        "kind": "LinkedField",
        "name": "labels",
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
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "WebMCPImageListToolQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "WebMCPImageListToolQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "926ec81aa47923b692630582d021a9e5",
    "id": null,
    "metadata": {},
    "name": "WebMCPImageListToolQuery",
    "operationKind": "query",
    "text": "query WebMCPImageListToolQuery(\n  $installed: Boolean\n) {\n  images(is_installed: $installed) {\n    id\n    registry\n    namespace\n    tag\n    architecture\n    installed\n    labels {\n      key\n      value\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "40aa2d9f59c9bb38aba1b97458a8b3b3";

export default node;
