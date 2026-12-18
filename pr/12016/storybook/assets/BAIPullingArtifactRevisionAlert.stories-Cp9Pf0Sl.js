import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./useBAIi18n-BZf3DQOW.js";import{t as i}from"./compiler-runtime-DU4U6aph.js";import{C as a,S as o,h as s,m as c}from"./iframe-DDR5B1j7.js";import{n as l,t as u}from"./BAIAlert-CIopTnmv.js";import{n as d,t as f}from"./BAIFlex-Dh194mfP.js";import{t as p}from"./react-relay-BQkexfz5.js";import{n as m,t as h}from"./BAIButton-CGV34qeI.js";import{n as g,t as _}from"./RelayResolver-BpHLHiEJ.js";var v;function y(){return(y=e((()=>{v={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIPullingArtifactRevisionAlertFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},v.hash=`e6966f472baffdb60ebb71b731174e9e`})))()}var b;function x(){return(x=e((()=>{b=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`CancelImportArtifactPayload`,kind:`LinkedField`,name:`cancelImportArtifact`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIPullingArtifactRevisionAlertCancelMutation`,selections:t,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIPullingArtifactRevisionAlertCancelMutation`,selections:t},params:{cacheID:`2b4debfb8df103ad97421b0869b31402`,id:null,metadata:{},name:`BAIPullingArtifactRevisionAlertCancelMutation`,operationKind:`mutation`,text:`mutation BAIPullingArtifactRevisionAlertCancelMutation(
  $input: CancelArtifactInput!
) {
  cancelImportArtifact(input: $input) {
    artifactRevision {
      id
      status
    }
  }
}
`}}})(),b.hash=`18b2b20bc4ed731fcd89e1469e73b49c`})))()}var S,C,w,T;function E(){return(E=e((()=>{y(),x(),S=i(),a(),r(),l(),m(),d(),s(),C=p(),w=t(),T=e=>{"use memo";let t=(0,S.c)(20),{pullingArtifactRevisionFrgmt:r,onOk:i}=e,{t:a}=n(),{modal:s,message:l}=o.useApp(),d=(0,C.useFragment)(v,r),[p,m]=(0,C.useMutation)(b),g;t[0]!==d.version||t[1]!==a?(g=a(`comp:BAIPullingArtifactRevisionAlert.VersionIsPullingNow`,{version:d.version}),t[0]=d.version,t[1]=a,t[2]=g):g=t[2];let _;t[3]!==p||t[4]!==m||t[5]!==l||t[6]!==s||t[7]!==i||t[8]!==d.fieldId||t[9]!==d.version||t[10]!==a?(_=()=>{s.confirm({title:a(`comp:BAIPullingArtifactRevisionAlert.CancelPull`),content:(0,w.jsxs)(f,{direction:`column`,align:`stretch`,children:[(0,w.jsxs)(c,{children:[a(`comp:BAIPullingArtifactRevisionAlert.YouAreAboutToCancelThisVersion`),`:`,(0,w.jsxs)(c,{strong:!0,children:[`\xA0`,d.version]})]}),(0,w.jsx)(`br`,{}),(0,w.jsxs)(c,{type:`danger`,children:[(0,w.jsxs)(c,{type:`danger`,strong:!0,children:[a(`comp:BAIPullingArtifactRevisionAlert.WARNING`),`:`]}),`\xA0`,a(`comp:BAIPullingArtifactRevisionAlert.CancelingWillRestartThePulling`)]})]}),cancelText:a(`general.button.Close`),okButtonProps:{danger:!0,loading:m},onOk:()=>{p({variables:{input:{artifactRevisionId:d.fieldId}},onCompleted:(e,t)=>{t&&t.length>0?t.forEach(e=>l.error(e.message??a(`comp:BAIPullingArtifactRevisionAlert.FailedToCancelThePulling`))):(i?.(),l.success(a(`comp:BAIPullingArtifactRevisionAlert.VersionPullCanceledSuccessfully`,{version:d.version})))},onError:e=>{l.error(e.message??a(`comp:BAIPullingArtifactRevisionAlert.FailedToCancelThePulling`))}})}})},t[3]=p,t[4]=m,t[5]=l,t[6]=s,t[7]=i,t[8]=d.fieldId,t[9]=d.version,t[10]=a,t[11]=_):_=t[11];let y;t[12]===a?y=t[13]:(y=a(`general.button.Cancel`),t[12]=a,t[13]=y);let x;t[14]!==_||t[15]!==y?(x=(0,w.jsx)(h,{type:`text`,onClick:_,children:y}),t[14]=_,t[15]=y,t[16]=x):x=t[16];let T;return t[17]!==g||t[18]!==x?(T=(0,w.jsx)(u,{type:`info`,showIcon:!0,title:g,action:x}),t[17]=g,t[18]=x,t[19]=T):T=t[19],T}})))()}var D;function O(){return(O=e((()=>{D=(function(){var e=[{kind:`Literal`,name:`id`,value:`test-id`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIPullingArtifactRevisionAlertStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIPullingArtifactRevisionAlertFragment`}],storageKey:`artifactRevision(id:"test-id")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIPullingArtifactRevisionAlertStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null}],storageKey:`artifactRevision(id:"test-id")`}]},params:{cacheID:`7ea13ce7a349644de23f406d2cd82136`,id:null,metadata:{},name:`BAIPullingArtifactRevisionAlertStoriesQuery`,operationKind:`query`,text:`query BAIPullingArtifactRevisionAlertStoriesQuery {
  artifactRevision(id: "test-id") {
    ...BAIPullingArtifactRevisionAlertFragment
    id
  }
}

