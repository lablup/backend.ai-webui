/**
 * @generated SignedSource<<444ab7759604791a2201511ac35eee28>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type DeploymentSettingModal_deployment$data = {
  readonly desiredReplicaCount: number | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly managedBy: DeploymentManager | null | undefined;
  readonly name: string;
  readonly replicaCount: number;
  readonly resourceGroup: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly tags: ReadonlyArray<string>;
  readonly " $fragmentType": "DeploymentSettingModal_deployment";
};
export type DeploymentSettingModal_deployment$key = {
  readonly " $data"?: DeploymentSettingModal_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentSettingModal_deployment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentSettingModal_deployment",
  "selections": [
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "tags",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "replicaCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "desiredReplicaCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "managedBy",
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
        (v0/*: any*/),
        (v1/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};
})();

(node as any).hash = "3a1e5875d43dcc17beb69cd08100a47b";

export default node;
