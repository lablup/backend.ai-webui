/**
 * @generated SignedSource<<c4796116d39d9b7a45d73c7aec6c2aaa>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentEndpointCard_deployment$data = {
  readonly accessTokens: {
    readonly totalCount: number;
  };
  readonly openToPublic: boolean;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "DeploymentEndpointCard_deployment";
};
export type DeploymentEndpointCard_deployment$key = {
  readonly " $data"?: DeploymentEndpointCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentEndpointCard_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentEndpointCard_deployment",
  "selections": [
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
      "name": "openToPublic",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentAccessTokenPage",
      "kind": "LinkedField",
      "name": "accessTokens",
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
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "cd032a9a872e1678c7d0dab70d94feba";

export default node;
