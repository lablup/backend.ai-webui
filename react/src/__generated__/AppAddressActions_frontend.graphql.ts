/**
 * @generated SignedSource<<2283cd718ce1c4d462a9955d762a49ee>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressActions_frontend$data = {
  readonly entityId: string;
  readonly ingressGatewayGroupId: string;
  readonly ingressId: string;
  readonly state: IngressFrontendState;
  readonly targetPort: number | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressMoveModal_frontend" | "AppAddressReleaseModal_frontend" | "AppAddressSettingModal_frontend">;
  readonly " $fragmentType": "AppAddressActions_frontend";
};
export type AppAddressActions_frontend$key = {
  readonly " $data"?: AppAddressActions_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressActions_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressActions_frontend",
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
      "name": "ingressId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ingressGatewayGroupId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "targetPort",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "state",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressSettingModal_frontend"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressMoveModal_frontend"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressReleaseModal_frontend"
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "1dc73c18bce13111ea2b4135925ef50f";

export default node;
