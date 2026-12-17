/**
 * @generated SignedSource<<8b4c5bfa9926754400634da7840bba60>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type UpdateUsersModalFragment$data = ReadonlyArray<{
  readonly email: string;
  readonly entityId: string;
  readonly id: string;
  readonly projects: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly type: ProjectType;
    }>;
  };
  readonly " $fragmentType": "UpdateUsersModalFragment";
}>;
export type UpdateUsersModalFragment$key = ReadonlyArray<{
  readonly " $data"?: UpdateUsersModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"UpdateUsersModalFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "UpdateUsersModalFragment",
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
      "name": "email",
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 100
        }
      ],
      "concreteType": "ProjectPage",
      "kind": "LinkedField",
      "name": "projects",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "Project",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            (v0/*: any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "type",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "projects(limit:100)"
    }
  ],
  "type": "User",
  "abstractKey": null
};
})();

(node as any).hash = "74de0347c058fa91d578fb47f7e5c968";

export default node;
