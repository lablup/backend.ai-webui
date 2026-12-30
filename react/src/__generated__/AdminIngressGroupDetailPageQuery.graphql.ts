/**
 * @generated SignedSource<<990d1d17512c1ce14e78933bc007fd7d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGatewayGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type AdminIngressGroupDetailPageQuery$variables = {
  id: string;
  skip: boolean;
};
export type AdminIngressGroupDetailPageQuery$data = {
  readonly ingressGatewayGroup?: {
    readonly addressCount: {
      readonly totalCount: number;
    };
    readonly allowedClientIps: ReadonlyArray<string>;
    readonly domainCount: {
      readonly totalCount: number;
    };
    readonly entityId: string;
    readonly httpsPorts: ReadonlyArray<number>;
    readonly id: string;
    readonly ingressCount: {
      readonly totalCount: number;
    };
    readonly isDefault: boolean;
    readonly name: string;
    readonly network: IngressGatewayGroupNetwork;
    readonly projectCount: {
      readonly totalCount: number;
    };
    readonly purpose: IngressGatewayGroupPurpose;
    readonly tcpPorts: ReadonlyArray<number>;
    readonly wildcardDomain: string | null | undefined;
    readonly " $fragmentSpreads": FragmentRefs<"IngressGroupDeleteModalFragment" | "IngressGroupSettingModalFragment">;
  } | null | undefined;
};
export type AdminIngressGroupDetailPageQuery = {
  response: AdminIngressGroupDetailPageQuery$data;
  variables: AdminIngressGroupDetailPageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "purpose",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "network",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "wildcardDomain",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "httpsPorts",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "tcpPorts",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "allowedClientIps",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "isDefault",
  "storageKey": null
},
v12 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v13 = {
  "alias": "ingressCount",
  "args": null,
  "concreteType": "IngressGatewayPage",
  "kind": "LinkedField",
  "name": "ingressGateways",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
},
v14 = {
  "alias": "addressCount",
  "args": null,
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
},
v15 = {
  "alias": "domainCount",
  "args": null,
  "concreteType": "DomainIngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "domains",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
},
v16 = {
  "alias": "projectCount",
  "args": null,
  "concreteType": "ProjectIngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "projects",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminIngressGroupDetailPageQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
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
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v13/*: any*/),
              (v14/*: any*/),
              (v15/*: any*/),
              (v16/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "IngressGroupSettingModalFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "IngressGroupDeleteModalFragment"
              }
            ],
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminIngressGroupDetailPageQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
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
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              (v13/*: any*/),
              (v14/*: any*/),
              (v15/*: any*/),
              (v16/*: any*/),
              {
                "alias": "domainFrontends",
                "args": [
                  {
                    "kind": "Literal",
                    "name": "filter",
                    "value": {
                      "state": {
                        "notEquals": "RELEASING"
                      }
                    }
                  }
                ],
                "concreteType": "IngressFrontendPage",
                "kind": "LinkedField",
                "name": "ingressFrontends",
                "plural": false,
                "selections": (v12/*: any*/),
                "storageKey": "ingressFrontends(filter:{\"state\":{\"notEquals\":\"RELEASING\"}})"
              },
              {
                "alias": "addresses",
                "args": null,
                "concreteType": "IngressFrontendPage",
                "kind": "LinkedField",
                "name": "ingressFrontends",
                "plural": false,
                "selections": (v12/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressGatewayPage",
                "kind": "LinkedField",
                "name": "ingressGateways",
                "plural": false,
                "selections": (v12/*: any*/),
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "766ef8dfc6ffc15199fa826b58f4e20d",
    "id": null,
    "metadata": {},
    "name": "AdminIngressGroupDetailPageQuery",
    "operationKind": "query",
    "text": "query AdminIngressGroupDetailPageQuery(\n  $id: UUID!\n  $skip: Boolean!\n) {\n  ingressGatewayGroup(id: $id) @skip(if: $skip) {\n    id\n    entityId\n    name\n    purpose\n    network\n    wildcardDomain\n    httpsPorts\n    tcpPorts\n    allowedClientIps\n    isDefault\n    ingressCount: ingressGateways {\n      totalCount\n    }\n    addressCount: ingressFrontends {\n      totalCount\n    }\n    domainCount: domains {\n      totalCount\n    }\n    projectCount: projects {\n      totalCount\n    }\n    ...IngressGroupSettingModalFragment\n    ...IngressGroupDeleteModalFragment\n  }\n}\n\nfragment IngressGroupDeleteModalFragment on IngressGatewayGroup {\n  entityId\n  name\n  isDefault\n  addresses: ingressFrontends {\n    totalCount\n  }\n  ingressGateways {\n    totalCount\n  }\n}\n\nfragment IngressGroupSettingModalFragment on IngressGatewayGroup {\n  entityId\n  name\n  purpose\n  network\n  wildcardDomain\n  httpsPorts\n  tcpPorts\n  allowedClientIps\n  isDefault\n  domainFrontends: ingressFrontends(filter: {state: {notEquals: RELEASING}}) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "0267b15a8d6a7fd8a13403b028e6f890";

export default node;
