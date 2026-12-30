/**
 * @generated SignedSource<<c79a9f311e8f97fba8975e5d645f8f72>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressOverview_frontend$data = {
  readonly appName: string | null | undefined;
  readonly entityId: string;
  readonly entityType: string;
  readonly failureReason: string | null | undefined;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly port: number;
  readonly state: IngressFrontendState;
  readonly targetPort: number | null | undefined;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "AppAddressOverview_frontend";
};
export type AppAddressOverview_frontend$key = {
  readonly " $data"?: AppAddressOverview_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressOverview_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressOverview_frontend",
  "selections": [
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "port",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "url",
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
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "failureReason",
      "storageKey": null
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "fd6d610c00e245b3eb590049ebe7b538";

export default node;
