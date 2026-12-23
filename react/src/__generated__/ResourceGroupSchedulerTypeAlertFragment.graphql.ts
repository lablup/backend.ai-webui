/**
 * @generated SignedSource<<662ed6acee127737898bf10f1042f504>>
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
    readonly entityId: string;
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
          "name": "entityId",
          "storageKey": null
        },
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

(node as any).hash = "1b6174a4d621ebaaae9d41f6b18b44b0";

export default node;
