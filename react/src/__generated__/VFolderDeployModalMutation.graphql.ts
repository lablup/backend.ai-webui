/**
 * @generated SignedSource<<46853ce199a5299af0ff8e2536f836b2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type CreateDeploymentInput = {
  agentIds?: ReadonlyArray<string> | null | undefined;
  initialRevision: InitialDeploymentRevisionInput;
  name: string;
  openToPublic?: boolean | null | undefined;
  projectId: string;
  replicaCount?: number | null | undefined;
  resourceGroupId: string;
  revisionHistoryLimit?: number | null | undefined;
  strategy?: string | null | undefined;
  strategySettings?: unknown | null | undefined;
  tags?: ReadonlyArray<string> | null | undefined;
};
export type InitialDeploymentRevisionInput = {
  bootstrapScript?: string | null | undefined;
  callbackUrl?: string | null | undefined;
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
  startupCommand?: string | null | undefined;
  terminationGracePeriod?: number | null | undefined;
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
export type VFolderDeployModalMutation$variables = {
  input: CreateDeploymentInput;
};
export type VFolderDeployModalMutation$data = {
  readonly createDeployment: {
    readonly desiredState: DeploymentDesiredState;
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly state: DeploymentState;
  };
};
export type VFolderDeployModalMutation = {
  response: VFolderDeployModalMutation$data;
  variables: VFolderDeployModalMutation$variables;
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
    "concreteType": "Deployment",
    "kind": "LinkedField",
    "name": "createDeployment",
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
        "name": "state",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "desiredState",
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
    "name": "VFolderDeployModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "VFolderDeployModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "fa60bfb01525b845a8a60b4fd2a60309",
    "id": null,
    "metadata": {},
    "name": "VFolderDeployModalMutation",
    "operationKind": "mutation",
    "text": "mutation VFolderDeployModalMutation(\n  $input: CreateDeploymentInput!\n) {\n  createDeployment(input: $input) {\n    id\n    entityId\n    name\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "b368f84c601fe12ddead42fb142569d0";

export default node;
