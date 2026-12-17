/**
 * @generated SignedSource<<7973d71829726bd796dc24e151ede40d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIDeploymentOwnerInfo_deployment$data = {
  readonly creator: {
    readonly email: string;
    readonly fullName: string | null | undefined;
    readonly id: string;
    readonly username: string;
  } | null | undefined;
  readonly id: string;
  readonly " $fragmentType": "BAIDeploymentOwnerInfo_deployment";
};
export type BAIDeploymentOwnerInfo_deployment$key = {
  readonly " $data"?: BAIDeploymentOwnerInfo_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIDeploymentOwnerInfo_deployment">;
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
  "name": "BAIDeploymentOwnerInfo_deployment",
  "selections": [
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "creator",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "email",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "username",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "fullName",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};
})();

(node as any).hash = "8f33e777c919ee084f464b39a55b0f50";

export default node;
