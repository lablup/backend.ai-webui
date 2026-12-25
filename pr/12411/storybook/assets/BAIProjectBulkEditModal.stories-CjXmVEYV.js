import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{i as n,t as r,y as i}from"./hooks-BvNE2bSd.js";import{n as a,t as o}from"./map-CLZMgxwS.js";import{n as s,t as c}from"./isEmpty-SRC6Jtfi.js";import{n as l,t as u}from"./uniq-CcbmtdgB.js";import{t as d}from"./jsx-runtime-MKhVqBIO.js";import{n as f,t as p}from"./useBAIi18n-CR2mSYWP.js";import{n as m,t as h}from"./BAIModal-DEAIM4pO.js";import{n as g,t as _}from"./Form-Dq5qRPuM.js";import{C as v,S as y}from"./iframe-DwGcfVmE.js";import{n as b,t as x}from"./BAIFlex-DnaoYTJ1.js";import{t as S}from"./react-relay-CDKBZFrB.js";import{n as C,t as w}from"./BAISelect-RU_0splV.js";import{n as T,t as E}from"./BAIButton-rosPxg1S.js";import{n as D,t as O}from"./BAIListAlert-DPLwXtF0.js";import{n as k,t as A}from"./BAIProjectResourcePolicySelect-DDUtjOGk.js";import{n as j,t as M}from"./RelayResolver-BK8h-MjU.js";var N;function P(){return(P=e((()=>{N=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`PartialBulkProjectPayload`,kind:`LinkedField`,name:`partialBulkUpdateProject`,plural:!1,selections:[{alias:null,args:null,concreteType:`Project`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`resourcePolicyId`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalProjectMutation`,selections:n,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIProjectBulkEditModalProjectMutation`,selections:n},params:{cacheID:`dbb25e6519bb11ee5aef2e869affdfc1`,id:null,metadata:{},name:`BAIProjectBulkEditModalProjectMutation`,operationKind:`mutation`,text:`mutation BAIProjectBulkEditModalProjectMutation(
  $input: PartialBulkUpdateProjectInput!
) {
  partialBulkUpdateProject(input: $input) {
    successes {
      id
      resourcePolicyId
    }
    failed {
      id
      message
    }
  }
}
`}}})(),N.hash=`a2ad33d046096b4e0922349f4102c676`})))()}var F;function I(){return(I=e((()=>{F={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIProjectBulkEditModalFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],type:`Project`,abstractKey:null},F.hash=`fb19e3e9582bbaa622eb9be69968fecf`})))()}var L,R,z,B;function V(){return(V=e((()=>{P(),I(),v(),_(),r(),p(),b(),D(),m(),C(),k(),o(),c(),u(),L=t(),R=S(),z=d(),B=({selectedProjectFragments:e,...t})=>{let{t:r}=f(),{message:o}=y.useApp(),{getErrorMessage:c}=i(),[u]=g.useForm(),[d,p]=(0,L.useState)(!1),m=n(N),_=(0,R.useFragment)(F,e);return(0,z.jsx)(h,{...t,confirmLoading:d,title:r(`comp:BAIProjectBulkEditModal.UpdateMultipleProjects`),okText:r(`general.button.Save`),onOk:e=>{p(!0),u.validateFields().then(e=>m({input:{items:a(_,t=>({id:t.entityId,input:{resourcePolicyId:e.resourcePolicyId}}))}})).then(n=>{let{failed:r}=n.partialBulkUpdateProject;if(!s(r))o.error(l(a(r,`message`)).join(`
`));else return t.onOk?.(e)}).catch(e=>{e?.errorFields||o.error(c(e))}).finally(()=>p(!1))},children:(0,z.jsxs)(x,{direction:`column`,align:`stretch`,gap:`md`,children:[(0,z.jsx)(O,{type:`info`,showIcon:!0,ghostInfoBg:!1,title:r(`comp:BAIProjectBulkEditModal.FollowingProjectsWillBeUpdated`),items:a(_,e=>({key:e.entityId,content:e.name}))}),(0,z.jsx)(g,{form:u,children:(0,z.jsx)(L.Suspense,{fallback:(0,z.jsx)(g.Item,{label:r(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),children:(0,z.jsx)(w,{loading:!0,disabled:!0})}),children:(0,z.jsx)(g.Item,{label:r(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),name:`resourcePolicyId`,rules:[{required:!0}],children:(0,z.jsx)(A,{})})})})]})})}})))()}var H;function U(){return(U=e((()=>{H=(function(){var e=[{kind:`Literal`,name:`limit`,value:3}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ProjectPage`,kind:`LinkedField`,name:`adminProjects`,plural:!1,selections:[{alias:null,args:null,concreteType:`Project`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{args:null,kind:`FragmentSpread`,name:`BAIProjectBulkEditModalFragment`}],storageKey:null}],storageKey:`adminProjects(limit:3)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ProjectPage`,kind:`LinkedField`,name:`adminProjects`,plural:!1,selections:[{alias:null,args:null,concreteType:`Project`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:`adminProjects(limit:3)`}]},params:{cacheID:`fab57dea77842bdeb4b990950107d2c1`,id:null,metadata:{},name:`BAIProjectBulkEditModalStoriesQuery`,operationKind:`query`,text:`query BAIProjectBulkEditModalStoriesQuery {
  adminProjects(limit: 3) {
    items {
      id
      ...BAIProjectBulkEditModalFragment
    }
  }
}

fragment BAIProjectBulkEditModalFragment on Project {
  entityId
  name
}
`}}})(),H.hash=`fd45ef45e56009b1d529a6dd2b8d7e4b`})))()}var W,G,K,q,J,Y,X;function Z(){return(Z=e((()=>{U(),j(),T(),b(),V(),W=t(),G=S(),K=d(),q={title:`Fragments/BAIProjectBulkEditModal`,component:B,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIProjectBulkEditModal** is a modal for bulk editing multiple project settings with GraphQL mutation integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedProjectFragments\` | \`BAIProjectBulkEditModalFragment$key\` | - | GraphQL fragment reference for selected projects (required) |
| \`onOk\` | \`(e: React.MouseEvent) => void\` | - | Called after all mutations complete successfully |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Project List**: Shows all selected projects in an info alert
- **Resource Policy Selection**: Form field for changing project resource policy
- **Parallel Mutations**: Updates all selected projects with one \`partialBulkUpdateProject\` call
- **Loading State**: Shows loading spinner in select field while data loads (Suspense)
- **Confirm Loading**: Save button shows loading state during mutation execution
- **Auto Cleanup**: Wrap in \`BAIUnmountAfterClose\` to unmount the component when closed

For other props, refer to [BAIModal](/?path=/docs/modal-baimodal--docs).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedProjectFragments:{control:!1,description:`GraphQL fragment reference for selected projects`,table:{type:{summary:`BAIProjectBulkEditModalFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after all mutations complete successfully`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,K.jsx)(e,{})]},J=()=>{let[e,t]=(0,W.useState)(!1),{adminProjects:n}=(0,G.useLazyLoadQuery)(H,{}),r=n?.items;return r&&r.length>0&&(0,K.jsxs)(x,{direction:`column`,gap:`md`,children:[(0,K.jsx)(E,{onClick:()=>t(!0),children:`Open Modal`}),(0,K.jsx)(B,{selectedProjectFragments:r,open:e,onOk:()=>t(!1),onCancel:()=>t(!1)})]})},Y={name:`Basic`,parameters:{docs:{description:{story:`Edit multiple projects at once.`}}},render:()=>(0,K.jsx)(M,{mockResolvers:{Query:()=>({adminProjects:{items:[1,2,3].map(e=>({id:btoa(`Project:project-${e}`),entityId:`00000000-0000-4000-8000-00000000000${e}`,name:`project-${e}`}))},adminResourcePolicies:{items:[{id:`policy-1`,entityId:`policy-uuid-1`,name:`default`},{id:`policy-2`,entityId:`policy-uuid-2`,name:`premium`},{id:`policy-3`,entityId:`policy-uuid-3`,name:`unlimited`}]}}),PartialBulkProjectPayload:()=>({successes:[],failed:[]})},children:(0,K.jsx)(J,{})})},X=[`Default`],Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Edit multiple projects at once.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminProjects: {
        items: [1, 2, 3].map(index => ({
          id: btoa(\`Project:project-\${index}\`),
          entityId: \`00000000-0000-4000-8000-00000000000\${index}\`,
          name: \`project-\${index}\`
        }))
      },
      adminResourcePolicies: {
        items: [{
          id: 'policy-1',
          entityId: 'policy-uuid-1',
          name: 'default'
        }, {
          id: 'policy-2',
          entityId: 'policy-uuid-2',
          name: 'premium'
        }, {
          id: 'policy-3',
          entityId: 'policy-uuid-3',
          name: 'unlimited'
        }]
      }
    }),
    PartialBulkProjectPayload: () => ({
      successes: [],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`Bulk edit multiple projects`,...Y.parameters?.docs?.description}}}})))()}Z();export{Y as Default,X as __namedExportsOrder,q as default};