/**
 * @generated SignedSource<<75bf81fe8ff0def98a66053fa0c3c5b4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupSchedulerTypeAlertFragment$data = {
  readonly name: string;
  readonly schedulingProfile: {
    readonly scheduler: string;
  } | null | undefined;
  readonly " $fragmentType": "ResourceGroupSchedulerTypeAlertFragment";
};
export type ResourceGroupSchedulerTypeAlertFragment$key = {
  readonly " $data"?: ResourceGroupSchedulerTypeAlertFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupSchedulerTypeAlertFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResourceGroupSchedulerTypeAlertFragment",
  "selections": [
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
      "concreteType": "SchedulingProfile",
      "kind": "LinkedField",
      "name": "schedulingProfile",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "scheduler",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ResourceGroup",
  "abstractKey": null
};

(node as any).hash = "b2bc57541fbaa5359d9788085bb321a4";

export default node;
