/**
 * @generated SignedSource<<200bb2630f71c7e087b6e697fe3b8c0d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ImageType = "COMPUTE" | "SERVICE" | "SYSTEM" | "%future added value";
export type UpdateImageInput = {
  labelOverrides?: ReadonlyArray<ImageLabelOverrideInput> | null | undefined;
  resourceLimits?: ReadonlyArray<ImageResourceLimitInput> | null | undefined;
  type?: ImageType | null | undefined;
};
export type ImageLabelOverrideInput = {
  key: string;
  value?: string | null | undefined;
};
export type ImageResourceLimitInput = {
  max?: string | null | undefined;
  min?: string | null | undefined;
  slotName: string;
};
export type ManageAppsModalMutation$variables = {
  id: string;
  input: UpdateImageInput;
};
export type ManageAppsModalMutation$data = {
  readonly updateImage: {
    readonly id: string;
    readonly labelOverrides: ReadonlyArray<{
      readonly key: string;
      readonly value: string | null | undefined;
    }>;
  };
};
export type ManageAppsModalMutation = {
  response: ManageAppsModalMutation$data;
  variables: ManageAppsModalMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "updateImage",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ImageLabelOverride",
        "kind": "LinkedField",
        "name": "labelOverrides",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "key",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "value",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ManageAppsModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ManageAppsModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "85a897038eb54a1f1566a1e31728bc8f",
    "id": null,
    "metadata": {},
    "name": "ManageAppsModalMutation",
    "operationKind": "mutation",
    "text": "mutation ManageAppsModalMutation(\n  $id: UUID!\n  $input: UpdateImageInput!\n) {\n  updateImage(id: $id, input: $input) {\n    id\n    labelOverrides {\n      key\n      value\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c6ee321c53901224b997b9e6d3ad28bb";

export default node;
