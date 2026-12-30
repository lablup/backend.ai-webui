/**
 * @generated SignedSource<<986e11f0ef404dfb6ed82151c9319920>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressAccessTokensTab_frontend$data = {
  readonly appName: string | null | undefined;
  readonly entityId: string;
  readonly entityType: string;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly ingressId: string;
  readonly targetPort: number | null | undefined;
  readonly " $fragmentType": "AppAddressAccessTokensTab_frontend";
};
export type AppAddressAccessTokensTab_frontend$key = {
  readonly " $data"?: AppAddressAccessTokensTab_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressAccessTokensTab_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressAccessTokensTab_frontend",
  "selections": [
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
      "name": "entityType",
      "storageKey": null
    },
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
      "name": "appName",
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
      "name": "ingressGatewayGroupPurpose",
      "storageKey": null
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "7006d619cc396e2c88459e1fc52d5ca8";

export default node;
