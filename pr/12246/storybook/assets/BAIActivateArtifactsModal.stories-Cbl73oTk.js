import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n,y as r}from"./hooks-DP7OJOHV.js";import{t as i}from"./compiler-runtime-DU4U6aph.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./useBAIi18n-BCcJ8aG2.js";import{n as c,t as l}from"./BAIModal-CtVQcLvT.js";import{n as u,t as d}from"./Text-BYGohqEv.js";import{C as f,S as p}from"./iframe-BxlrJ-1J.js";import{n as m,t as h}from"./BAIFlex-Bj0wA43N.js";import{t as g}from"./react-relay-BQkexfz5.js";import{n as _,t as v}from"./BAIButton-RSmyggY4.js";import{n as y,t as b}from"./BAIBulkErrorModal-_Hb5x4L1.js";import{n as x,t as S}from"./BAIUnmountAfterClose-8h0yfCxo.js";import{n as C,t as w}from"./RelayResolver-BB7zflQJ.js";var T;function E(){return(E=e((()=>{T={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIActivateArtifactsModalArtifactsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],type:`Artifact`,abstractKey:null},T.hash=`bf32ede777b45c0c2511693a250a8853`})))()}var D;function O(){return(O=e((()=>{D=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`PartialBulkArtifactsPayload`,kind:`LinkedField`,name:`partialBulkRestoreArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`availability`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,selections:n,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,selections:n},params:{cacheID:`432d20cc8421a9533d0a1abdafb0584c`,id:null,metadata:{},name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation(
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
`}}})(),D.hash=`fd1ec5137350e8e324994d4c7dfe351f`})))()}function k(e){return e.key}function A(e){return e.entityId}var j,M,N,P,F;function I(){return(I=e((()=>{E(),O(),j=i(),f(),n(),s(),y(),c(),x(),u(),M=t(),N=g(),P=a(),F=e=>{let t=(0,j.c)(63),n,i,a,s;t[0]===e?(n=t[1],i=t[2],a=t[3],s=t[4]):({selectedArtifactsFragment:s,onOk:i,onCancel:n,...a}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=a,t[4]=s);let{t:c}=o(),{message:u}=p.useApp(),{getErrorMessage:f}=r(),m;t[5]===Symbol.for(`react.memo_cache_sentinel`)?(m=[],t[5]=m):m=t[5];let[h,g]=(0,M.useState)(m),_=(0,N.useFragment)(T,s),[v,y]=(0,N.useMutation)(D),x;t[6]!==u||t[7]!==i||t[8]!==c?(x=(e,t)=>{u.error(c(`comp:BAIActivateArtifactsModal.SomeArtifactsFailedToActivate`,{count:t.length})),g(t),i?.(e,t.map(k))},t[6]=u,t[7]=i,t[8]=c,t[9]=x):x=t[9];let C=x,w;t[10]===c?w=t[11]:(w=c(`comp:BAIActivateArtifactsModal.ActivateArtifacts`),t[10]=c,t[11]=w);let E;t[12]!==f||t[13]!==u||t[14]!==i||t[15]!==C||t[16]!==v||t[17]!==_||t[18]!==c?(E=e=>{v({variables:{input:{ids:_.map(A)}},onCompleted:(t,n)=>{if(n&&n.length>0){C(e,_.map(e=>({key:e.id,name:e.name,error:n[0]?.message??c(`comp:BAIActivateArtifactsModal.FailedToActivateArtifacts`)})));return}let{failed:r}=t.partialBulkRestoreArtifacts;r.length===0?(u.success(c(`comp:BAIActivateArtifactsModal.SuccessfullyActivated`)),i?.(e,[])):C(e,r.map(e=>{let t=_.find(t=>t.entityId===e.id);return{key:t?.id??e.id,name:t?.name??e.id,error:e.message}}))},onError:t=>{C(e,_.map(e=>({key:e.id,name:e.name,error:f(t,c(`comp:BAIActivateArtifactsModal.FailedToActivateArtifacts`))})))}})},t[12]=f,t[13]=u,t[14]=i,t[15]=C,t[16]=v,t[17]=_,t[18]=c,t[19]=E):E=t[19];let O;t[20]===n?O=t[21]:(O=e=>{n?.(e)},t[20]=n,t[21]=O);let F;t[22]===c?F=t[23]:(F=c(`comp:BAIActivateArtifactsModal.Activate`),t[22]=c,t[23]=F);let I;t[24]===y?I=t[25]:(I={loading:y},t[24]=y,t[25]=I);let L;t[26]!==_[0]||t[27]!==_.length||t[28]!==c?(L=_.length===1?c(`comp:BAIActivateArtifactsModal.AreYouSureYouWantToActivateOne`,{name:_[0].name}):c(`comp:BAIActivateArtifactsModal.AreYouSureYouWantToActivateSome`,{count:_.length}),t[26]=_[0],t[27]=_.length,t[28]=c,t[29]=L):L=t[29];let R;t[30]===L?R=t[31]:(R=(0,P.jsx)(d,{children:L}),t[30]=L,t[31]=R);let z;t[32]!==a||t[33]!==w||t[34]!==E||t[35]!==O||t[36]!==F||t[37]!==I||t[38]!==R?(z=(0,P.jsx)(S,{children:(0,P.jsx)(l,{title:w,centered:!0,...a,onOk:E,onCancel:O,okText:F,okButtonProps:I,children:R})}),t[32]=a,t[33]=w,t[34]=E,t[35]=O,t[36]=F,t[37]=I,t[38]=R,t[39]=z):z=t[39];let B=h.length>0,V;t[40]!==h.length||t[41]!==c?(V=c(`comp:BAIActivateArtifactsModal.SomeArtifactsFailedToActivate`,{count:h.length}),t[40]=h.length,t[41]=c,t[42]=V):V=t[42];let H;t[43]===c?H=t[44]:(H=c(`comp:BAIActivateArtifactsModal.Name`),t[43]=c,t[44]=H);let U;t[45]===H?U=t[46]:(U={key:`name`,dataIndex:`name`,title:H},t[45]=H,t[46]=U);let W;t[47]===c?W=t[48]:(W=c(`comp:BAIActivateArtifactsModal.Error`),t[47]=c,t[48]=W);let G;t[49]===W?G=t[50]:(G={key:`error`,dataIndex:`error`,title:W},t[49]=W,t[50]=G);let K;t[51]!==U||t[52]!==G?(K=[U,G],t[51]=U,t[52]=G,t[53]=K):K=t[53];let q;t[54]===Symbol.for(`react.memo_cache_sentinel`)?(q=()=>g([]),t[54]=q):q=t[54];let J;t[55]!==h||t[56]!==B||t[57]!==V||t[58]!==K?(J=(0,P.jsx)(b,{open:B,title:V,columns:K,dataSource:h,onRequestClose:q}),t[55]=h,t[56]=B,t[57]=V,t[58]=K,t[59]=J):J=t[59];let Y;return t[60]!==z||t[61]!==J?(Y=(0,P.jsxs)(P.Fragment,{children:[z,J]}),t[60]=z,t[61]=J,t[62]=Y):Y=t[62],Y}})))()}var L;function R(){return(R=e((()=>{L=(function(){var e=[{kind:`Literal`,name:`first`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIActivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIActivateArtifactsModalArtifactsFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIActivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}]},params:{cacheID:`e6c74cb0fe8bbbd23f3866fdd1a37e12`,id:null,metadata:{},name:`BAIActivateArtifactsModalStoriesQuery`,operationKind:`query`,text:`query BAIActivateArtifactsModalStoriesQuery {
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
`}}})(),L.hash=`c04be905fb0e56da729ca2f2c35c6bed`})))()}function z(e){return e.node}var B,V,H,U,W,G,K,q;function J(){return(J=e((()=>{R(),B=i(),C(),_(),m(),I(),V=t(),H=g(),U=a(),W={title:`Fragments/BAIActivateArtifactsModal`,component:F,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{selectedArtifactsFragment:{control:!1,description:`GraphQL fragment reference for selected artifacts`,table:{type:{summary:`BAIActivateArtifactsModalArtifactsFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called once the mutation settles, with the ids of the artifacts that failed`,table:{type:{summary:`(e: React.MouseEvent, failedArtifactIds: string[]) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,U.jsx)(e,{})]},G=e=>{let t=(0,B.c)(6),{defaultOpen:n}=e,[r,i]=(0,V.useState)(n!==void 0&&n),a;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(a={},t[0]=a):a=t[0];let{artifacts:o}=(0,H.useLazyLoadQuery)(L,a),s;t[1]===o?.edges?s=t[2]:(s=o?.edges?.map(z),t[1]=o?.edges,t[2]=s);let c=s,l;return t[3]!==c||t[4]!==r?(l=c&&c.length>0&&(0,U.jsxs)(h,{direction:`column`,gap:`md`,children:[(0,U.jsx)(v,{onClick:()=>i(!0),children:`Open Modal`}),(0,U.jsx)(F,{selectedArtifactsFragment:c,open:r,onOk:()=>i(!1),onCancel:()=>i(!1)})]}),t[3]=c,t[4]=r,t[5]=l):l=t[5],l},K={name:`Basic`,parameters:{docs:{description:{story:`Activate a single artifact. The modal displays the artifact name in the confirmation message.`}}},render:()=>(0,U.jsx)(w,{mockResolvers:{ArtifactConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model-v1.0`}}]}),RestoreArtifactsPayload:()=>({artifacts:[{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,availability:`AVAILABLE`}]})},children:(0,U.jsx)(G,{})})},q=[`Default`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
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
}`,...K.parameters?.docs?.source},description:{story:`Single artifact activation`,...K.parameters?.docs?.description}}}})))()}J();export{K as Default,q as __namedExportsOrder,W as default};