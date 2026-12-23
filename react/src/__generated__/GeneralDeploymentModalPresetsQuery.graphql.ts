/**
 * @generated SignedSource<<3a295795e2b4c5f9806cab68d0e222e4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GeneralDeploymentModalPresetsQuery$variables = {
  projectId: string;
  resourceGroupId: string;
};
export type GeneralDeploymentModalPresetsQuery$data = {
  readonly resourcePresetAvailabilities: {
    readonly presets: ReadonlyArray<{
      readonly presetId: string;
      readonly sharedMemory: number | null | undefined;
    }>;
  };
};
export type GeneralDeploymentModalPresetsQuery = {
  response: GeneralDeploymentModalPresetsQuery$data;
  variables: GeneralDeploymentModalPresetsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "resourceGroupId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "projectId",
            "variableName": "projectId"
          },
          {
            "kind": "Variable",
            "name": "resourceGroupId",
            "variableName": "resourceGroupId"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      }
    ],
    "concreteType": "ResourcePresetAvailabilitiesPayload",
    "kind": "LinkedField",
    "name": "resourcePresetAvailabilities",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourcePresetAvailability",
        "kind": "LinkedField",
        "name": "presets",
        "plural": true,
        "selections": [
          {
            "alias": "presetId",
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "sharedMemory",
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
    "name": "GeneralDeploymentModalPresetsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "GeneralDeploymentModalPresetsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "2c9b30a4f5dc777708e883d28ff7ac90",
    "id": null,
    "metadata": {},
    "name": "GeneralDeploymentModalPresetsQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalPresetsQuery(\n  $projectId: UUID!\n  $resourceGroupId: UUID!\n) {\n  resourcePresetAvailabilities(input: {projectId: $projectId, resourceGroupId: $resourceGroupId}) {\n    presets {\n      presetId: id\n      sharedMemory\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a070ead856558dc6445edb72da7bb08f";

export default node;
