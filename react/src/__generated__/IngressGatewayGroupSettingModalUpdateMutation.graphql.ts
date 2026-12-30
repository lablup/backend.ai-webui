/**
 * @generated SignedSource<<6351c1177670e4eebbd9393b3966f465>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGatewayGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type UpdateIngressGatewayGroupInput = {
  allowedClientIps?: ReadonlyArray<string> | null | undefined;
  httpsPorts?: ReadonlyArray<number> | null | undefined;
  isDefault?: boolean | null | undefined;
  name?: string | null | undefined;
  network?: IngressGatewayGroupNetwork | null | undefined;
  tcpPorts?: ReadonlyArray<number> | null | undefined;
  wildcardDomain?: string | null | undefined;
};
export type IngressGatewayGroupSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateIngressGatewayGroupInput;
};
export type IngressGatewayGroupSettingModalUpdateMutation$data = {
  readonly updateIngressGatewayGroup: {
    readonly id: string;
    readonly " $fragmentSpreads": FragmentRefs<"IngressGatewayGroupSettingModalFragment">;
  };
};
export type IngressGatewayGroupSettingModalUpdateMutation = {
  response: IngressGatewayGroupSettingModalUpdateMutation$data;
  variables: IngressGatewayGroupSettingModalUpdateMutation$variables;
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
    "name": "input"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  },
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGatewayGroupSettingModalUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "updateIngressGatewayGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "IngressGatewayGroupSettingModalFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayGroupSettingModalUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "updateIngressGatewayGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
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
            "name": "purpose",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "network",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "wildcardDomain",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "httpsPorts",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "tcpPorts",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "allowedClientIps",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "isDefault",
            "storageKey": null
          },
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
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "totalCount",
                "storageKey": null
              }
            ],
            "storageKey": "ingressFrontends(filter:{\"state\":{\"notEquals\":\"RELEASING\"}})"
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "891298aec8e29d6bd837749a0c69effc",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGatewayGroupSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateIngressGatewayGroupInput!\n) {\n  updateIngressGatewayGroup(id: $id, input: $input) {\n    id\n    ...IngressGatewayGroupSettingModalFragment\n  }\n}\n\nfragment IngressGatewayGroupSettingModalFragment on IngressGatewayGroup {\n  entityId\n  name\n  purpose\n  network\n  wildcardDomain\n  httpsPorts\n  tcpPorts\n  allowedClientIps\n  isDefault\n  domainFrontends: ingressFrontends(filter: {state: {notEquals: RELEASING}}) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "e9f82485f9630899f2a8302e3afbc2c9";

export default node;
