/**
 * @generated SignedSource<<86ebae434cea909365076a3569ab6d06>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ProjectResourceGroupWarningIconTestQuery$variables = {
  projectId: string;
};
export type ProjectResourceGroupWarningIconTestQuery$data = {
  readonly adminProjectFairShare: {
    readonly " $fragmentSpreads": FragmentRefs<"ProjectResourceGroupWarningIconFragment">;
  } | null | undefined;
  readonly group_node: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIProjectSettingModalFragment">;
  } | null | undefined;
};
export type ProjectResourceGroupWarningIconTestQuery = {
  response: ProjectResourceGroupWarningIconTestQuery$data;
  variables: ProjectResourceGroupWarningIconTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "projectId",
    "variableName": "projectId"
  },
  {
    "kind": "Literal",
    "name": "resourceGroupName",
    "value": "gpu"
  }
],
v2 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "node"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v6 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "JSONString"
},
v7 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectResourceGroupWarningIconTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ProjectFairShare",
        "kind": "LinkedField",
        "name": "adminProjectFairShare",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ProjectResourceGroupWarningIconFragment"
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "GroupNode",
        "kind": "LinkedField",
        "name": "group_node",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "BAIProjectSettingModalFragment"
          }
        ],
        "storageKey": "group_node(id:\"node\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectResourceGroupWarningIconTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ProjectFairShare",
        "kind": "LinkedField",
        "name": "adminProjectFairShare",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "projectId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "domainName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resourceGroupName",
            "storageKey": null
          },
          (v3/*: any*/)
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "GroupNode",
        "kind": "LinkedField",
        "name": "group_node",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "row_id",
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
            "name": "description",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "is_active",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "total_resource_slots",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "allowed_vfolder_hosts",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "integration_id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resource_policy",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "type",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "container_registry",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "scaling_groups",
            "storageKey": null
          }
        ],
        "storageKey": "group_node(id:\"node\")"
      }
    ]
  },
  "params": {
    "cacheID": "292457a2af15115a294c236f434df03b",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminProjectFairShare": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ProjectFairShare"
        },
        "adminProjectFairShare.domainName": (v4/*: any*/),
        "adminProjectFairShare.id": (v5/*: any*/),
        "adminProjectFairShare.projectId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "adminProjectFairShare.resourceGroupName": (v4/*: any*/),
        "group_node": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "GroupNode"
        },
        "group_node.allowed_vfolder_hosts": (v6/*: any*/),
        "group_node.container_registry": (v6/*: any*/),
        "group_node.description": (v7/*: any*/),
        "group_node.id": (v5/*: any*/),
        "group_node.integration_id": (v7/*: any*/),
        "group_node.is_active": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Boolean"
        },
        "group_node.name": (v7/*: any*/),
        "group_node.resource_policy": (v7/*: any*/),
        "group_node.row_id": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "UUID"
        },
        "group_node.scaling_groups": {
          "enumValues": null,
          "nullable": true,
          "plural": true,
          "type": "String"
        },
        "group_node.total_resource_slots": (v6/*: any*/),
        "group_node.type": (v7/*: any*/)
      }
    },
    "name": "ProjectResourceGroupWarningIconTestQuery",
    "operationKind": "query",
    "text": "query ProjectResourceGroupWarningIconTestQuery(\n  $projectId: UUID!\n) {\n  adminProjectFairShare(resourceGroupName: \"gpu\", projectId: $projectId) {\n    ...ProjectResourceGroupWarningIconFragment\n    id\n  }\n  group_node(id: \"node\") {\n    ...BAIProjectSettingModalFragment\n    id\n  }\n}\n\nfragment BAIProjectSettingModalFragment on GroupNode {\n  id\n  row_id\n  name\n  description\n  is_active\n  total_resource_slots\n  allowed_vfolder_hosts\n  integration_id\n  resource_policy\n  type\n  container_registry\n  scaling_groups\n}\n\nfragment ProjectResourceGroupWarningIconFragment on ProjectFairShare {\n  projectId\n  domainName\n  resourceGroupName\n}\n"
  }
};
})();

(node as any).hash = "40a6626cc75f22379a35f6f84df9b8c3";

export default node;
