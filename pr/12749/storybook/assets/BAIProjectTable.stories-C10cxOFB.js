import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./toString-DisgP18h.js";import{n as a,t as o}from"./compact-C9OPbfhP.js";import{i as s,r as c}from"./isNumber-BYzZ7mW3.js";import{n as l,t as u}from"./map-CLZMgxwS.js";import{n as d,t as f}from"./includes-DMTgV4pD.js";import{n as ee,t as te}from"./isEmpty-SRC6Jtfi.js";import{n as p,t as ne}from"./isNil-DEmCxAIe.js";import{n as m,t as re}from"./join-10xEyJcT.js";import{o as ie,r as ae,s as oe,t as se}from"./BAIResourceNumberWithIcon-CZ_V6r3s.js";import{n as ce,t as le}from"./uniq-CcbmtdgB.js";import{t as h}from"./jsx-runtime-MKhVqBIO.js";import{n as ue,t as de}from"./useBAIi18n-B2SynhRM.js";import{t as fe}from"./dayjs.min-D7GtMU8l.js";import{t as pe}from"./compiler-runtime-DU4U6aph.js";import{h as g,m as _,o as me,s as he}from"./iframe-D41Ctep-.js";import{t as v}from"./react-relay-CDKBZFrB.js";import{i as ge,n as _e}from"./astryxTagVariant-BBLuIuJu.js";import{a as ve}from"./helper-Cr8zGYIh.js";import{n as ye,t as be}from"./BAIBadge-D3cCAOxZ.js";import{n as xe,t as Se}from"./Token-C31gjkPZ.js";import{n as Ce,t as we}from"./BAITable--yxpGJ9G.js";import{a as Te,i as Ee,n as De,o as Oe,r as y}from"./storybook-mock-utils-BqLAdkd_.js";import{n as ke,t as b}from"./RelayResolver-BK8h-MjU.js";var x;function S(){return(S=t((()=>{x=(function(){var e={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},t={alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},n={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},r=[n],i=[{kind:`Literal`,name:`limit`,value:100}];return{argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIProjectTableFragment`,selections:[e,t,n,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`integrationName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`createdAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{alias:null,args:null,concreteType:`Domain`,kind:`LinkedField`,name:`domain`,plural:!1,selections:r,storageKey:null},{alias:null,args:null,concreteType:`ResourcePolicy`,kind:`LinkedField`,name:`resourcePolicy`,plural:!1,selections:[n,{alias:null,args:null,concreteType:`ResourceLimit`,kind:`LinkedField`,name:`totalResourceSlots`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`slotName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`quantity`,storageKey:null}],storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`StoragePolicy`,kind:`LinkedField`,name:`storagePolicy`,plural:!1,selections:r,storageKey:null},{alias:null,args:i,concreteType:`ResourceGroupPage`,kind:`LinkedField`,name:`resourceGroups`,plural:!1,selections:[{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,n],storageKey:null}],storageKey:`resourceGroups(limit:100)`},{alias:null,args:i,concreteType:`ProjectContainerRegistryPage`,kind:`LinkedField`,name:`containerRegistries`,plural:!1,selections:[{alias:null,args:null,concreteType:`ProjectContainerRegistry`,kind:`LinkedField`,name:`items`,plural:!0,selections:[e,{alias:null,args:null,kind:`ScalarField`,name:`isDefault`,storageKey:null},{alias:null,args:null,concreteType:`ContainerRegistryNamespace`,kind:`LinkedField`,name:`namespace`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`namespace`,storageKey:null},{alias:null,args:null,concreteType:`ContainerRegistry`,kind:`LinkedField`,name:`registry`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`registryName`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`containerRegistries(limit:100)`}],type:`Project`,abstractKey:null}})(),x.hash=`b214bde741d5ccb3f0832bb599ba1de1`})))()}function C(e,t){return t.domain?.name||`-`}function w(e){return e||`-`}function Ae(e){return(0,D.default)(e).format(`lll`)}function je(e){return e?(0,D.default)(e).format(`lll`):`-`}function Me(e){return(0,k.jsx)(Se,{color:ge(e===`GENERAL`?null:`blue`),label:e})}function Ne(e){return!p(e.quantity)}function Pe(e){return(0,k.jsx)(se,{type:e.slotName,value:r(e.quantity)},e.slotName)}function Fe(e,t){let n=c(t.resourcePolicy?.totalResourceSlots,Ne);return ee(n)?`-`:l(n,Pe)}function Ie(e,t){return t.resourcePolicy?.name||`-`}function Le(e,t){return t.storagePolicy?.name||`-`}function Re(e,t){return m(l(t.resourceGroups?.items,`name`),`, `)||`-`}function ze(e){return e.namespace?.registry?.registryName}function T(e,t){return m(ce(o(l(j(t.containerRegistries?.items),ze))),`, `)||`-`}function Be(e){return e.namespace?.namespace}function Ve(e,t){return m(o(l(j(t.containerRegistries?.items),Be)),`, `)||`-`}function He(e){return(0,k.jsx)(_,{copyable:!0,children:e||`-`})}function Ue(e){return e||`-`}function We(e){return e.id}var E,D,O,k,A,j,M,N;function P(){return(P=t((()=>{S(),E=pe(),_e(),ve(),de(),ye(),ae(),g(),Ce(),xe(),D=e(fe(),1),s(),d(),ne(),i(),te(),u(),re(),le(),a(),O=v(),k=h(),A=[`name`,`createdAt`,`updatedAt`],[...A,...A.map(e=>`-${e}`)],j=e=>c(e,`isDefault`),M=e=>f(A,e),N=e=>{"use memo";let t=(0,E.c)(18),n,r,i,a;t[0]===e?(n=t[1],r=t[2],i=t[3],a=t[4]):({projectFragment:i,customizeColumns:n,onChangeOrder:r,...a}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=i,t[4]=a);let{t:o}=ue(),s=(0,O.useFragment)(x,i),c;if(t[5]!==n||t[6]!==o){let e;t[8]===o?e=t[9]:(e=(e,t)=>{if(p(e))return`-`;let n=e===`PURGING`||t.desiredState!=null;return(0,k.jsx)(be,{color:n?`warning`:e===`READY`?`success`:`default`,text:o(n?`comp:BAIProjectTable.Purging`:e===`READY`?`comp:BAIProjectTable.Active`:`comp:BAIProjectTable.Inactive`)})},t[8]=o,t[9]=e);let r=[{key:`name`,title:o(`comp:BAIProjectTable.Name`),dataIndex:`name`,fixed:`left`,sorter:M(`name`)},{key:`domain`,title:o(`comp:BAIProjectTable.Domain`),render:C},{key:`description`,title:o(`comp:BAIProjectTable.Description`),dataIndex:`description`,render:w},{key:`createdAt`,title:o(`comp:BAIProjectTable.CreatedAt`),dataIndex:`createdAt`,render:Ae,sorter:M(`createdAt`)},{key:`updatedAt`,title:o(`comp:BAIProjectTable.ModifiedAt`),dataIndex:`updatedAt`,render:je,sorter:M(`updatedAt`),defaultHidden:!0},{key:`state`,title:o(`comp:BAIProjectTable.Status`),dataIndex:`state`,render:e,defaultHidden:!0},{key:`type`,title:o(`comp:BAIProjectTable.Type`),dataIndex:`type`,render:Me},{key:`total_resource_slots`,title:o(`comp:BAIProjectTable.TotalResourceSlots`),render:Fe},{key:`resource_policy`,title:o(`comp:BAIProjectTable.ResourcePolicy`),exportKey:`resource_policy_name`,render:Ie},{key:`storage_policy`,title:o(`comp:BAIProjectTable.StoragePolicy`),render:Le},{key:`scaling_groups`,title:o(`comp:BAIProjectTable.ScalingGroups`),exportKey:`scaling_group_name`,render:Re},{key:`registry`,title:o(`comp:BAIProjectTable.ContainerRegistry`),exportKey:`container_registry`,render:T},{key:`project`,title:o(`comp:BAIProjectTable.ContainerRegistryProject`),render:Ve},{key:`entityId`,title:o(`comp:BAIProjectTable.ProjectID`),dataIndex:`entityId`,render:He},{key:`integrationName`,title:o(`comp:BAIProjectTable.IntegrationID`),dataIndex:`integrationName`,render:Ue}];c=n?n(r):r,t[5]=n,t[6]=o,t[7]=c}else c=t[7];let l=c,u;t[10]===Symbol.for(`react.memo_cache_sentinel`)?(u={x:`max-content`},t[10]=u):u=t[10];let d;t[11]===r?d=t[12]:(d=e=>{r?.(e||null)},t[11]=r,t[12]=d);let f;return t[13]!==l||t[14]!==s||t[15]!==d||t[16]!==a?(f=(0,k.jsx)(we,{scroll:u,...a,rowKey:We,dataSource:s,columns:l,onChangeOrder:d}),t[13]=l,t[14]=s,t[15]=d,t[16]=a,t[17]=f):f=t[17],f}})))()}var F;function I(){return(I=t((()=>{F=(function(){var e=[{kind:`Literal`,name:`limit`,value:100}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n={alias:null,args:null,kind:`ScalarField`,name:`totalCount`,storageKey:null},r={alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},i={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},a=[i,t];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIProjectTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ProjectPage`,kind:`LinkedField`,name:`adminProjects`,plural:!1,selections:[{alias:null,args:null,concreteType:`Project`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{args:null,kind:`FragmentSpread`,name:`BAIProjectTableFragment`}],storageKey:null},n],storageKey:`adminProjects(limit:100)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIProjectTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ProjectPage`,kind:`LinkedField`,name:`adminProjects`,plural:!1,selections:[{alias:null,args:null,concreteType:`Project`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,r,i,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`integrationName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`createdAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{alias:null,args:null,concreteType:`Domain`,kind:`LinkedField`,name:`domain`,plural:!1,selections:a,storageKey:null},{alias:null,args:null,concreteType:`ResourcePolicy`,kind:`LinkedField`,name:`resourcePolicy`,plural:!1,selections:[i,{alias:null,args:null,concreteType:`ResourceLimit`,kind:`LinkedField`,name:`totalResourceSlots`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`slotName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`quantity`,storageKey:null}],storageKey:null},t],storageKey:null},{alias:null,args:null,concreteType:`StoragePolicy`,kind:`LinkedField`,name:`storagePolicy`,plural:!1,selections:a,storageKey:null},{alias:null,args:e,concreteType:`ResourceGroupPage`,kind:`LinkedField`,name:`resourceGroups`,plural:!1,selections:[{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`items`,plural:!0,selections:[r,i,t],storageKey:null}],storageKey:`resourceGroups(limit:100)`},{alias:null,args:e,concreteType:`ProjectContainerRegistryPage`,kind:`LinkedField`,name:`containerRegistries`,plural:!1,selections:[{alias:null,args:null,concreteType:`ProjectContainerRegistry`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`isDefault`,storageKey:null},{alias:null,args:null,concreteType:`ContainerRegistryNamespace`,kind:`LinkedField`,name:`namespace`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`namespace`,storageKey:null},{alias:null,args:null,concreteType:`ContainerRegistry`,kind:`LinkedField`,name:`registry`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`registryName`,storageKey:null},t],storageKey:null},t],storageKey:null}],storageKey:null}],storageKey:`containerRegistries(limit:100)`}],storageKey:null},n],storageKey:`adminProjects(limit:100)`}]},params:{cacheID:`d14ce83ecfa08e0b95b1cc2e33358a0d`,id:null,metadata:{},name:`BAIProjectTableStoriesQuery`,operationKind:`query`,text:`query BAIProjectTableStoriesQuery {
  adminProjects(limit: 100) {
    items {
      id
      ...BAIProjectTableFragment
    }
    totalCount
  }
}

