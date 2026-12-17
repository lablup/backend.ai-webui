/**
 * @generated SignedSource<<a75900607b5a49f2a95df9f9acce6f55>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ModelCardAccessLevel = "INTERNAL" | "PUBLIC" | "%future added value";
export type UpdateModelCardInput = {
  accessLevel?: ModelCardAccessLevel | null | undefined;
  architecture?: string | null | undefined;
  author?: string | null | undefined;
  category?: string | null | undefined;
  description?: string | null | undefined;
  framework?: ReadonlyArray<string> | null | undefined;
  label?: ReadonlyArray<string> | null | undefined;
  license?: string | null | undefined;
  modelVersion?: string | null | undefined;
  name?: string | null | undefined;
  readme?: string | null | undefined;
  resourceRequirements?: ReadonlyArray<ModelCardResourceRequirementInput> | null | undefined;
  task?: string | null | undefined;
  title?: string | null | undefined;
  vfolderId?: string | null | undefined;
};
export type ModelCardResourceRequirementInput = {
  minQuantity: string;
  slotName: string;
};
export type AdminModelCardSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateModelCardInput;
};
export type AdminModelCardSettingModalUpdateMutation$data = {
  readonly updateModelCard: {
    readonly accessLevel: ModelCardAccessLevel;
    readonly architecture: string | null | undefined;
    readonly author: string | null | undefined;
    readonly category: string | null | undefined;
    readonly description: string | null | undefined;
    readonly framework: ReadonlyArray<string>;
    readonly id: string;
    readonly label: ReadonlyArray<string>;
    readonly license: string | null | undefined;
    readonly modelVersion: string | null | undefined;
    readonly name: string;
    readonly readme: string | null | undefined;
    readonly task: string | null | undefined;
    readonly title: string | null | undefined;
    readonly updatedAt: string;
  };
};
export type AdminModelCardSettingModalUpdateMutation = {
  response: AdminModelCardSettingModalUpdateMutation$data;
  variables: AdminModelCardSettingModalUpdateMutation$variables;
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
    "concreteType": "ModelCard",
    "kind": "LinkedField",
    "name": "updateModelCard",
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
        "name": "name",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "accessLevel",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "author",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "title",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "modelVersion",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "description",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "task",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "category",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "architecture",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "framework",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "label",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "license",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "readme",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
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
    "name": "AdminModelCardSettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminModelCardSettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "71c986d57e39a222b09c6493858e3d03",
    "id": null,
    "metadata": {},
    "name": "AdminModelCardSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation AdminModelCardSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateModelCardInput!\n) {\n  updateModelCard(id: $id, input: $input) {\n    id\n    name\n    accessLevel\n    author\n    title\n    modelVersion\n    description\n    task\n    category\n    architecture\n    framework\n    label\n    license\n    readme\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "e4e9ae2a13f2870832da3223bd09ff39";

export default node;
