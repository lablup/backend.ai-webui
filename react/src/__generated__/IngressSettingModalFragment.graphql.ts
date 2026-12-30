/**
 * @generated SignedSource<<b57c6ac53a3755429777e040412efedc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressSettingModalFragment$data = {
  readonly entityId: string;
  readonly executionEnvironment: {
    readonly name: string;
  } | null | undefined;
  readonly executionEnvironmentId: string;
  readonly gateway: {
    readonly name: string;
    readonly namespace: string;
  } | null | undefined;
  readonly " $fragmentType": "IngressSettingModalFragment";
};
export type IngressSettingModalFragment$key = {
  readonly " $data"?: IngressSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"IngressSettingModalFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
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
  "name": "IngressSettingModalFragment",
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
      "concreteType": "IngressGateway",
      "kind": "LinkedField",
      "name": "gateway",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "namespace",
          "storageKey": null
        },
        (v0/*: any*/)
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
        (v0/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "Ingress",
  "abstractKey": null
};
})();

(node as any).hash = "d2a209d159e7d265a38fdc1d930945a7";

export default node;
