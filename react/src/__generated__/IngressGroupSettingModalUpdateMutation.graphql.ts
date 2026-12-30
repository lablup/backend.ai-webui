/**
 * @generated SignedSource<<3e65264e3adb38605d39ce5f36f8b04b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type UpdateIngressGroupInput = {
  allowedClientIps?: ReadonlyArray<string> | null | undefined;
  httpsPorts?: ReadonlyArray<number> | null | undefined;
  isDefault?: boolean | null | undefined;
  name?: string | null | undefined;
  network?: IngressGroupNetwork | null | undefined;
  tcpPorts?: ReadonlyArray<number> | null | undefined;
  wildcardDomain?: string | null | undefined;
};
export type IngressGroupSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateIngressGroupInput;
};
export type IngressGroupSettingModalUpdateMutation$data = {
  readonly updateIngressGroup: {
    readonly id: string;
    readonly " $fragmentSpreads": FragmentRefs<"IngressGroupSettingModalFragment">;
  };
};
export type IngressGroupSettingModalUpdateMutation = {
  response: IngressGroupSettingModalUpdateMutation$data;
  variables: IngressGroupSettingModalUpdateMutation$variables;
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
    "name": "IngressGroupSettingModalUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "updateIngressGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "IngressGroupSettingModalFragment"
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
    "name": "IngressGroupSettingModalUpdateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "updateIngressGroup",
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
    "cacheID": "6c734334c9371d90065058646f1cb155",
    "id": null,
    "metadata": {},
    "name": "IngressGroupSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateIngressGroupInput!\n) {\n  updateIngressGroup(id: $id, input: $input) {\n    id\n    ...IngressGroupSettingModalFragment\n  }\n}\n\nfragment IngressGroupSettingModalFragment on IngressGroup {\n  entityId\n  name\n  purpose\n  network\n  wildcardDomain\n  httpsPorts\n  tcpPorts\n  allowedClientIps\n  isDefault\n  domainFrontends: ingressFrontends(filter: {state: {notEquals: RELEASING}}) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "105a9fc8b5ff196a906354397c0dcd28";

export default node;
