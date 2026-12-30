/**
 * @generated SignedSource<<605ef2cdc3a908353c9cd4200f03439a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGatewaySettingModalFragment$data = {
  readonly entityId: string;
  readonly executionEnvironment: {
    readonly name: string;
    readonly namespace: string | null | undefined;
  } | null | undefined;
  readonly executionEnvironmentId: string;
  readonly gateway: {
    readonly name: string;
    readonly namespace: string;
  } | null | undefined;
  readonly " $fragmentType": "IngressGatewaySettingModalFragment";
};
export type IngressGatewaySettingModalFragment$key = {
  readonly " $data"?: IngressGatewaySettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"IngressGatewaySettingModalFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "namespace",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "IngressGatewaySettingModalFragment",
  "selections": [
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
      "name": "executionEnvironmentId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "KubernetesGateway",
      "kind": "LinkedField",
      "name": "gateway",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        (v1/*: any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ExecutionEnvironment",
      "kind": "LinkedField",
      "name": "executionEnvironment",
      "plural": false,
      "selections": [
        (v1/*: any*/),
        (v0/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "IngressGateway",
  "abstractKey": null
};
})();

(node as any).hash = "160772f3ad5453f36432332af0528ebd";

export default node;