fragment BAIProjectTableFragment on Project {
  id
  entityId
  name
  description
  integrationName
  type
  state
  desiredState
  createdAt
  updatedAt
  domain {
    name
    id
  }
  resourcePolicy {
    name
    totalResourceSlots {
      slotName
      quantity
    }
    id
  }
  storagePolicy {
    name
    id
  }
  resourceGroups(limit: 100) {
    items {
      entityId
      name
      id
    }
  }
  containerRegistries(limit: 100) {
    items {
      id
      isDefault
      namespace {
        namespace
        registry {
          registryName
          id
        }
        id
      }
    }
  }
}
`}}})(),F.hash=`f8cfdfb5d17f59c350448e4ecb629583`})))()}var L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=t((()=>{I(),ke(),De(),he(),oe(),P(),L=n(),R=v(),z=h(),B={title:`Fragments/BAIProjectTable`,component:N,tags:[`autodocs`],parameters:{layout:`fullscreen`,docs:{description:{component:`
**BAIProjectTable** is a specialized table component for displaying Backend.AI project information with Relay GraphQL integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`projectFragment\` | \`BAIProjectTableFragment$key\` | - | GraphQL fragment reference (required) |
| \`onChangeOrder\` | \`(order: ProjectSorterValue \\| null) => void\` | - | Callback when sort order changes |
| \`customizeColumns\` | \`(columns) => columns\` | - | Customize base columns (insert, filter, reorder, or override a column's \`render\`). The page composes the per-row action list (edit / deactivate / activate / purge) by overriding the \`name\` column here so action logic stays in the app layer |

## Pre-configured Columns
- **Name**: Project name (sortable) — override via \`customizeColumns\` to compose row actions
- **Domain**: Domain name
- **Description**: Project description
- **Created At**: Creation timestamp (sortable)
- **Status**: Project state (ready, deleted or purging)
- **Type**: Project type (GENERAL, MODEL_STORE)
- **Total Resource Slots**: Limits of the resource policy, read-only
- **Resource Policy**: Associated resource policy name
- **Storage Policy**: Storage policy name
- **Resource Groups**: Associated resource groups
- **Container Registry**: Registry and project details
- **Project ID**: Project UUID (copyable)
- **Integration Name**: External group name

For other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).
        `}}},argTypes:{projectFragment:{control:!1,description:`GraphQL fragment reference for project data`,table:{type:{summary:`BAIProjectTableFragment$key`}}},onChangeOrder:{action:`order-changed`,description:`Callback when sort order changes`,table:{type:{summary:`(order: ProjectSorterValue | null) => void`}}},customizeColumns:{control:!1,description:`Function to customize columns (insert, filter, reorder, or override a column render). Receives base columns array and returns modified array. The page composes the per-row action list (edit / deactivate / activate / purge) by overriding the name column here.`,table:{type:{summary:`(columns) => columns`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=y[n]||y.en;return(0,z.jsx)(me,{locale:r,clientPromise:Te,anonymousClientFactory:Ee,children:(0,z.jsx)(ie,{deviceMetaData:Oe,children:(0,z.jsx)(e,{})})})}]},V=({customizeColumns:e,onChangeOrder:t,loading:n,order:r})=>{let{adminProjects:i}=(0,R.useLazyLoadQuery)(F,{});return(0,z.jsx)(N,{projectFragment:i?.items??[],customizeColumns:e,onChangeOrder:t,loading:n,order:r,pagination:{total:i?.totalCount??0,pageSize:10}})},H=e=>({name:`default-policy`,totalResourceSlots:Object.entries(e).map(([e,t])=>({slotName:e,quantity:t}))}),U=(e,t={})=>({id:btoa(`Project:project-${e}`),entityId:`00000000-0000-4000-8000-${String(e).padStart(12,`0`)}`,name:`project-${e}`,description:`Description for project ${e}`,state:e%3==0?`DELETED`:`READY`,desiredState:null,createdAt:new Date(Date.now()-e*7*24*60*60*1e3).toISOString(),updatedAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),integrationName:e%2==0?`integration-${e}`:null,type:e%5==0?`MODEL_STORE`:`GENERAL`,domain:{name:e%2==0?`domain-a`:`domain-b`},resourcePolicy:H({cpu:`${(e+1)*4}`,mem:`${(e+1)*8}g`,"cuda.device":`${e%3}`}),storagePolicy:{name:`storage-policy-${e}`},resourceGroups:{items:e%2==0?[{entityId:`rg-1`,name:`default`},{entityId:`rg-${e}`,name:`sg-${e}`}]:[{entityId:`rg-1`,name:`default`}]},containerRegistries:{items:[{id:btoa(`ProjectContainerRegistry:${e}`),isDefault:!0,namespace:{namespace:`project-${e}`,registry:{registryName:e%2==0?`cr.backend.ai`:`docker.io`}}}]},...t}),W={name:`Basic`,parameters:{docs:{description:{story:"Default project table view as seen on the ProjectPage `Active` tab. All projects are active; the final MODEL_STORE row demonstrates the disabled action state."}}},render:e=>(0,z.jsx)(b,{mockResolvers:{Query:()=>({adminProjects:{items:[U(1,{type:`GENERAL`,state:`READY`}),U(2,{type:`GENERAL`,state:`READY`}),U(3,{type:`GENERAL`,state:`READY`}),U(4,{type:`GENERAL`,state:`READY`}),U(5,{type:`MODEL_STORE`,state:`READY`})],totalCount:5}})},children:(0,z.jsx)(V,{...e})})},G={name:`DifferentTypes`,parameters:{docs:{description:{story:`Displays projects with different types (GENERAL, MODEL_STORE). MODEL_STORE projects have restricted controls.`}}},render:()=>(0,z.jsx)(b,{mockResolvers:{Query:()=>({adminProjects:{items:[U(1,{name:`general-project-1`,type:`GENERAL`,state:`READY`}),U(2,{name:`general-project-2`,type:`GENERAL`,state:`READY`}),U(3,{name:`model-store-project`,type:`MODEL_STORE`,state:`READY`})],totalCount:3}})},children:(0,z.jsx)(V,{})})},K={name:`ActiveInactiveStates`,parameters:{docs:{description:{story:`Displays projects with different active states. Inactive projects have disabled deactivate buttons.`}}},render:()=>(0,z.jsx)(b,{mockResolvers:{Query:()=>({adminProjects:{items:[U(1,{name:`active-project-1`,state:`READY`}),U(2,{name:`active-project-2`,state:`READY`}),U(3,{name:`inactive-project-1`,state:`DELETED`}),U(4,{name:`inactive-project-2`,state:`DELETED`})],totalCount:4}})},children:(0,z.jsx)(V,{})})},q={name:`WithSorting`,parameters:{docs:{description:{story:`Demonstrates sorting functionality. Click column headers to sort by name, domain, created date, etc.`}}},render:()=>{let[e,t]=(0,L.useState)(null);return(0,z.jsxs)(`div`,{children:[(0,z.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`},children:[(0,z.jsx)(`strong`,{children:`Current Order:`}),` `,e||`None`]}),(0,z.jsx)(b,{mockResolvers:{Query:()=>({adminProjects:{items:[U(1,{name:`alpha-project`,createdAt:new Date(`2024-01-15`).toISOString()}),U(2,{name:`beta-project`,createdAt:new Date(`2024-02-20`).toISOString()}),U(3,{name:`gamma-project`,createdAt:new Date(`2024-03-10`).toISOString()})],totalCount:3}})},children:(0,z.jsx)(V,{order:e,onChangeOrder:e=>t(e)})})]})}},J={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the project table in a loading state with reduced opacity.`}}},render:()=>(0,z.jsx)(b,{mockResolvers:{Query:()=>({adminProjects:{items:[U(1),U(2)],totalCount:2}})},children:(0,z.jsx)(V,{loading:!0})})},Y={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the project table when no projects are available.`}}},render:()=>(0,z.jsx)(b,{mockResolvers:{Query:()=>({adminProjects:{items:[],totalCount:0}})},children:(0,z.jsx)(V,{})})},X={name:`VariousResourceAllocations`,parameters:{docs:{description:{story:`Displays projects with different resource slot allocations (CPU, memory, GPU).`}}},render:()=>(0,z.jsx)(b,{mockResolvers:{Query:()=>({adminProjects:{items:[U(1,{name:`high-resource-project`,resourcePolicy:H({cpu:`64`,mem:`256g`,"cuda.device":`8`})}),U(2,{name:`medium-resource-project`,resourcePolicy:H({cpu:`16`,mem:`64g`,"cuda.device":`2`})}),U(3,{name:`low-resource-project`,resourcePolicy:H({cpu:`4`,mem:`16g`})}),U(4,{name:`no-resource-project`,resourcePolicy:H({})})],totalCount:4}})},children:(0,z.jsx)(V,{})})},Z={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case combining mixed project types and sort interaction.`}}},render:()=>{let[e,t]=(0,L.useState)(null);return(0,z.jsxs)(`div`,{children:[(0,z.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,z.jsx)(`strong`,{children:`Current Order:`}),` `,e||`None`]}),(0,z.jsx)(b,{mockResolvers:{Query:()=>({adminProjects:{items:[U(1,{name:`ml-research-team`,type:`GENERAL`,state:`READY`,resourcePolicy:H({cpu:`32`,mem:`128g`,"cuda.device":`4`})}),U(2,{name:`data-analysis-team`,type:`GENERAL`,state:`READY`,resourcePolicy:H({cpu:`16`,mem:`64g`,"cuda.device":`2`})}),U(3,{name:`legacy-project`,type:`GENERAL`,state:`DELETED`,resourcePolicy:H({cpu:`8`,mem:`32g`})}),U(4,{name:`model-repository`,type:`MODEL_STORE`,state:`READY`,resourcePolicy:H({})})],totalCount:4}})},children:(0,z.jsx)(V,{order:e,onChangeOrder:e=>t(e)})})]})}},Q=[`Default`,`DifferentTypes`,`ActiveInactiveStates`,`WithSorting`,`Loading`,`Empty`,`VariousResourceAllocations`,`RealWorldExample`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Default project table view as seen on the ProjectPage \`Active\` tab. All projects are active; the final MODEL_STORE row demonstrates the disabled action state.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminProjects: {
        items: [generateMockProject(1, {
          type: 'GENERAL',
          state: 'READY'
        }), generateMockProject(2, {
          type: 'GENERAL',
          state: 'READY'
        }), generateMockProject(3, {
          type: 'GENERAL',
          state: 'READY'
        }), generateMockProject(4, {
          type: 'GENERAL',
          state: 'READY'
        }), generateMockProject(5, {
          type: 'MODEL_STORE',
          state: 'READY'
        })],
        totalCount: 5
      }
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...W.parameters?.docs?.source},description:{story:`Basic project table showing the default \`active\` view used in ProjectPage —
all rows share the same Edit + Deactivate action set. The last row is a
MODEL_STORE project, which keeps its buttons visible but disabled.`,...W.parameters?.docs?.description}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  name: 'DifferentTypes',
  parameters: {
    docs: {
      description: {
        story: 'Displays projects with different types (GENERAL, MODEL_STORE). MODEL_STORE projects have restricted controls.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminProjects: {
        items: [generateMockProject(1, {
          name: 'general-project-1',
          type: 'GENERAL',
          state: 'READY'
        }), generateMockProject(2, {
          name: 'general-project-2',
          type: 'GENERAL',
          state: 'READY'
        }), generateMockProject(3, {
          name: 'model-store-project',
          type: 'MODEL_STORE',
          state: 'READY'
        })],
        totalCount: 3
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...G.parameters?.docs?.source},description:{story:`Project table showing different project types.`,...G.parameters?.docs?.description}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  name: 'ActiveInactiveStates',
  parameters: {
    docs: {
      description: {
        story: 'Displays projects with different active states. Inactive projects have disabled deactivate buttons.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminProjects: {
        items: [generateMockProject(1, {
          name: 'active-project-1',
          state: 'READY'
        }), generateMockProject(2, {
          name: 'active-project-2',
          state: 'READY'
        }), generateMockProject(3, {
          name: 'inactive-project-1',
          state: 'DELETED'
        }), generateMockProject(4, {
          name: 'inactive-project-2',
          state: 'DELETED'
        })],
        totalCount: 4
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...K.parameters?.docs?.source},description:{story:`Project table showing active and inactive projects.`,...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: 'WithSorting',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates sorting functionality. Click column headers to sort by name, domain, created date, etc.'
      }
    }
  },
  render: () => {
    const [order, setOrder] = useState<(typeof availableProjectSorterValues)[number] | null>(null);
    return <div>
        <div style={{
        marginBottom: 16,
        padding: 12,
        background: '#f5f5f5'
      }}>
          <strong>Current Order:</strong> {order || 'None'}
        </div>
        <RelayResolver mockResolvers={{
        Query: () => ({
          adminProjects: {
            items: [generateMockProject(1, {
              name: 'alpha-project',
              createdAt: new Date('2024-01-15').toISOString()
            }), generateMockProject(2, {
              name: 'beta-project',
              createdAt: new Date('2024-02-20').toISOString()
            }), generateMockProject(3, {
              name: 'gamma-project',
              createdAt: new Date('2024-03-10').toISOString()
            })],
            totalCount: 3
          }
        })
      }}>
          <QueryResolver order={order} onChangeOrder={newOrder => setOrder(newOrder)} />
        </RelayResolver>
      </div>;
  }
}`,...q.parameters?.docs?.source},description:{story:`Project table with sorting functionality demonstration.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: 'LoadingState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the project table in a loading state with reduced opacity.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminProjects: {
        items: [generateMockProject(1), generateMockProject(2)],
        totalCount: 2
      }
    })
  }}>
      <QueryResolver loading={true} />
    </RelayResolver>
}`,...J.parameters?.docs?.source},description:{story:`Project table in loading state.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the project table when no projects are available.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminProjects: {
        items: [],
        totalCount: 0
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`Project table with no projects (empty state).`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: 'VariousResourceAllocations',
  parameters: {
    docs: {
      description: {
        story: 'Displays projects with different resource slot allocations (CPU, memory, GPU).'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminProjects: {
        items: [generateMockProject(1, {
          name: 'high-resource-project',
          resourcePolicy: policyWithSlots({
            cpu: '64',
            mem: '256g',
            'cuda.device': '8'
          })
        }), generateMockProject(2, {
          name: 'medium-resource-project',
          resourcePolicy: policyWithSlots({
            cpu: '16',
            mem: '64g',
            'cuda.device': '2'
          })
        }), generateMockProject(3, {
          name: 'low-resource-project',
          resourcePolicy: policyWithSlots({
            cpu: '4',
            mem: '16g'
          })
        }), generateMockProject(4, {
          name: 'no-resource-project',
          resourcePolicy: policyWithSlots({})
        })],
        totalCount: 4
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Project table showing various resource allocations.`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'RealWorldUsage',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates a realistic use case combining mixed project types and sort interaction.'
      }
    }
  },
  render: () => {
    const [order, setOrder] = useState<(typeof availableProjectSorterValues)[number] | null>(null);
    return <div>
        <div style={{
        marginBottom: 16,
        padding: 12,
        background: '#f5f5f5',
        borderRadius: 4
      }}>
          <strong>Current Order:</strong> {order || 'None'}
        </div>
        <RelayResolver mockResolvers={{
        Query: () => ({
          adminProjects: {
            items: [generateMockProject(1, {
              name: 'ml-research-team',
              type: 'GENERAL',
              state: 'READY',
              resourcePolicy: policyWithSlots({
                cpu: '32',
                mem: '128g',
                'cuda.device': '4'
              })
            }), generateMockProject(2, {
              name: 'data-analysis-team',
              type: 'GENERAL',
              state: 'READY',
              resourcePolicy: policyWithSlots({
                cpu: '16',
                mem: '64g',
                'cuda.device': '2'
              })
            }), generateMockProject(3, {
              name: 'legacy-project',
              type: 'GENERAL',
              state: 'DELETED',
              resourcePolicy: policyWithSlots({
                cpu: '8',
                mem: '32g'
              })
            }), generateMockProject(4, {
              name: 'model-repository',
              type: 'MODEL_STORE',
              state: 'READY',
              resourcePolicy: policyWithSlots({})
            })],
            totalCount: 4
          }
        })
      }}>
          <QueryResolver order={order} onChangeOrder={newOrder => setOrder(newOrder)} />
        </RelayResolver>
      </div>;
  }
}`,...Z.parameters?.docs?.source},description:{story:`Real-world example with realistic project names, mixed types, and sort
tracking.`,...Z.parameters?.docs?.description}}}})))()}$();export{K as ActiveInactiveStates,W as Default,G as DifferentTypes,Y as Empty,J as Loading,Z as RealWorldExample,X as VariousResourceAllocations,q as WithSorting,Q as __namedExportsOrder,B as default};