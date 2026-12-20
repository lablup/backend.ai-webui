/**
 * @generated SignedSource<<a0570d19a314d6cdf66a2adfe15d0cf4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRevisionCard_deployment$data = {
  readonly currentRevision: {
    readonly id: string;
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_revisionSource">;
  } | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentCurrentRevisionTab_deployment" | "DeploymentRevisionHistoryTab_deployment">;
  readonly " $fragmentType": "DeploymentRevisionCard_deployment";
};
export type DeploymentRevisionCard_deployment$key = {
  readonly " $data"?: DeploymentRevisionCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionCard_deployment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentRevisionCard_deployment",
  "selections": [
    (v0/*: any*/),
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
      "concreteType": "ModelRevision",
      "kind": "LinkedField",
      "name": "currentRevision",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "DeploymentAddRevisionModal_revisionSource"
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentCurrentRevisionTab_deployment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentRevisionHistoryTab_deployment"
    }
  ],
  "type": "ModelDeployment",
  "abstractKey": null
};
})();

(node as any).hash = "2c9e1c1d35943fdbc58679d564b93fe5";

export default node;
