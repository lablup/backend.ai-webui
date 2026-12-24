import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n}from"./compiler-runtime-DU4U6aph.js";import{t as r}from"./jsx-runtime-MKhVqBIO.js";import{n as i,t as a}from"./useBAIi18n-C0CS344O.js";import{n as o,t as s}from"./BAIModal-CgJ8db_9.js";import{n as c,t as l}from"./Text-BYGohqEv.js";import{C as u,S as d}from"./iframe-BlrjXEAu.js";import{n as f,t as p}from"./BAIFlex-Bj0wA43N.js";import{t as m}from"./react-relay-BQkexfz5.js";import{n as h,t as g}from"./BAIButton-M91YU_yL.js";import{n as _,t as v}from"./BAIBulkErrorModal-JMNvf_Im.js";import{n as y,t as b}from"./BAIUnmountAfterClose-8h0yfCxo.js";import{n as x,t as S}from"./RelayResolver-BB7zflQJ.js";var C;function w(){return(w=e((()=>{C={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIActivateArtifactsModalArtifactsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],type:`Artifact`,abstractKey:null},C.hash=`bf32ede777b45c0c2511693a250a8853`})))()}var T;function E(){return(E=e((()=>{T=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`PartialBulkArtifactsPayload`,kind:`LinkedField`,name:`partialBulkRestoreArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`availability`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,selections:n,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,selections:n},params:{cacheID:`432d20cc8421a9533d0a1abdafb0584c`,id:null,metadata:{},name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation(
  $input: PartialBulkRestoreArtifactsInput!
) {
  partialBulkRestoreArtifacts(input: $input) {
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
`}}})(),T.hash=`fd1ec5137350e8e324994d4c7dfe351f`})))()}function D(e){return e.key}function O(e){return e.entityId}var k,A,j,M,N;function P(){return(P=e((()=>{w(),E(),k=n(),u(),a(),_(),o(),y(),c(),A=t(),j=m(),M=r(),N=e=>{let t=(0,k.c)(62),n,r,a,o;t[0]===e?(n=t[1],r=t[2],a=t[3],o=t[4]):({selectedArtifactsFragment:o,onOk:r,onCancel:n,...a}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=a,t[4]=o);let{t:c}=i(),{message:u}=d.useApp(),f;t[5]===Symbol.for(`react.memo_cache_sentinel`)?(f=[],t[5]=f):f=t[5];let[p,m]=(0,A.useState)(f),h=(0,j.useFragment)(C,o),[g,_]=(0,j.useMutation)(T),y;t[6]!==u||t[7]!==r||t[8]!==c?(y=(e,t)=>{u.error(c(`comp:BAIActivateArtifactsModal.SomeArtifactsFailedToActivate`,{count:t.length})),m(t),r?.(e,t.map(D))},t[6]=u,t[7]=r,t[8]=c,t[9]=y):y=t[9];let x=y,S;t[10]===c?S=t[11]:(S=c(`comp:BAIActivateArtifactsModal.ActivateArtifacts`),t[10]=c,t[11]=S);let w;t[12]!==u||t[13]!==r||t[14]!==x||t[15]!==g||t[16]!==h||t[17]!==c?(w=e=>{g({variables:{input:{ids:h.map(O)}},onCompleted:(t,n)=>{if(n&&n.length>0){x(e,h.map(e=>({key:e.id,name:e.name,error:n[0]?.message??c(`comp:BAIActivateArtifactsModal.FailedToActivateArtifacts`)})));return}let{failed:i}=t.partialBulkRestoreArtifacts;i.length===0?(u.success(c(`comp:BAIActivateArtifactsModal.SuccessfullyActivated`)),r?.(e,[])):x(e,i.map(e=>{let t=h.find(t=>t.entityId===e.id);return{key:t?.id??e.id,name:t?.name??e.id,error:e.message}}))},onError:t=>{x(e,h.map(e=>({key:e.id,name:e.name,error:t.message??c(`comp:BAIActivateArtifactsModal.FailedToActivateArtifacts`)})))}})},t[12]=u,t[13]=r,t[14]=x,t[15]=g,t[16]=h,t[17]=c,t[18]=w):w=t[18];let E;t[19]===n?E=t[20]:(E=e=>{n?.(e)},t[19]=n,t[20]=E);let N;t[21]===c?N=t[22]:(N=c(`comp:BAIActivateArtifactsModal.Activate`),t[21]=c,t[22]=N);let P;t[23]===_?P=t[24]:(P={loading:_},t[23]=_,t[24]=P);let F;t[25]!==h[0]||t[26]!==h.length||t[27]!==c?(F=h.length===1?c(`comp:BAIActivateArtifactsModal.AreYouSureYouWantToActivateOne`,{name:h[0].name}):c(`comp:BAIActivateArtifactsModal.AreYouSureYouWantToActivateSome`,{count:h.length}),t[25]=h[0],t[26]=h.length,t[27]=c,t[28]=F):F=t[28];let I;t[29]===F?I=t[30]:(I=(0,M.jsx)(l,{children:F}),t[29]=F,t[30]=I);let L;t[31]!==a||t[32]!==S||t[33]!==w||t[34]!==E||t[35]!==N||t[36]!==P||t[37]!==I?(L=(0,M.jsx)(b,{children:(0,M.jsx)(s,{title:S,centered:!0,...a,onOk:w,onCancel:E,okText:N,okButtonProps:P,children:I})}),t[31]=a,t[32]=S,t[33]=w,t[34]=E,t[35]=N,t[36]=P,t[37]=I,t[38]=L):L=t[38];let R=p.length>0,z;t[39]!==p.length||t[40]!==c?(z=c(`comp:BAIActivateArtifactsModal.SomeArtifactsFailedToActivate`,{count:p.length}),t[39]=p.length,t[40]=c,t[41]=z):z=t[41];let B;t[42]===c?B=t[43]:(B=c(`comp:BAIActivateArtifactsModal.Name`),t[42]=c,t[43]=B);let V;t[44]===B?V=t[45]:(V={key:`name`,dataIndex:`name`,title:B},t[44]=B,t[45]=V);let H;t[46]===c?H=t[47]:(H=c(`comp:BAIActivateArtifactsModal.Error`),t[46]=c,t[47]=H);let U;t[48]===H?U=t[49]:(U={key:`error`,dataIndex:`error`,title:H},t[48]=H,t[49]=U);let W;t[50]!==V||t[51]!==U?(W=[V,U],t[50]=V,t[51]=U,t[52]=W):W=t[52];let G;t[53]===Symbol.for(`react.memo_cache_sentinel`)?(G=()=>m([]),t[53]=G):G=t[53];let K;t[54]!==p||t[55]!==R||t[56]!==z||t[57]!==W?(K=(0,M.jsx)(v,{open:R,title:z,columns:W,dataSource:p,onRequestClose:G}),t[54]=p,t[55]=R,t[56]=z,t[57]=W,t[58]=K):K=t[58];let q;return t[59]!==L||t[60]!==K?(q=(0,M.jsxs)(M.Fragment,{children:[L,K]}),t[59]=L,t[60]=K,t[61]=q):q=t[61],q}})))()}var F;function I(){return(I=e((()=>{F=(function(){var e=[{kind:`Literal`,name:`first`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIActivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIActivateArtifactsModalArtifactsFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIActivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}]},params:{cacheID:`e6c74cb0fe8bbbd23f3866fdd1a37e12`,id:null,metadata:{},name:`BAIActivateArtifactsModalStoriesQuery`,operationKind:`query`,text:`query BAIActivateArtifactsModalStoriesQuery {
  artifacts(offset: 0, first: 10) {
    edges {
      node {
        ...BAIActivateArtifactsModalArtifactsFragment
        id
      }
    }
  }
}

fragment BAIActivateArtifactsModalArtifactsFragment on Artifact {
  id
  entityId
  name
}
`}}})(),F.hash=`c04be905fb0e56da729ca2f2c35c6bed`})))()}function L(e){return e.node}var R,z,B,V,H,U,W,G;function K(){return(K=e((()=>{I(),R=n(),x(),h(),f(),P(),z=t(),B=m(),V=r(),H={title:`Fragments/BAIActivateArtifactsModal`,component:N,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIActivateArtifactsModal** is a confirmation modal for activating (restoring) archived artifacts with GraphQL mutation integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedArtifactsFragment\` | \`BAIActivateArtifactsModalArtifactsFragment$key\` | - | GraphQL fragment reference for selected artifacts (required) |
| \`onOk\` | \`(e: React.MouseEvent, failedArtifactIds: string[]) => void\` | - | Called once the mutation settles, with the ids of the artifacts that failed |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Confirmation Message**: Shows different messages for single artifact ("artifact name") vs multiple artifacts ("N artifacts")
- **Mutation Integration**: Uses \`partialBulkRestoreArtifacts\` mutation to activate selected artifacts
- **Success/Error Handling**: Displays success/error messages via Ant Design message component
- **Loading State**: OK button shows loading state during mutation execution

## Usage Pattern
The modal is typically used with a table selection:
1. User selects one or more archived artifacts
2. Clicks "Activate" button
3. Modal shows confirmation with artifact names/count
4. On OK, mutation executes and modal closes on success

For other props, refer to [Ant Design Modal](https://ant.design/components/modal).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedArtifactsFragment:{control:!1,description:`GraphQL fragment reference for selected artifacts`,table:{type:{summary:`BAIActivateArtifactsModalArtifactsFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called once the mutation settles, with the ids of the artifacts that failed`,table:{type:{summary:`(e: React.MouseEvent, failedArtifactIds: string[]) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,V.jsx)(e,{})]},U=e=>{let t=(0,R.c)(6),{defaultOpen:n}=e,[r,i]=(0,z.useState)(n!==void 0&&n),a;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(a={},t[0]=a):a=t[0];let{artifacts:o}=(0,B.useLazyLoadQuery)(F,a),s;t[1]===o?.edges?s=t[2]:(s=o?.edges?.map(L),t[1]=o?.edges,t[2]=s);let c=s,l;return t[3]!==c||t[4]!==r?(l=c&&c.length>0&&(0,V.jsxs)(p,{direction:`column`,gap:`md`,children:[(0,V.jsx)(g,{onClick:()=>i(!0),children:`Open Modal`}),(0,V.jsx)(N,{selectedArtifactsFragment:c,open:r,onOk:()=>i(!1),onCancel:()=>i(!1)})]}),t[3]=c,t[4]=r,t[5]=l):l=t[5],l},W={name:`Basic`,parameters:{docs:{description:{story:`Activate a single artifact. The modal displays the artifact name in the confirmation message.`}}},render:()=>(0,V.jsx)(S,{mockResolvers:{ArtifactConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model-v1.0`}}]}),RestoreArtifactsPayload:()=>({artifacts:[{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,availability:`AVAILABLE`}]})},children:(0,V.jsx)(U,{})})},G=[`Default`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Activate a single artifact. The modal displays the artifact name in the confirmation message.'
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
    RestoreArtifactsPayload: () => ({
      artifacts: [{
        id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
        availability: 'AVAILABLE'
      }]
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...W.parameters?.docs?.source},description:{story:`Single artifact activation`,...W.parameters?.docs?.description}}}})))()}K();export{W as Default,G as __namedExportsOrder,H as default};