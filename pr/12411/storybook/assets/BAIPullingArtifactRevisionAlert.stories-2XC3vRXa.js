import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./useBAIi18n-CR2mSYWP.js";import{C as i,S as a,h as o,m as s}from"./iframe-DwGcfVmE.js";import{n as c,t as l}from"./BAIAlert-DX4hy15i.js";import{n as u,t as d}from"./BAIFlex-DnaoYTJ1.js";import{t as f}from"./react-relay-CDKBZFrB.js";import{n as p,t as m}from"./BAIButton-rosPxg1S.js";import{i as h,t as g}from"./artifactHelpers-B_grDP5K.js";import{n as _,t as v}from"./RelayResolver-BK8h-MjU.js";var y;function b(){return(b=e((()=>{y={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIPullingArtifactRevisionAlertFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactImportProgress`,kind:`LinkedField`,name:`progress`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`downloadedBytes`,storageKey:null}],storageKey:null}],type:`ArtifactRevision`,abstractKey:null},y.hash=`017a438b0e82741464fcd0cabced3b94`})))()}var x;function S(){return(S=e((()=>{x=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`id`}],t=[{kind:`Variable`,name:`id`,variableName:`id`}],n={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null};return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIPullingArtifactRevisionAlertCancelMutation`,selections:[{alias:null,args:t,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`cancelArtifactRevisionImport`,plural:!1,selections:[n,{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`}],storageKey:null}],type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIPullingArtifactRevisionAlertCancelMutation`,selections:[{alias:null,args:t,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`cancelArtifactRevisionImport`,plural:!1,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactImportProgress`,kind:`LinkedField`,name:`progress`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`downloadedBytes`,storageKey:null}],storageKey:null}],storageKey:null}]},params:{cacheID:`07b2c56b5a33ed3ba744a53fb7fc39b2`,id:null,metadata:{},name:`BAIPullingArtifactRevisionAlertCancelMutation`,operationKind:`mutation`,text:`mutation BAIPullingArtifactRevisionAlertCancelMutation(
  $id: UUID!
) {
  cancelArtifactRevisionImport(id: $id) {
    id
    ...BAIArtifactStatusBadgeFragment
  }
}

