/**
 * @generated SignedSource<<5863d91df363d4731a3253f24be17fb8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AdminDeploymentPresetSettingPageSourceModelRevisionQuery$variables = {
  id: string;
  skip: boolean;
};
export type AdminDeploymentPresetSettingPageSourceModelRevisionQuery$data = {
  readonly modelDeployment?: {
    readonly revisions: {
      readonly items: ReadonlyArray<{
        readonly deploymentRevisionId: string | null | undefined;
        readonly " $fragmentSpreads": FragmentRefs<"AdminDeploymentPresetSettingPageContent_sourceModelRevision">;
      }>;
    };
  } | null | undefined;
};
export type AdminDeploymentPresetSettingPageSourceModelRevisionQuery = {
  response: AdminDeploymentPresetSettingPageSourceModelRevisionQuery$data;
  variables: AdminDeploymentPresetSettingPageSourceModelRevisionQuery$variables;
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
    "name": "skip"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "deploymentRevisionId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminDeploymentPresetSettingPageSourceModelRevisionQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "ModelDeployment",
            "kind": "LinkedField",
            "name": "modelDeployment",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v2/*: any*/),
                "concreteType": "ModelRevisionPage",
                "kind": "LinkedField",
                "name": "revisions",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelRevision",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v3/*: any*/),
                      {
                        "args": null,
                        "kind": "FragmentSpread",
                        "name": "AdminDeploymentPresetSettingPageContent_sourceModelRevision"
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "revisions(limit:100)"
              }
            ],
            "storageKey": null
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminDeploymentPresetSettingPageSourceModelRevisionQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "ModelDeployment",
            "kind": "LinkedField",
            "name": "modelDeployment",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": (v2/*: any*/),
                "concreteType": "ModelRevisionPage",
                "kind": "LinkedField",
                "name": "revisions",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelRevision",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      (v3/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "runtimeVariantId",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "environ",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "DeploymentRevisionPresetValue",
                        "kind": "LinkedField",
                        "name": "presetValues",
                        "plural": true,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "kind": "ScalarField",
                            "name": "runtimeVariantPresetId",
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
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "modelDefinitionOverride",
                        "storageKey": null
                      },
                      (v4/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "revisions(limit:100)"
              },
              (v4/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "b4b4336cc5504479aa23f65867e7c5da",
    "id": null,
    "metadata": {},
    "name": "AdminDeploymentPresetSettingPageSourceModelRevisionQuery",
    "operationKind": "query",
    "text": "query AdminDeploymentPresetSettingPageSourceModelRevisionQuery(\n  $id: UUID!\n  $skip: Boolean!\n) {\n  modelDeployment(id: $id) @skip(if: $skip) {\n    revisions(limit: 100) {\n      items {\n        deploymentRevisionId\n        ...AdminDeploymentPresetSettingPageContent_sourceModelRevision\n        id\n      }\n    }\n    id\n  }\n}\n\nfragment AdminDeploymentPresetSettingPageContent_sourceModelRevision on ModelRevision {\n  runtimeVariantId\n  environ\n  presetValues {\n    runtimeVariantPresetId\n    value\n  }\n  modelDefinitionOverride\n}\n"
  }
};
})();

(node as any).hash = "7733b44f3ed30b7a38554a0e59a08cf6";

export default node;
