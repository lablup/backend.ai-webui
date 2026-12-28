import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n,y as r}from"./hooks-DP7OJOHV.js";import{t as i}from"./compiler-runtime-DU4U6aph.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./useBAIi18n-BCcJ8aG2.js";import{n as c,t as l}from"./BAIModal-CtVQcLvT.js";import{n as u,t as d}from"./Text-BYGohqEv.js";import{C as f,S as p}from"./iframe-BxlrJ-1J.js";import{n as m,t as h}from"./BAIFlex-Bj0wA43N.js";import{t as g}from"./react-relay-BQkexfz5.js";import{n as _,t as v}from"./BAIButton-RSmyggY4.js";import{n as y,t as b}from"./BAIBulkErrorModal-_Hb5x4L1.js";import{n as x,t as S}from"./BAIUnmountAfterClose-8h0yfCxo.js";import{n as C,t as w}from"./RelayResolver-BB7zflQJ.js";var T;function E(){return(E=e((()=>{T={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIDeactivateArtifactsModalArtifactsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],type:`Artifact`,abstractKey:null},T.hash=`dc9ed8e2de13dae6ba39bd5450666daa`})))()}var D;function O(){return(O=e((()=>{D=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`PartialBulkArtifactsPayload`,kind:`LinkedField`,name:`partialBulkDeleteArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`availability`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,selections:n,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,selections:n},params:{cacheID:`6c07b526af3f353eaa93e3b6dfd88147`,id:null,metadata:{},name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIDeactivateArtifactsModalDeleteArtifactsMutation(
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
`}}})(),D.hash=`ce674ac703257f81a2cdc6cc92108cc6`})))()}function k(e){return e.key}function A(e){return e.entityId}var j,M,N,P,F;function I(){return(I=e((()=>{E(),O(),j=i(),f(),n(),s(),y(),c(),x(),u(),M=t(),N=g(),P=a(),F=e=>{let t=(0,j.c)(63),n,i,a,s;t[0]===e?(n=t[1],i=t[2],a=t[3],s=t[4]):({selectedArtifactsFragment:s,onOk:a,onCancel:i,...n}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=a,t[4]=s);let{t:c}=o(),{message:u}=p.useApp(),{getErrorMessage:f}=r(),m=(0,N.useFragment)(T,s),[h,g]=(0,N.useMutation)(D),_;t[5]===Symbol.for(`react.memo_cache_sentinel`)?(_=[],t[5]=_):_=t[5];let[v,y]=(0,M.useState)(_),x;t[6]!==u||t[7]!==a||t[8]!==c?(x=(e,t)=>{u.error(c(`comp:BAIDeactivateArtifactsModal.SomeArtifactsFailedToDeactivate`,{count:t.length})),y(t),a?.(e,t.map(k))},t[6]=u,t[7]=a,t[8]=c,t[9]=x):x=t[9];let C=x,w;t[10]===c?w=t[11]:(w=c(`comp:BAIDeactivateArtifactsModal.DeactivateArtifacts`),t[10]=c,t[11]=w);let E;t[12]===c?E=t[13]:(E=c(`comp:BAIDeactivateArtifactsModal.Deactivate`),t[12]=c,t[13]=E);let O;t[14]!==h||t[15]!==f||t[16]!==u||t[17]!==a||t[18]!==C||t[19]!==m||t[20]!==c?(O=e=>{h({variables:{input:{ids:m.map(A)}},onCompleted:(t,n)=>{if(n&&n.length>0){C(e,m.map(e=>({key:e.id,name:e.name,error:n[0]?.message??c(`comp:BAIDeactivateArtifactsModal.FailedToDeactivateArtifacts`)})));return}let{failed:r}=t.partialBulkDeleteArtifacts;r.length===0?(u.success(c(`comp:BAIDeactivateArtifactsModal.SuccessfullyDeactivated`)),a?.(e,[])):C(e,r.map(e=>{let t=m.find(t=>t.entityId===e.id);return{key:t?.id??e.id,name:t?.name??e.id,error:e.message}}))},onError:t=>{C(e,m.map(e=>({key:e.id,name:e.name,error:f(t,c(`comp:BAIDeactivateArtifactsModal.FailedToDeactivateArtifacts`))})))}})},t[14]=h,t[15]=f,t[16]=u,t[17]=a,t[18]=C,t[19]=m,t[20]=c,t[21]=O):O=t[21];let F;t[22]===i?F=t[23]:(F=e=>{i?.(e)},t[22]=i,t[23]=F);let I;t[24]===g?I=t[25]:(I={danger:!0,loading:g},t[24]=g,t[25]=I);let L;t[26]!==m[0]||t[27]!==m.length||t[28]!==c?(L=m.length===1?c(`comp:BAIDeactivateArtifactsModal.AreYouSureYouWantToDeactivateOne`,{name:m[0].name}):c(`comp:BAIDeactivateArtifactsModal.AreYouSureYouWantToDeactivateSome`,{count:m.length}),t[26]=m[0],t[27]=m.length,t[28]=c,t[29]=L):L=t[29];let R;t[30]===L?R=t[31]:(R=(0,P.jsx)(d,{children:L}),t[30]=L,t[31]=R);let z;t[32]!==n||t[33]!==w||t[34]!==E||t[35]!==O||t[36]!==F||t[37]!==I||t[38]!==R?(z=(0,P.jsx)(S,{children:(0,P.jsx)(l,{title:w,centered:!0,okText:E,onOk:O,onCancel:F,okButtonProps:I,...n,children:R})}),t[32]=n,t[33]=w,t[34]=E,t[35]=O,t[36]=F,t[37]=I,t[38]=R,t[39]=z):z=t[39];let B=v.length>0,V;t[40]!==v.length||t[41]!==c?(V=c(`comp:BAIDeactivateArtifactsModal.SomeArtifactsFailedToDeactivate`,{count:v.length}),t[40]=v.length,t[41]=c,t[42]=V):V=t[42];let H;t[43]===c?H=t[44]:(H=c(`comp:BAIDeactivateArtifactsModal.Name`),t[43]=c,t[44]=H);let U;t[45]===H?U=t[46]:(U={key:`name`,dataIndex:`name`,title:H},t[45]=H,t[46]=U);let W;t[47]===c?W=t[48]:(W=c(`comp:BAIDeactivateArtifactsModal.Error`),t[47]=c,t[48]=W);let G;t[49]===W?G=t[50]:(G={key:`error`,dataIndex:`error`,title:W},t[49]=W,t[50]=G);let K;t[51]!==U||t[52]!==G?(K=[U,G],t[51]=U,t[52]=G,t[53]=K):K=t[53];let q;t[54]===Symbol.for(`react.memo_cache_sentinel`)?(q=()=>y([]),t[54]=q):q=t[54];let J;t[55]!==v||t[56]!==B||t[57]!==V||t[58]!==K?(J=(0,P.jsx)(b,{open:B,title:V,columns:K,dataSource:v,onRequestClose:q}),t[55]=v,t[56]=B,t[57]=V,t[58]=K,t[59]=J):J=t[59];let Y;return t[60]!==z||t[61]!==J?(Y=(0,P.jsxs)(P.Fragment,{children:[z,J]}),t[60]=z,t[61]=J,t[62]=Y):Y=t[62],Y}})))()}var L;function R(){return(R=e((()=>{L=(function(){var e=[{kind:`Literal`,name:`first`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIDeactivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIDeactivateArtifactsModalArtifactsFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIDeactivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}]},params:{cacheID:`b8f5f0b37bbe1588144e5664d2b6128a`,id:null,metadata:{},name:`BAIDeactivateArtifactsModalStoriesQuery`,operationKind:`query`,text:`query BAIDeactivateArtifactsModalStoriesQuery {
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
`}}})(),L.hash=`62755d4a528917eb88590facd80b7764`})))()}function z(e){return e.node}var B,V,H,U,W,G,K,q;function J(){return(J=e((()=>{R(),B=i(),C(),_(),m(),I(),V=t(),H=g(),U=a(),W={title:`Fragments/BAIDeactivateArtifactsModal`,component:F,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{selectedArtifactsFragment:{control:!1,description:`GraphQL fragment reference for selected artifacts`,table:{type:{summary:`BAIDeactivateArtifactsModalArtifactsFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after successful mutation completion`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,U.jsx)(e,{})]},G=()=>{let e=(0,B.c)(6),[t,n]=(0,V.useState)(!1),r;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(r={},e[0]=r):r=e[0];let{artifacts:i}=(0,H.useLazyLoadQuery)(L,r),a;e[1]===i?.edges?a=e[2]:(a=i?.edges?.map(z),e[1]=i?.edges,e[2]=a);let o=a,s;return e[3]!==o||e[4]!==t?(s=o&&o.length>0&&(0,U.jsxs)(h,{direction:`column`,gap:`md`,children:[(0,U.jsx)(v,{onClick:()=>n(!0),children:`Open Modal`}),(0,U.jsx)(F,{selectedArtifactsFragment:o,open:t,onOk:()=>n(!1),onCancel:()=>n(!1)})]}),e[3]=o,e[4]=t,e[5]=s):s=e[5],s},K={name:`Basic`,parameters:{docs:{description:{story:`Deactivate a single artifact. The modal displays the artifact name in the confirmation message with a danger-styled button.`}}},render:()=>(0,U.jsx)(w,{mockResolvers:{ArtifactConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model-v1.0`}}]}),DeleteArtifactsPayload:()=>({artifacts:[{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,availability:`ARCHIVED`}]})},children:(0,U.jsx)(G,{})})},q=[`Default`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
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
}`,...K.parameters?.docs?.source},description:{story:`Single artifact deactivation`,...K.parameters?.docs?.description}}}})))()}J();export{K as Default,q as __namedExportsOrder,W as default};