fragment BAIPullingArtifactRevisionAlertFragment on ArtifactRevision {
  id
  fieldId
  status
  version
}
`}}})(),D.hash=`5879107e033d684c4cc44c48f350e669`})))()}var k,A,j,M,N,P,F;function I(){return(I=e((()=>{O(),g(),E(),k=p(),A=t(),j={title:`Fragments/BAIPullingArtifactRevisionAlert`,component:T,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`
**BAIPullingArtifactRevisionAlert** displays an alert for artifact revisions being pulled.

## Features
- Info alert showing version being pulled
- Cancel button to stop pulling process
- Confirmation modal with warning message
- GraphQL mutation to cancel import
- Success/error message notifications
- Optional callback after successful cancellation

## Usage
\`\`\`tsx
<BAIPullingArtifactRevisionAlert
  pullingArtifactRevisionFrgmt={artifactRevision}
  onOk={() => console.log('Cancelled')}
/>
\`\`\`

## Props
| Name | Type | Default | Description |
|------|------|---------|-------------|
| \`pullingArtifactRevisionFrgmt\` | \`BAIPullingArtifactRevisionAlertFragment$key\` | - | Relay fragment reference for artifact revision |
| \`onOk\` | \`() => void\` | - | Optional callback after successful cancellation |
        `}}},argTypes:{pullingArtifactRevisionFrgmt:{control:!1,description:`Relay fragment reference for artifact revision`},onOk:{action:`onOk`,description:`Optional callback after successful cancellation`}},decorators:[e=>(0,A.jsx)(e,{})]},M=e=>{let{artifactRevision:t}=(0,k.useLazyLoadQuery)(D,{});return t&&(0,A.jsx)(T,{pullingArtifactRevisionFrgmt:t,...e})},N={name:`Basic`,parameters:{docs:{description:{story:`Displays an alert for an artifact revision being pulled. Click the Cancel button to see the confirmation modal.`}}},render:()=>(0,A.jsx)(_,{mockResolvers:{ArtifactRevision:()=>({id:`QXJ0aWZhY3RSZXZpc2lvbjox`,status:`PULLING`,version:`v1.2.3`})},children:(0,A.jsx)(M,{})})},P={parameters:{docs:{description:{story:`Demonstrates the onOk callback being triggered after successful cancellation. Check the Actions panel.`}}},render:e=>(0,A.jsx)(_,{mockResolvers:{ArtifactRevision:()=>({id:`QXJ0aWZhY3RSZXZpc2lvbjoy`,status:`PULLING`,version:`v2.0.0-beta.1`})},children:(0,A.jsx)(M,{onOk:e.onOk})})},F=[`Default`,`WithCallback`],N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Displays an alert for an artifact revision being pulled. Click the Cancel button to see the confirmation modal.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    ArtifactRevision: () => ({
      id: 'QXJ0aWZhY3RSZXZpc2lvbjox',
      status: 'PULLING',
      version: 'v1.2.3'
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...N.parameters?.docs?.source},description:{story:`Default story showing a pulling artifact revision alert.`,...N.parameters?.docs?.description}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates the onOk callback being triggered after successful cancellation. Check the Actions panel.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevision: () => ({
      id: 'QXJ0aWZhY3RSZXZpc2lvbjoy',
      status: 'PULLING',
      version: 'v2.0.0-beta.1'
    })
  }}>
      <QueryResolver onOk={args.onOk} />
    </RelayResolver>
}`,...P.parameters?.docs?.source},description:{story:`Story showing alert with onOk callback.`,...P.parameters?.docs?.description}}}})))()}I();export{N as Default,P as WithCallback,F as __namedExportsOrder,j as default};