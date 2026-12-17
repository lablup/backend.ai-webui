/**
 * @generated SignedSource<<9efac68f6de221b07984a2af37169be4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ModelCardAccessLevel = "INTERNAL" | "PUBLIC" | "%future added value";
export type CreateModelCardInput = {
  accessLevel?: ModelCardAccessLevel | null | undefined;
  architecture?: string | null | undefined;
  author?: string | null | undefined;
  category?: string | null | undefined;
  description?: string | null | undefined;
  framework?: ReadonlyArray<string> | null | undefined;
  label?: ReadonlyArray<string> | null | undefined;
  license?: string | null | undefined;
  modelVersion?: string | null | undefined;
  name: string;
  projectId: string;
  readme?: string | null | undefined;
  resourceRequirements?: ReadonlyArray<ModelCardResourceRequirementInput> | null | undefined;
  task?: string | null | undefined;
  title?: string | null | undefined;
  vfolderId: string;
};
export type ModelCardResourceRequirementInput = {
  minQuantity: string;
  slotName: string;
};
export type AdminModelCardSettingModalCreateMutation$variables = {
  input: CreateModelCardInput;
};
export type AdminModelCardSettingModalCreateMutation$data = {
  readonly createModelCard: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type AdminModelCardSettingModalCreateMutation = {
  response: AdminModelCardSettingModalCreateMutation$data;
  variables: AdminModelCardSettingModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "ModelCard",
    "kind": "LinkedField",
    "name": "createModelCard",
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
        "kind": "ScalarField",
        "name": "entityId",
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
    "name": "AdminModelCardSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminModelCardSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "d39ca3b35e5bb07e7a98f41bc2188dd7",
    "id": null,
    "metadata": {},
    "name": "AdminModelCardSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation AdminModelCardSettingModalCreateMutation(\n  $input: CreateModelCardInput!\n) {\n  createModelCard(input: $input) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "6991a4ae0599f55f6b2943ad4546f473";

export default node;
