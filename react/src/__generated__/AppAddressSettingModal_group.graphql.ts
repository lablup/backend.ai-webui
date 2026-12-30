/**
 * @generated SignedSource<<cd61b823bafce226b4fae6c6547e14b3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AppAddressSettingModal_group$data = {
  readonly httpsPorts: ReadonlyArray<number>;
  readonly wildcardDomain: string | null | undefined;
  readonly " $fragmentType": "AppAddressSettingModal_group";
};
export type AppAddressSettingModal_group$key = {
  readonly " $data"?: AppAddressSettingModal_group$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressSettingModal_group">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressSettingModal_group",
  "selections": [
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
    }
  ],
  "type": "IngressGatewayGroup",
  "abstractKey": null
};

(node as any).hash = "bfa7ef63bfdf2390cfe5cc2af55ff6a5";

export default node;
