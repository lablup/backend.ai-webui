/**
 * @generated SignedSource<<504a4429be4461bd74fb5fb50afe425c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppAddressIngressGatewayTabQuery$variables = {
  groupId: string;
};
export type AppAddressIngressGatewayTabQuery$data = {
  readonly ingressGatewayGroup: {
    readonly allowedClientIps: ReadonlyArray<string>;
    readonly httpsPorts: ReadonlyArray<number>;
    readonly tcpPorts: ReadonlyArray<number>;
    readonly wildcardDomain: string | null | undefined;
  } | null | undefined;
};
export type AppAddressIngressGatewayTabQuery = {
  response: AppAddressIngressGatewayTabQuery$data;
  variables: AppAddressIngressGatewayTabQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "groupId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "groupId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "wildcardDomain",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "httpsPorts",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tcpPorts",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "allowedClientIps",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressIngressGatewayTabQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "IngressGatewayGroup",
          "kind": "LinkedField",
          "name": "ingressGatewayGroup",
          "plural": false,
          "selections": [
            (v2/*: any*/),
            (v3/*: any*/),
            (v4/*: any*/),
            (v5/*: any*/)
          ],
          "storageKey": null
        },
        "to": "NULL"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressIngressGatewayTabQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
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
    "cacheID": "3b1437314d9d334e181572a709f45a42",
    "id": null,
    "metadata": {},
    "name": "AppAddressIngressGatewayTabQuery",
    "operationKind": "query",
    "text": "query AppAddressIngressGatewayTabQuery(\n  $groupId: UUID!\n) {\n  ingressGatewayGroup(id: $groupId) {\n    wildcardDomain\n    httpsPorts\n    tcpPorts\n    allowedClientIps\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "a8e2599d3d39cebe15f7884dad4dbe2e";

export default node;
