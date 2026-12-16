/**
 * @generated SignedSource<<df1b497016bf5f7e683e5369a2efd70e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type useBackendAIAppLauncherFragment$data = {
  readonly commit_status: string | null | undefined;
  readonly name: string | null | undefined;
  readonly project_id: string | null | undefined;
  readonly row_id: string;
  readonly scaling_group: string | null | undefined;
  readonly service_ports: string | null | undefined;
  readonly vfolder_mounts: ReadonlyArray<string | null | undefined> | null | undefined;
  readonly " $fragmentType": "useBackendAIAppLauncherFragment";
} | null | undefined;
export type useBackendAIAppLauncherFragment$key = {
  readonly " $data"?: useBackendAIAppLauncherFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"useBackendAIAppLauncherFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useBackendAIAppLauncherFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "row_id",
        "storageKey": null
      },
      "action": "NONE"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "vfolder_mounts",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "scaling_group",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "project_id",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "service_ports",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "commit_status",
      "storageKey": null
    }
  ],
  "type": "ComputeSessionNode",
  "abstractKey": null
};

(node as any).hash = "0310754b1c7df1d6b43f441a78600746";

export default node;
