/**
 * @generated SignedSource<<f9bd2809e33001d7068f16f51c5af4ce>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type DeploymentAddRevisionModal_deployment$data = {
  readonly creator: {
    readonly email: string;
    readonly entityId: string;
  } | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly project: {
    readonly name: string;
    readonly type: ProjectType;
  } | null | undefined;
  readonly projectId: string;
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentType": "DeploymentAddRevisionModal_deployment";
};
export type DeploymentAddRevisionModal_deployment$key = {
  readonly " $data"?: DeploymentAddRevisionModal_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_deployment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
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
  "name": "DeploymentAddRevisionModal_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "projectId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "project",
      "plural": false,
      "selections": [
        (v1/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "type",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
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
        }
      ],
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
        (v1/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};
})();

(node as any).hash = "ccf557ac07b49a5511ac15a96c96f84f";

export default node;
