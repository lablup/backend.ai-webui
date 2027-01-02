/**
 * @generated SignedSource<<f98a33193769a752f9305163a4a89788>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type IngressPortEnforcement = "PREFERRED" | "STRICT" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type CreateModelDeploymentInput = {
  agentIds?: ReadonlyArray<string> | null | undefined;
  ingressFrontends?: ReadonlyArray<DeploymentIngressFrontendInput> | null | undefined;
  initialRevision?: InitialModelRevisionInput | null | undefined;
  name: string;
  projectId: string;
  recipe?: RecipeStartInput | null | undefined;
  replicaCount?: number | null | undefined;
  resourceGroupId?: string | null | undefined;
  revisionHistoryLimit?: number | null | undefined;
  strategy?: string | null | undefined;
  strategySettings?: unknown | null | undefined;
  tags?: ReadonlyArray<string> | null | undefined;
};
export type DeploymentIngressFrontendInput = {
  ingressGatewayGroupId: string;
  port?: number | null | undefined;
  portEnforcement?: IngressPortEnforcement | null | undefined;
  subdomain?: string | null | undefined;
  targetPort: number;
};
export type InitialModelRevisionInput = {
  clusterMode?: ClusterMode | null | undefined;
  clusterSize?: number | null | undefined;
  deviceModelId?: string | null | undefined;
  environ?: unknown | null | undefined;
  imageId?: string | null | undefined;
  modelDefinition?: unknown | null | undefined;
  modelMountConfig?: ModelMountConfigInput | null | undefined;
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
export type RecipeStartInput = {
  configurationId?: string | null | undefined;
  deviceModelId?: string | null | undefined;
  inputs?: unknown | null | undefined;
  recipeId: string;
  revisionId?: string | null | undefined;
};
export type ModelCardDeployModalMutation$variables = {
  input: CreateModelDeploymentInput;
};
export type ModelCardDeployModalMutation$data = {
  readonly createModelDeployment: {
    readonly entityId: string;
    readonly id: string;
  };
};
export type ModelCardDeployModalMutation = {
  response: ModelCardDeployModalMutation$data;
  variables: ModelCardDeployModalMutation$variables;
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
    "name": "ModelCardDeployModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ModelCardDeployModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ecdce82bb8040460783eba84d015feeb",
    "id": null,
    "metadata": {},
    "name": "ModelCardDeployModalMutation",
    "operationKind": "mutation",
    "text": "mutation ModelCardDeployModalMutation(\n  $input: CreateModelDeploymentInput!\n) {\n  createModelDeployment(input: $input) {\n    id\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "a75cae574df78498016c926e5ffae34d";

export default node;
