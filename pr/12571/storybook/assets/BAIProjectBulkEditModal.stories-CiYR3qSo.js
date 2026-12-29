import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{i as n,t as r,y as i}from"./hooks-Dmag-Dfo.js";import{i as a,r as o}from"./isNumber-BYzZ7mW3.js";import{n as s,t as c}from"./map-BiKmjJiP.js";import{n as l,t as u}from"./uniq-CcbmtdgB.js";import{t as d}from"./compiler-runtime-DU4U6aph.js";import{t as f}from"./jsx-runtime-MKhVqBIO.js";import{n as p,t as m}from"./useBAIi18n-C6XfVDgp.js";import{n as h,t as ee}from"./BAIModal-BXg0gD3c.js";import{n as te}from"./useBAILogger-C9MQc0cV.js";import{n as g,t as _}from"./Form-BImCjnuX.js";import{C as v,S as y}from"./iframe-Bcdv-nub.js";import{n as b,t as x}from"./BAIFlex-Bj0wA43N.js";import{t as S}from"./react-relay-BQkexfz5.js";import{n as C,t as ne}from"./BAISelect-Bwp2P2xv.js";import{n as w,t as T}from"./BAIButton-1Z6GmO1x.js";import{n as E,t as D}from"./BAIListAlert-BWmevZpw.js";import{n as O,t as k}from"./BAIProjectResourcePolicySelect-DFEveSFk.js";import{n as A,t as j}from"./RelayResolver-BB7zflQJ.js";var M;function N(){return(N=e((()=>{M=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`gid`},{defaultValue:null,kind:`LocalArgument`,name:`props`}],t=[{alias:null,args:[{kind:`Variable`,name:`gid`,variableName:`gid`},{kind:`Variable`,name:`props`,variableName:`props`}],concreteType:`ModifyGroup`,kind:`LinkedField`,name:`modify_group`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`ok`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`msg`,storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalProjectMutation`,selections:t,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIProjectBulkEditModalProjectMutation`,selections:t},params:{cacheID:`52e2385b86c501323b5bb2350b786b46`,id:null,metadata:{},name:`BAIProjectBulkEditModalProjectMutation`,operationKind:`mutation`,text:`mutation BAIProjectBulkEditModalProjectMutation(
  $gid: UUID!
  $props: ModifyGroupInput!
) {
  modify_group(gid: $gid, props: $props) {
    ok
    msg
  }
}
`}}})(),M.hash=`7408f98e975a0d88a6bb46051467cfcf`})))()}var P;function F(){return(F=e((()=>{P={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIProjectBulkEditModalFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null}],type:`GroupNode`,abstractKey:null},P.hash=`10772c6331209f8670097b9a3249fbbd`})))()}function re(e){return!!e.row_id}function ie(e){return e.status===`rejected`}function ae(e){return{key:e.row_id,content:e.name}}var I,L,R,z,B;function V(){return(V=e((()=>{N(),F(),I=d(),v(),_(),r(),m(),b(),E(),h(),C(),O(),c(),a(),u(),L=t(),R=S(),z=f(),B=e=>{let t=(0,I.c)(53),r,a,c;t[0]===e?(r=t[1],a=t[2],c=t[3]):({selectedProjectsFrgmt:a,onCancelAfterPartialSave:r,...c}=e,t[0]=e,t[1]=r,t[2]=a,t[3]=c);let{t:u}=p(),{message:d}=y.useApp(),{logger:f}=te(),{getErrorMessage:m}=i(),[h]=g.useForm(),_;t[4]===Symbol.for(`react.memo_cache_sentinel`)?(_=new Set,t[4]=_):_=t[4];let v=(0,L.useRef)(_),b=n(M),S=(0,R.useFragment)(P,a),C;t[5]===u?C=t[6]:(C=u(`comp:BAIProjectBulkEditModal.UpdateMultipleProjects`),t[5]=u,t[6]=C);let w;t[7]===u?w=t[8]:(w=u(`general.button.Save`),t[7]=u,t[8]=w);let T;t[9]!==r||t[10]!==c?(T=e=>{let t=[...v.current];v.current.clear(),c.onCancel?.(e),t.length>0&&r?.(t)},t[9]=r,t[10]=c,t[11]=T):T=t[11];let E;t[12]!==h||t[13]!==m||t[14]!==f||t[15]!==d||t[16]!==b||t[17]!==S||t[18]!==c?(E=e=>h.validateFields().then(async t=>{let n=(await Promise.allSettled(s(o(S,re),async e=>{let{id:n,row_id:r}=e,{modify_group:i}=await b({gid:r??``,props:{resource_policy:t.resource_policy}});if(!i?.ok)throw Error(i?.msg??``);v.current.add(n)}))).filter(ie);n.length>0?l(n.map(e=>{let{reason:t}=e;return m(t)})).forEach(e=>d.error(e)):(v.current.clear(),c.onOk?.(e))}).catch(e=>{f.warn(`Bulk project update was not submitted`,e)}),t[12]=h,t[13]=m,t[14]=f,t[15]=d,t[16]=b,t[17]=S,t[18]=c,t[19]=E):E=t[19];let O;t[20]===u?O=t[21]:(O=u(`comp:BAIProjectBulkEditModal.FollowingProjectsWillBeUpdated`),t[20]=u,t[21]=O);let A;t[22]===S?A=t[23]:(A=s(S,ae),t[22]=S,t[23]=A);let j;t[24]!==O||t[25]!==A?(j=(0,z.jsx)(D,{type:`info`,showIcon:!0,ghostInfoBg:!1,title:O,items:A}),t[24]=O,t[25]=A,t[26]=j):j=t[26];let N;t[27]===u?N=t[28]:(N=u(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),t[27]=u,t[28]=N);let F;t[29]===Symbol.for(`react.memo_cache_sentinel`)?(F=(0,z.jsx)(ne,{loading:!0,disabled:!0}),t[29]=F):F=t[29];let B;t[30]===N?B=t[31]:(B=(0,z.jsx)(g.Item,{label:N,children:F}),t[30]=N,t[31]=B);let V;t[32]===u?V=t[33]:(V=u(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),t[32]=u,t[33]=V);let H;t[34]===Symbol.for(`react.memo_cache_sentinel`)?(H=(0,z.jsx)(k,{}),t[34]=H):H=t[34];let U;t[35]===V?U=t[36]:(U=(0,z.jsx)(g.Item,{label:V,name:`resource_policy`,children:H}),t[35]=V,t[36]=U);let W;t[37]!==B||t[38]!==U?(W=(0,z.jsx)(L.Suspense,{fallback:B,children:U}),t[37]=B,t[38]=U,t[39]=W):W=t[39];let G;t[40]!==h||t[41]!==W?(G=(0,z.jsx)(g,{form:h,children:W}),t[40]=h,t[41]=W,t[42]=G):G=t[42];let K;t[43]!==G||t[44]!==j?(K=(0,z.jsxs)(x,{direction:`column`,align:`stretch`,gap:`md`,children:[j,G]}),t[43]=G,t[44]=j,t[45]=K):K=t[45];let q;return t[46]!==K||t[47]!==C||t[48]!==w||t[49]!==T||t[50]!==E||t[51]!==c?(q=(0,z.jsx)(ee,{...c,title:C,okText:w,onCancel:T,onOk:E,children:K}),t[46]=K,t[47]=C,t[48]=w,t[49]=T,t[50]=E,t[51]=c,t[52]=q):q=t[52],q}})))()}var H;function U(){return(U=e((()=>{H=(function(){var e=[{kind:`Literal`,name:`first`,value:3},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`GroupConnection`,kind:`LinkedField`,name:`group_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`GroupEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`GroupNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIProjectBulkEditModalFragment`}],storageKey:null}],storageKey:null}],storageKey:`group_nodes(first:3,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`GroupConnection`,kind:`LinkedField`,name:`group_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`GroupEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`GroupNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`group_nodes(first:3,offset:0)`}]},params:{cacheID:`681bcc2fc043801367139278748459f5`,id:null,metadata:{},name:`BAIProjectBulkEditModalStoriesQuery`,operationKind:`query`,text:`query BAIProjectBulkEditModalStoriesQuery {
  group_nodes(offset: 0, first: 3) {
    edges {
      node {
        ...BAIProjectBulkEditModalFragment
        id
      }
    }
  }
}

fragment BAIProjectBulkEditModalFragment on GroupNode {
  id
  name
  row_id
}
`}}})(),H.hash=`99a682fa622f83ed529364e1a889fbda`})))()}function W(e){return e.node}var G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{U(),G=d(),A(),w(),b(),V(),K=t(),q=S(),J=f(),Y={title:`Fragments/BAIProjectBulkEditModal`,component:B,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIProjectBulkEditModal** is a modal for bulk editing multiple project settings with GraphQL mutation integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedProjectsFrgmt\` | \`BAIProjectBulkEditModalFragment$key\` | - | GraphQL fragment reference for selected projects (required) |
| \`onOk\` | \`(e: React.MouseEvent) => void\` | - | Called after all mutations complete successfully |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Project List**: Shows all selected projects in an info alert
- **Resource Policy Selection**: Form field for changing project resource policy
- **Parallel Mutations**: Executes mutations for all projects simultaneously using Promise.all
- **Loading State**: Shows loading spinner in select field while data loads (Suspense)
- **Confirm Loading**: Save button shows loading state during mutation execution
- **Auto Cleanup**: Wrap in \`BAIUnmountAfterClose\` to unmount the component when closed

For other props, refer to [BAIModal](/?path=/docs/modal-baimodal--docs).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedProjectsFrgmt:{control:!1,description:`GraphQL fragment reference for selected projects`,table:{type:{summary:`BAIProjectBulkEditModalFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after all mutations complete successfully`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,J.jsx)(e,{})]},X=()=>{let e=(0,G.c)(6),[t,n]=(0,K.useState)(!1),r;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(r={},e[0]=r):r=e[0];let{group_nodes:i}=(0,q.useLazyLoadQuery)(H,r),a;e[1]===i?.edges?a=e[2]:(a=i?.edges?.map(W),e[1]=i?.edges,e[2]=a);let o=a,s;return e[3]!==t||e[4]!==o?(s=o&&o.length>0&&(0,J.jsxs)(x,{direction:`column`,gap:`md`,children:[(0,J.jsx)(T,{onClick:()=>n(!0),children:`Open Modal`}),(0,J.jsx)(B,{selectedProjectsFrgmt:o,open:t,onOk:()=>n(!1),onCancel:()=>n(!1)})]}),e[3]=t,e[4]=o,e[5]=s):s=e[5],s},Z={name:`Basic`,parameters:{docs:{description:{story:`Edit multiple projects at once.`}}},render:()=>(0,J.jsx)(j,{mockResolvers:{Query:()=>({project_resource_policies:[{id:`policy-1`,name:`default`},{id:`policy-2`,name:`premium`},{id:`policy-3`,name:`unlimited`}]}),ModifyGroup:()=>({ok:!0})},children:(0,J.jsx)(X,{})})},Q=[`Default`],Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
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
      project_resource_policies: [{
        id: 'policy-1',
        name: 'default'
      }, {
        id: 'policy-2',
        name: 'premium'
      }, {
        id: 'policy-3',
        name: 'unlimited'
      }]
    }),
    ModifyGroup: () => ({
      ok: true
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Z.parameters?.docs?.source},description:{story:`Bulk edit multiple projects`,...Z.parameters?.docs?.description}}}})))()}$();export{Z as Default,Q as __namedExportsOrder,Y as default};