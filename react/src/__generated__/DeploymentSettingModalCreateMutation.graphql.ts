/**
 * @generated SignedSource<<062743c5c6d1e57e202bdeb03ec3c69f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type CreateModelDeploymentInput = {
  agentIds?: ReadonlyArray<string> | null | undefined;
  initialRevision: InitialModelRevisionInput;
  name: string;
  openToPublic?: boolean | null | undefined;
  projectId: string;
  replicaCount?: number | null | undefined;
  resourceGroupId: string;
  revisionHistoryLimit?: number | null | undefined;
  routePort?: number | null | undefined;
  strategy?: string | null | undefined;
  strategySettings?: unknown | null | undefined;
  tags?: ReadonlyArray<string> | null | undefined;
};
export type InitialModelRevisionInput = {
  clusterMode?: ClusterMode | null | undefined;
  clusterSize?: number | null | undefined;
  environ?: unknown | null | undefined;
  imageId?: string | null | undefined;
  modelDefinition?: unknown | null | undefined;
  modelMountConfig: ModelMountConfigInput;
  mounts?: ReadonlyArray<DeploymentRevisionMountInput> | null | undefined;
  presetValues?: ReadonlyArray<RuntimeVariantPresetValueInput> | null | undefined;
  resourceOpts?: unknown | null | undefined;
  resourceSlots?: ReadonlyArray<ResourceSlotQuantityInput> | null | undefined;
  revisionPresetId?: string | null | undefined;
  runtimeVariantId?: string | null | undefined;
};
export type ResourceSlotQuantityInput = {
  quantity: string;
  slotName: string;
};
export type RuntimeVariantPresetValueInput = {
  runtimeVariantPresetId: string;
  value: string;
};
export type ModelMountConfigInput = {
  definitionPath?: string | null | undefined;
  mountDestination?: string | null | undefined;
  permission?: VFolderMountPermission | null | undefined;
  subpath?: string | null | undefined;
  vfolderId: string;
};
export type DeploymentRevisionMountInput = {
  mountDestination?: string | null | undefined;
  mountPermission?: VFolderMountPermission | null | undefined;
  subpath?: string | null | undefined;
  vfolderId: string;
};
export type DeploymentSettingModalCreateMutation$variables = {
  input: CreateModelDeploymentInput;
};
export type DeploymentSettingModalCreateMutation$data = {
  readonly createModelDeployment: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type DeploymentSettingModalCreateMutation = {
  response: DeploymentSettingModalCreateMutation$data;
  variables: DeploymentSettingModalCreateMutation$variables;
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
    "concreteType": "ModelDeployment",
    "kind": "LinkedField",
    "name": "createModelDeployment",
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
    "name": "DeploymentSettingModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentSettingModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "336d37ec10cdcbfa4f5cb84f9961457a",
    "id": null,
    "metadata": {},
    "name": "DeploymentSettingModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentSettingModalCreateMutation(\n  $input: CreateModelDeploymentInput!\n) {\n  createModelDeployment(input: $input) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "737fedff88184648416e0bd57bdd16f4";

export default node;
