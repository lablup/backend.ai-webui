import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./useBAIi18n-CR2mSYWP.js";import{n as a,t as o}from"./BAIModal-DEAIM4pO.js";import{n as s,t as c}from"./Text-DIgVxYSn.js";import{n as l,t as u}from"./BAIBulkErrorModal-ATD7nUmw.js";import{C as d,S as f}from"./iframe-DwGcfVmE.js";import{n as p,t as m}from"./BAIFlex-DnaoYTJ1.js";import{t as h}from"./react-relay-CDKBZFrB.js";import{n as g,t as _}from"./BAIButton-rosPxg1S.js";import{n as v,t as y}from"./BAIUnmountAfterClose-C87K2Pew.js";import{n as b,t as x}from"./RelayResolver-BK8h-MjU.js";var S;function C(){return(C=e((()=>{S={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIDeactivateArtifactsModalArtifactsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],type:`Artifact`,abstractKey:null},S.hash=`dc9ed8e2de13dae6ba39bd5450666daa`})))()}var w;function T(){return(T=e((()=>{w=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`PartialBulkArtifactPayload`,kind:`LinkedField`,name:`partialBulkDeleteArtifact`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,selections:n,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,selections:n},params:{cacheID:`d66a07370602e5f71a7d0d44734b0dde`,id:null,metadata:{},name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIDeactivateArtifactsModalDeleteArtifactsMutation(
  $input: PartialBulkDeleteArtifactInput!
) {
  partialBulkDeleteArtifact(input: $input) {
    successes {
      id
      state
    }
    failed {
      id
      message
    }
  }
}
`}}})(),w.hash=`e843aa8f422be2d5f0a1ff00b64b0c08`})))()}var E,D,O,k;function A(){return(A=e((()=>{C(),T(),d(),i(),l(),a(),v(),s(),E=t(),D=h(),O=n(),k=({selectedArtifactsFragment:e,onOk:t,onCancel:n,...i})=>{let{t:a}=r(),{message:s}=f.useApp(),l=(0,D.useFragment)(S,e),[d,p]=(0,D.useMutation)(w),[m,h]=(0,E.useState)([]),g=(e,n)=>{s.error(a(`comp:BAIDeactivateArtifactsModal.SomeArtifactsFailedToDeactivate`,{count:n.length})),h(n),t?.(e,n.map(e=>e.key))};return(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(y,{children:(0,O.jsx)(o,{title:a(`comp:BAIDeactivateArtifactsModal.DeactivateArtifacts`),centered:!0,okText:a(`comp:BAIDeactivateArtifactsModal.Deactivate`),onOk:e=>{d({variables:{input:{ids:l.map(e=>e.entityId)}},onCompleted:(n,r)=>{if(r&&r.length>0){g(e,l.map(e=>({key:e.id,name:e.name,error:r[0]?.message??a(`comp:BAIDeactivateArtifactsModal.FailedToDeactivateArtifacts`)})));return}let{failed:i}=n.partialBulkDeleteArtifact;i.length===0?(s.success(a(`comp:BAIDeactivateArtifactsModal.SuccessfullyDeactivated`)),t?.(e,[])):g(e,i.map(e=>{let t=l.find(t=>t.entityId===e.id);return{key:t?.id??e.id,name:t?.name??e.id,error:e.message}}))},onError:t=>{g(e,l.map(e=>({key:e.id,name:e.name,error:t.message??a(`comp:BAIDeactivateArtifactsModal.FailedToDeactivateArtifacts`)})))}})},onCancel:e=>{n?.(e)},okButtonProps:{danger:!0,loading:p},...i,children:(0,O.jsx)(c,{children:l.length===1?a(`comp:BAIDeactivateArtifactsModal.AreYouSureYouWantToDeactivateOne`,{name:l[0].name}):a(`comp:BAIDeactivateArtifactsModal.AreYouSureYouWantToDeactivateSome`,{count:l.length})})})}),(0,O.jsx)(u,{open:m.length>0,title:a(`comp:BAIDeactivateArtifactsModal.SomeArtifactsFailedToDeactivate`,{count:m.length}),columns:[{key:`name`,dataIndex:`name`,title:a(`comp:BAIDeactivateArtifactsModal.Name`)},{key:`error`,dataIndex:`error`,title:a(`comp:BAIDeactivateArtifactsModal.Error`)}],dataSource:m,onRequestClose:()=>h([])})]})}})))()}var j;function M(){return(M=e((()=>{j=(function(){var e=[{kind:`Literal`,name:`limit`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIDeactivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactPage`,kind:`LinkedField`,name:`adminArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIDeactivateArtifactsModalArtifactsFragment`}],storageKey:null}],storageKey:`adminArtifacts(limit:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIDeactivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactPage`,kind:`LinkedField`,name:`adminArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:`adminArtifacts(limit:10,offset:0)`}]},params:{cacheID:`4df31b3bd3acd5cbc1d758ab68b4a192`,id:null,metadata:{},name:`BAIDeactivateArtifactsModalStoriesQuery`,operationKind:`query`,text:`query BAIDeactivateArtifactsModalStoriesQuery {
  adminArtifacts(offset: 0, limit: 10) {
    items {
      ...BAIDeactivateArtifactsModalArtifactsFragment
      id
    }
  }
}

fragment BAIDeactivateArtifactsModalArtifactsFragment on Artifact {
  id
  entityId
  name
}
`}}})(),j.hash=`40c132fe533eb6b038f12cd3dfefa0d9`})))()}var N,P,F,I,L,R,z;function B(){return(B=e((()=>{M(),b(),g(),p(),A(),N=t(),P=h(),F=n(),I={title:`Fragments/BAIDeactivateArtifactsModal`,component:k,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{selectedArtifactsFragment:{control:!1,description:`GraphQL fragment reference for selected artifacts`,table:{type:{summary:`BAIDeactivateArtifactsModalArtifactsFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after successful mutation completion`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,F.jsx)(e,{})]},L=()=>{let[e,t]=(0,N.useState)(!1),{adminArtifacts:n}=(0,P.useLazyLoadQuery)(j,{}),r=n?.items;return r&&r.length>0&&(0,F.jsxs)(m,{direction:`column`,gap:`md`,children:[(0,F.jsx)(_,{onClick:()=>t(!0),children:`Open Modal`}),(0,F.jsx)(k,{selectedArtifactsFragment:r,open:e,onOk:()=>t(!1),onCancel:()=>t(!1)})]})},R={name:`Basic`,parameters:{docs:{description:{story:`Deactivate a single artifact. The modal displays the artifact name in the confirmation message with a danger-styled button.`}}},render:()=>(0,F.jsx)(x,{mockResolvers:{ArtifactPage:()=>({items:[{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model-v1.0`}]}),PartialBulkArtifactPayload:()=>({successes:[{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,state:`DELETED`}],failed:[]})},children:(0,F.jsx)(L,{})})},z=[`Default`],R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Deactivate a single artifact. The modal displays the artifact name in the confirmation message with a danger-styled button.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    ArtifactPage: () => ({
      items: [{
        id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
        name: 'my-model-v1.0'
      }]
    }),
    PartialBulkArtifactPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
        state: 'DELETED'
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...R.parameters?.docs?.source},description:{story:`Single artifact deactivation`,...R.parameters?.docs?.description}}}})))()}B();export{R as Default,z as __namedExportsOrder,I as default};