/**
 * @generated SignedSource<<b06b4c05e38f66d352a99c156da028b0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type UserSettingModalFragment$data = {
  readonly allowedClientIps: ReadonlyArray<string> | null | undefined;
  readonly container: {
    readonly mainGid: number | null | undefined;
    readonly uid: number | null | undefined;
  };
  readonly description: string | null | undefined;
  readonly domainId: string;
  readonly email: string;
  readonly emailVerified: boolean;
  readonly entityId: string;
  readonly fullName: string | null | undefined;
  readonly generalProjects: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly type: ProjectType;
    }>;
  };
  readonly id: string;
  readonly isActive: boolean;
  readonly password: {
    readonly changeRequired: boolean;
  } | null | undefined;
  readonly resourcePolicyId: string;
  readonly role: UserRole;
  readonly totp: {
    readonly activated: boolean;
  };
  readonly username: string;
  readonly " $fragmentType": "UserSettingModalFragment";
};
export type UserSettingModalFragment$key = {
  readonly " $data"?: UserSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"UserSettingModalFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "UserSettingModalFragment",
  "selections": [
    (v0/*: any*/),
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "email",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "username",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "fullName",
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
      "name": "role",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "isActive",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "emailVerified",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "UserPassword",
      "kind": "LinkedField",
      "name": "password",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "changeRequired",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "allowedClientIps",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "UserTotp",
      "kind": "LinkedField",
      "name": "totp",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "activated",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "domainId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resourcePolicyId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "UserContainer",
      "kind": "LinkedField",
      "name": "container",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "uid",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "mainGid",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": "generalProjects",
      "args": [
        {
          "kind": "Literal",
          "name": "filter",
          "value": {
            "type": {
              "equals": "GENERAL"
            }
          }
        },
        {
          "kind": "Literal",
          "name": "limit",
          "value": 100
        }
      ],
      "concreteType": "ProjectPage",
      "kind": "LinkedField",
      "name": "projects",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "Project",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            (v0/*: any*/),
            (v1/*: any*/),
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
              "name": "type",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "projects(filter:{\"type\":{\"equals\":\"GENERAL\"}},limit:100)"
    }
  ],
  "type": "User",
  "abstractKey": null
};
})();

(node as any).hash = "ef6543b6e6a8143c2daeab94abba4196";

export default node;