fragment BAIArtifactStatusBadgeFragment on ArtifactRevision {
  id
  state
  desiredState
  progress {
    totalBytes
    downloadedBytes
  }
}
`}}})(),x.hash=`aa403f15df138d47e436c82d76bb3ae3`})))()}var C,w,T;function E(){return(E=e((()=>{b(),S(),i(),r(),c(),p(),u(),o(),h(),C=f(),w=t(),T=({pullingArtifactRevisionFrgmt:e,onOk:t})=>{let{t:r}=n(),{modal:i,message:o}=a.useApp(),c=(0,C.useFragment)(y,e),u=g(c.progress),[f,p]=(0,C.useMutation)(x);return(0,w.jsx)(l,{type:`info`,showIcon:!0,title:`${r(`comp:BAIPullingArtifactRevisionAlert.VersionIsPullingNow`,{version:c.version})}${u===null?``:` (${u}%)`}`,action:(0,w.jsx)(m,{type:`text`,onClick:()=>{i.confirm({title:r(`comp:BAIPullingArtifactRevisionAlert.CancelPull`),content:(0,w.jsxs)(d,{direction:`column`,align:`stretch`,children:[(0,w.jsxs)(s,{children:[r(`comp:BAIPullingArtifactRevisionAlert.YouAreAboutToCancelThisVersion`),`:`,(0,w.jsxs)(s,{strong:!0,children:[`\xA0`,c.version]})]}),(0,w.jsx)(`br`,{}),(0,w.jsxs)(s,{type:`danger`,children:[(0,w.jsxs)(s,{type:`danger`,strong:!0,children:[r(`comp:BAIPullingArtifactRevisionAlert.WARNING`),`:`]}),`\xA0`,r(`comp:BAIPullingArtifactRevisionAlert.CancelingWillRestartThePulling`)]})]}),cancelText:r(`general.button.Close`),okButtonProps:{danger:!0,loading:p},onOk:()=>{f({variables:{id:c.fieldId},onCompleted:(e,n)=>{n&&n.length>0?n.forEach(e=>o.error(e.message??r(`comp:BAIPullingArtifactRevisionAlert.FailedToCancelThePulling`))):(t?.(),o.success(r(`comp:BAIPullingArtifactRevisionAlert.VersionPullCanceledSuccessfully`,{version:c.version})))},onError:e=>{o.error(e.message??r(`comp:BAIPullingArtifactRevisionAlert.FailedToCancelThePulling`))}})}})},children:r(`general.button.Cancel`)})})}})))()}var D;function O(){return(O=e((()=>{D=(function(){var e=[{kind:`Literal`,name:`id`,value:`00000000-0000-4000-8000-000000000001`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIPullingArtifactRevisionAlertStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIPullingArtifactRevisionAlertFragment`}],storageKey:`artifactRevision(id:"00000000-0000-4000-8000-000000000001")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIPullingArtifactRevisionAlertStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactImportProgress`,kind:`LinkedField`,name:`progress`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`downloadedBytes`,storageKey:null}],storageKey:null}],storageKey:`artifactRevision(id:"00000000-0000-4000-8000-000000000001")`}]},params:{cacheID:`53cd2cf1e3136820855c90e1497b6829`,id:null,metadata:{},name:`BAIPullingArtifactRevisionAlertStoriesQuery`,operationKind:`query`,text:`query BAIPullingArtifactRevisionAlertStoriesQuery {
  artifactRevision(id: "00000000-0000-4000-8000-000000000001") {
    ...BAIPullingArtifactRevisionAlertFragment
    id
  }
}

fragment BAIPullingArtifactRevisionAlertFragment on ArtifactRevision {
  id
  fieldId
  version
  progress {
    totalBytes
    downloadedBytes
  }
}
`}}})(),D.hash=`84f969f0edfe1820e363f59d51efcecf`})))()}var k,A,j,M,N,P,F;function I(){return(I=e((()=>{O(),_(),E(),k=f(),A=t(),j={title:`Fragments/BAIPullingArtifactRevisionAlert`,component:T,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`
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
        `}}},argTypes:{pullingArtifactRevisionFrgmt:{control:!1,description:`Relay fragment reference for artifact revision`},onOk:{action:`onOk`,description:`Optional callback after successful cancellation`}},decorators:[e=>(0,A.jsx)(e,{})]},M=e=>{let{artifactRevision:t}=(0,k.useLazyLoadQuery)(D,{});return t&&(0,A.jsx)(T,{pullingArtifactRevisionFrgmt:t,...e})},N={name:`Basic`,parameters:{docs:{description:{story:`Displays an alert for an artifact revision being pulled. Click the Cancel button to see the confirmation modal.`}}},render:()=>(0,A.jsx)(v,{mockResolvers:{ArtifactRevision:()=>({id:`QXJ0aWZhY3RSZXZpc2lvbjox`,state:`PULLING`,progress:{totalBytes:1e3,downloadedBytes:420},version:`v1.2.3`})},children:(0,A.jsx)(M,{})})},P={parameters:{docs:{description:{story:`Demonstrates the onOk callback being triggered after successful cancellation. Check the Actions panel.`}}},render:e=>(0,A.jsx)(v,{mockResolvers:{ArtifactRevision:()=>({id:`QXJ0aWZhY3RSZXZpc2lvbjoy`,state:`PULLING`,progress:{totalBytes:1e3,downloadedBytes:420},version:`v2.0.0-beta.1`})},children:(0,A.jsx)(M,{onOk:e.onOk})})},F=[`Default`,`WithCallback`],N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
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
      state: 'PULLING',
      progress: {
        totalBytes: 1000,
        downloadedBytes: 420
      },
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
      state: 'PULLING',
      progress: {
        totalBytes: 1000,
        downloadedBytes: 420
      },
      version: 'v2.0.0-beta.1'
    })
  }}>
      <QueryResolver onOk={args.onOk} />
    </RelayResolver>
}`,...P.parameters?.docs?.source},description:{story:`Story showing alert with onOk callback.`,...P.parameters?.docs?.description}}}})))()}I();export{N as Default,P as WithCallback,F as __namedExportsOrder,j as default};