/**
 * @generated SignedSource<<c95face02af594281e8a0d816753ec97>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DomainResourceGroupAlertFragment$data = {
  readonly domainId: string;
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
  readonly resourceGroupId: string;
  readonly " $fragmentType": "DomainResourceGroupAlertFragment";
};
export type DomainResourceGroupAlertFragment$key = {
  readonly " $data"?: DomainResourceGroupAlertFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DomainResourceGroupAlertFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DomainResourceGroupAlertFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resourceGroupId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "domainId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "DomainFairShare",
  "abstractKey": null
};

(node as any).hash = "46e1f2f896349873eb44b922ded214eb";

export default node;
