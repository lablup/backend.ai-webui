import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n}from"./compiler-runtime-DU4U6aph.js";import{t as r}from"./jsx-runtime-MKhVqBIO.js";import{n as i,t as a}from"./useBAIi18n-C0CS344O.js";import{n as o,t as s}from"./BAIModal-D5UwOSqW.js";import{n as c,t as l}from"./Text-BYGohqEv.js";import{C as u,S as d}from"./iframe-IfS-0ZJ7.js";import{n as f,t as p}from"./BAIFlex-Bj0wA43N.js";import{t as m}from"./react-relay-BQkexfz5.js";import{n as h,t as g}from"./BAIButton-C6KYdrY8.js";import{n as _,t as v}from"./BAIBulkErrorModal-CPh4ZNC9.js";import{n as y,t as b}from"./BAIUnmountAfterClose-8h0yfCxo.js";import{n as x,t as S}from"./RelayResolver-BB7zflQJ.js";var C;function w(){return(w=e((()=>{C={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIDeactivateArtifactsModalArtifactsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],type:`Artifact`,abstractKey:null},C.hash=`dc9ed8e2de13dae6ba39bd5450666daa`})))()}var T;function E(){return(E=e((()=>{T=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`PartialBulkArtifactsPayload`,kind:`LinkedField`,name:`partialBulkDeleteArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`availability`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,selections:n,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,selections:n},params:{cacheID:`6c07b526af3f353eaa93e3b6dfd88147`,id:null,metadata:{},name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIDeactivateArtifactsModalDeleteArtifactsMutation(
  $input: PartialBulkDeleteArtifactsInput!
) {
  partialBulkDeleteArtifacts(input: $input) {
    successes {
      id
      availability
    }
    failed {
      id
      message
    }
  }
}
`}}})(),T.hash=`ce674ac703257f81a2cdc6cc92108cc6`})))()}function D(e){return e.key}function O(e){return e.entityId}var k,A,j,M,N;function P(){return(P=e((()=>{w(),E(),k=n(),u(),a(),_(),o(),y(),c(),A=t(),j=m(),M=r(),N=e=>{let t=(0,k.c)(62),n,r,a,o;t[0]===e?(n=t[1],r=t[2],a=t[3],o=t[4]):({selectedArtifactsFragment:o,onOk:a,onCancel:r,...n}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=a,t[4]=o);let{t:c}=i(),{message:u}=d.useApp(),f=(0,j.useFragment)(C,o),[p,m]=(0,j.useMutation)(T),h;t[5]===Symbol.for(`react.memo_cache_sentinel`)?(h=[],t[5]=h):h=t[5];let[g,_]=(0,A.useState)(h),y;t[6]!==u||t[7]!==a||t[8]!==c?(y=(e,t)=>{u.error(c(`comp:BAIDeactivateArtifactsModal.SomeArtifactsFailedToDeactivate`,{count:t.length})),_(t),a?.(e,t.map(D))},t[6]=u,t[7]=a,t[8]=c,t[9]=y):y=t[9];let x=y,S;t[10]===c?S=t[11]:(S=c(`comp:BAIDeactivateArtifactsModal.DeactivateArtifacts`),t[10]=c,t[11]=S);let w;t[12]===c?w=t[13]:(w=c(`comp:BAIDeactivateArtifactsModal.Deactivate`),t[12]=c,t[13]=w);let E;t[14]!==p||t[15]!==u||t[16]!==a||t[17]!==x||t[18]!==f||t[19]!==c?(E=e=>{p({variables:{input:{ids:f.map(O)}},onCompleted:(t,n)=>{if(n&&n.length>0){x(e,f.map(e=>({key:e.id,name:e.name,error:n[0]?.message??c(`comp:BAIDeactivateArtifactsModal.FailedToDeactivateArtifacts`)})));return}let{failed:r}=t.partialBulkDeleteArtifacts;r.length===0?(u.success(c(`comp:BAIDeactivateArtifactsModal.SuccessfullyDeactivated`)),a?.(e,[])):x(e,r.map(e=>{let t=f.find(t=>t.entityId===e.id);return{key:t?.id??e.id,name:t?.name??e.id,error:e.message}}))},onError:t=>{x(e,f.map(e=>({key:e.id,name:e.name,error:t.message??c(`comp:BAIDeactivateArtifactsModal.FailedToDeactivateArtifacts`)})))}})},t[14]=p,t[15]=u,t[16]=a,t[17]=x,t[18]=f,t[19]=c,t[20]=E):E=t[20];let N;t[21]===r?N=t[22]:(N=e=>{r?.(e)},t[21]=r,t[22]=N);let P;t[23]===m?P=t[24]:(P={danger:!0,loading:m},t[23]=m,t[24]=P);let F;t[25]!==f[0]||t[26]!==f.length||t[27]!==c?(F=f.length===1?c(`comp:BAIDeactivateArtifactsModal.AreYouSureYouWantToDeactivateOne`,{name:f[0].name}):c(`comp:BAIDeactivateArtifactsModal.AreYouSureYouWantToDeactivateSome`,{count:f.length}),t[25]=f[0],t[26]=f.length,t[27]=c,t[28]=F):F=t[28];let I;t[29]===F?I=t[30]:(I=(0,M.jsx)(l,{children:F}),t[29]=F,t[30]=I);let L;t[31]!==n||t[32]!==S||t[33]!==w||t[34]!==E||t[35]!==N||t[36]!==P||t[37]!==I?(L=(0,M.jsx)(b,{children:(0,M.jsx)(s,{title:S,centered:!0,okText:w,onOk:E,onCancel:N,okButtonProps:P,...n,children:I})}),t[31]=n,t[32]=S,t[33]=w,t[34]=E,t[35]=N,t[36]=P,t[37]=I,t[38]=L):L=t[38];let R=g.length>0,z;t[39]!==g.length||t[40]!==c?(z=c(`comp:BAIDeactivateArtifactsModal.SomeArtifactsFailedToDeactivate`,{count:g.length}),t[39]=g.length,t[40]=c,t[41]=z):z=t[41];let B;t[42]===c?B=t[43]:(B=c(`comp:BAIDeactivateArtifactsModal.Name`),t[42]=c,t[43]=B);let V;t[44]===B?V=t[45]:(V={key:`name`,dataIndex:`name`,title:B},t[44]=B,t[45]=V);let H;t[46]===c?H=t[47]:(H=c(`comp:BAIDeactivateArtifactsModal.Error`),t[46]=c,t[47]=H);let U;t[48]===H?U=t[49]:(U={key:`error`,dataIndex:`error`,title:H},t[48]=H,t[49]=U);let W;t[50]!==V||t[51]!==U?(W=[V,U],t[50]=V,t[51]=U,t[52]=W):W=t[52];let G;t[53]===Symbol.for(`react.memo_cache_sentinel`)?(G=()=>_([]),t[53]=G):G=t[53];let K;t[54]!==g||t[55]!==R||t[56]!==z||t[57]!==W?(K=(0,M.jsx)(v,{open:R,title:z,columns:W,dataSource:g,onRequestClose:G}),t[54]=g,t[55]=R,t[56]=z,t[57]=W,t[58]=K):K=t[58];let q;return t[59]!==L||t[60]!==K?(q=(0,M.jsxs)(M.Fragment,{children:[L,K]}),t[59]=L,t[60]=K,t[61]=q):q=t[61],q}})))()}var F;function I(){return(I=e((()=>{F=(function(){var e=[{kind:`Literal`,name:`first`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIDeactivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIDeactivateArtifactsModalArtifactsFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIDeactivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}]},params:{cacheID:`b8f5f0b37bbe1588144e5664d2b6128a`,id:null,metadata:{},name:`BAIDeactivateArtifactsModalStoriesQuery`,operationKind:`query`,text:`query BAIDeactivateArtifactsModalStoriesQuery {
  artifacts(offset: 0, first: 10) {
    edges {
      node {
        ...BAIDeactivateArtifactsModalArtifactsFragment
        id
      }
    }
  }
}

fragment BAIDeactivateArtifactsModalArtifactsFragment on Artifact {
  id
  entityId
  name
}
`}}})(),F.hash=`62755d4a528917eb88590facd80b7764`})))()}function L(e){return e.node}var R,z,B,V,H,U,W,G;function K(){return(K=e((()=>{I(),R=n(),x(),h(),f(),P(),z=t(),B=m(),V=r(),H={title:`Fragments/BAIDeactivateArtifactsModal`,component:N,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIDeactivateArtifactsModal** is a confirmation modal for deactivating (deleting) artifacts with GraphQL mutation integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedArtifactsFragment\` | \`BAIDeactivateArtifactsModalArtifactsFragment$key\` | - | GraphQL fragment reference for selected artifacts (required) |
| \`onOk\` | \`(e: React.MouseEvent) => void\` | - | Called after successful mutation completion (not on button click) |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Confirmation Message**: Shows different messages for single artifact ("artifact name") vs multiple artifacts ("N artifacts")
- **Mutation Integration**: Uses \`deleteArtifacts\` mutation to deactivate selected artifacts
- **Success/Error Handling**: Displays success/error messages via Ant Design message component
- **Loading State**: OK button shows loading state during mutation execution
- **Danger Button**: OK button is styled as danger (red) to indicate destructive action

## Usage Pattern
The modal is typically used with a table selection:
1. User selects one or more artifacts
2. Clicks "Deactivate" button
3. Modal shows confirmation with artifact names/count
4. On OK, mutation executes and modal closes on success

For other props, refer to [Ant Design Modal](https://ant.design/components/modal).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedArtifactsFragment:{control:!1,description:`GraphQL fragment reference for selected artifacts`,table:{type:{summary:`BAIDeactivateArtifactsModalArtifactsFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after successful mutation completion`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,V.jsx)(e,{})]},U=()=>{let e=(0,R.c)(6),[t,n]=(0,z.useState)(!1),r;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(r={},e[0]=r):r=e[0];let{artifacts:i}=(0,B.useLazyLoadQuery)(F,r),a;e[1]===i?.edges?a=e[2]:(a=i?.edges?.map(L),e[1]=i?.edges,e[2]=a);let o=a,s;return e[3]!==o||e[4]!==t?(s=o&&o.length>0&&(0,V.jsxs)(p,{direction:`column`,gap:`md`,children:[(0,V.jsx)(g,{onClick:()=>n(!0),children:`Open Modal`}),(0,V.jsx)(N,{selectedArtifactsFragment:o,open:t,onOk:()=>n(!1),onCancel:()=>n(!1)})]}),e[3]=o,e[4]=t,e[5]=s):s=e[5],s},W={name:`Basic`,parameters:{docs:{description:{story:`Deactivate a single artifact. The modal displays the artifact name in the confirmation message with a danger-styled button.`}}},render:()=>(0,V.jsx)(S,{mockResolvers:{ArtifactConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model-v1.0`}}]}),DeleteArtifactsPayload:()=>({artifacts:[{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,availability:`ARCHIVED`}]})},children:(0,V.jsx)(U,{})})},G=[`Default`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Deactivate a single artifact. The modal displays the artifact name in the confirmation message with a danger-styled button.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    ArtifactConnection: () => ({
      edges: [{
        node: {
          id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
          name: 'my-model-v1.0'
        }
      }]
    }),
    DeleteArtifactsPayload: () => ({
      artifacts: [{
        id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
        availability: 'ARCHIVED'
      }]
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...W.parameters?.docs?.source},description:{story:`Single artifact deactivation`,...W.parameters?.docs?.description}}}})))()}K();export{W as Default,G as __namedExportsOrder,H as default};