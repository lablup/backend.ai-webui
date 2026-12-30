/**
 * @generated SignedSource<<95776024e0d88c9b7bc0a58721db80c3>>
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
    readonly namespace: string | null | undefined;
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

(node as any).hash = "79ba3d6b726e80f036fdce6ccac2b5db";

export default node;
