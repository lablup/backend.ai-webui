/**
 * @generated SignedSource<<c828d652e646920e761068328e3d2539>>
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
export type AdminIngressGatewayGroupDetailPageQuery$variables = {
  id: string;
  skip: boolean;
};
export type AdminIngressGatewayGroupDetailPageQuery$data = {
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
    readonly ingressGatewayCount: {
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
    readonly " $fragmentSpreads": FragmentRefs<"IngressGatewayGroupDeleteModalFragment" | "IngressGatewayGroupSettingModalFragment">;
  } | null | undefined;
};
export type AdminIngressGatewayGroupDetailPageQuery = {
  response: AdminIngressGatewayGroupDetailPageQuery$data;
  variables: AdminIngressGatewayGroupDetailPageQuery$variables;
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
  "alias": "ingressGatewayCount",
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
    "name": "AdminIngressGatewayGroupDetailPageQuery",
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
                "name": "IngressGatewayGroupSettingModalFragment"
              },
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "IngressGatewayGroupDeleteModalFragment"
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
    "name": "AdminIngressGatewayGroupDetailPageQuery",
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
    "cacheID": "163e5f4a2ae241aa0498216fdcda463f",
    "id": null,
    "metadata": {},
    "name": "AdminIngressGatewayGroupDetailPageQuery",
    "operationKind": "query",
    "text": "query AdminIngressGatewayGroupDetailPageQuery(\n  $id: UUID!\n  $skip: Boolean!\n) {\n  ingressGatewayGroup(id: $id) @skip(if: $skip) {\n    id\n    entityId\n    name\n    purpose\n    network\n    wildcardDomain\n    httpsPorts\n    tcpPorts\n    allowedClientIps\n    isDefault\n    ingressGatewayCount: ingressGateways {\n      totalCount\n    }\n    addressCount: ingressFrontends {\n      totalCount\n    }\n    domainCount: domains {\n      totalCount\n    }\n    projectCount: projects {\n      totalCount\n    }\n    ...IngressGatewayGroupSettingModalFragment\n    ...IngressGatewayGroupDeleteModalFragment\n  }\n}\n\nfragment IngressGatewayGroupDeleteModalFragment on IngressGatewayGroup {\n  entityId\n  name\n  isDefault\n  addresses: ingressFrontends {\n    totalCount\n  }\n  ingressGateways {\n    totalCount\n  }\n}\n\nfragment IngressGatewayGroupSettingModalFragment on IngressGatewayGroup {\n  entityId\n  name\n  purpose\n  network\n  wildcardDomain\n  httpsPorts\n  tcpPorts\n  allowedClientIps\n  isDefault\n  domainFrontends: ingressFrontends(filter: {state: {notEquals: RELEASING}}) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "99b2df860db114ac4bc5c34679aab099";

export default node;
