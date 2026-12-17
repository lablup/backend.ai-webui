/**
 * @generated SignedSource<<4fdbc9f9ad3a1056d49303ebcb20100c>>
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
export type ManageImageResourceLimitModalMutation$variables = {
  id: string;
  input: UpdateImageInput;
};
export type ManageImageResourceLimitModalMutation$data = {
  readonly updateImage: {
    readonly id: string;
    readonly resourceLimits: ReadonlyArray<{
      readonly max: string | null | undefined;
      readonly min: string | null | undefined;
      readonly slotName: string;
    }>;
  };
};
export type ManageImageResourceLimitModalMutation = {
  response: ManageImageResourceLimitModalMutation$data;
  variables: ManageImageResourceLimitModalMutation$variables;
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
        "concreteType": "ImageResourceLimit",
        "kind": "LinkedField",
        "name": "resourceLimits",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "slotName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "min",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "max",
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
    "name": "ManageImageResourceLimitModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ManageImageResourceLimitModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "f04baec0db22d6de326e02bc6bf7123b",
    "id": null,
    "metadata": {},
    "name": "ManageImageResourceLimitModalMutation",
    "operationKind": "mutation",
    "text": "mutation ManageImageResourceLimitModalMutation(\n  $id: UUID!\n  $input: UpdateImageInput!\n) {\n  updateImage(id: $id, input: $input) {\n    id\n    resourceLimits {\n      slotName\n      min\n      max\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8c40f9debf20473e569467be5e4c2068";

export default node;
