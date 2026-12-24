import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n,y as r}from"./hooks-D-_5iaYY.js";import{t as i}from"./jsx-runtime-MKhVqBIO.js";import{n as a,t as o}from"./useBAIi18n-BNjyNVql.js";import{n as s,t as c}from"./BAIModal-ByhWkMFX.js";import{n as l,t as u}from"./Text-BYGohqEv.js";import{C as d,S as f}from"./iframe-Bqa5ikSu.js";import{n as p,t as m}from"./BAIFlex-DnaoYTJ1.js";import{t as h}from"./react-relay-BQkexfz5.js";import{n as g,t as _}from"./BAIButton-DoQYgIM6.js";import{n as v,t as y}from"./BAIBulkErrorModal-CpnpP0Dd.js";import{n as b,t as x}from"./BAIUnmountAfterClose-C87K2Pew.js";import{n as S,t as C}from"./RelayResolver-CfZMXg9a.js";var w;function T(){return(T=e((()=>{w={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIActivateArtifactsModalArtifactsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],type:`Artifact`,abstractKey:null},w.hash=`bf32ede777b45c0c2511693a250a8853`})))()}var E;function D(){return(D=e((()=>{E=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`PartialBulkArtifactsPayload`,kind:`LinkedField`,name:`partialBulkRestoreArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`availability`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,selections:n,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,selections:n},params:{cacheID:`432d20cc8421a9533d0a1abdafb0584c`,id:null,metadata:{},name:`BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIActivateArtifactsModalArtifactsFragmentRestoreArtifactsMutation(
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
`}}})(),E.hash=`fd1ec5137350e8e324994d4c7dfe351f`})))()}var O,k,A,j;function M(){return(M=e((()=>{T(),D(),d(),n(),o(),v(),s(),b(),l(),O=t(),k=h(),A=i(),j=({selectedArtifactsFragment:e,onOk:t,onCancel:n,...i})=>{let{t:o}=a(),{message:s}=f.useApp(),{getErrorMessage:l}=r(),[d,p]=(0,O.useState)([]),m=(0,k.useFragment)(w,e),[h,g]=(0,k.useMutation)(E),_=(e,n)=>{s.error(o(`comp:BAIActivateArtifactsModal.SomeArtifactsFailedToActivate`,{count:n.length})),p(n),t?.(e,n.map(e=>e.key))};return(0,A.jsxs)(A.Fragment,{children:[(0,A.jsx)(x,{children:(0,A.jsx)(c,{title:o(`comp:BAIActivateArtifactsModal.ActivateArtifacts`),centered:!0,...i,onOk:e=>{h({variables:{input:{ids:m.map(e=>e.entityId)}},onCompleted:(n,r)=>{if(r&&r.length>0){_(e,m.map(e=>({key:e.id,name:e.name,error:r[0]?.message??o(`comp:BAIActivateArtifactsModal.FailedToActivateArtifacts`)})));return}let{failed:i}=n.partialBulkRestoreArtifacts;i.length===0?(s.success(o(`comp:BAIActivateArtifactsModal.SuccessfullyActivated`)),t?.(e,[])):_(e,i.map(e=>{let t=m.find(t=>t.entityId===e.id);return{key:t?.id??e.id,name:t?.name??e.id,error:e.message}}))},onError:t=>{_(e,m.map(e=>({key:e.id,name:e.name,error:l(t,o(`comp:BAIActivateArtifactsModal.FailedToActivateArtifacts`))})))}})},onCancel:e=>{n?.(e)},okText:o(`comp:BAIActivateArtifactsModal.Activate`),okButtonProps:{loading:g},children:(0,A.jsx)(u,{children:m.length===1?o(`comp:BAIActivateArtifactsModal.AreYouSureYouWantToActivateOne`,{name:m[0].name}):o(`comp:BAIActivateArtifactsModal.AreYouSureYouWantToActivateSome`,{count:m.length})})})}),(0,A.jsx)(y,{open:d.length>0,title:o(`comp:BAIActivateArtifactsModal.SomeArtifactsFailedToActivate`,{count:d.length}),columns:[{key:`name`,dataIndex:`name`,title:o(`comp:BAIActivateArtifactsModal.Name`)},{key:`error`,dataIndex:`error`,title:o(`comp:BAIActivateArtifactsModal.Error`)}],dataSource:d,onRequestClose:()=>p([])})]})}})))()}var N;function P(){return(P=e((()=>{N=(function(){var e=[{kind:`Literal`,name:`first`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIActivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIActivateArtifactsModalArtifactsFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIActivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}]},params:{cacheID:`e6c74cb0fe8bbbd23f3866fdd1a37e12`,id:null,metadata:{},name:`BAIActivateArtifactsModalStoriesQuery`,operationKind:`query`,text:`query BAIActivateArtifactsModalStoriesQuery {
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
`}}})(),N.hash=`c04be905fb0e56da729ca2f2c35c6bed`})))()}var F,I,L,R,z,B,V;function H(){return(H=e((()=>{P(),S(),g(),p(),M(),F=t(),I=h(),L=i(),R={title:`Fragments/BAIActivateArtifactsModal`,component:j,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{selectedArtifactsFragment:{control:!1,description:`GraphQL fragment reference for selected artifacts`,table:{type:{summary:`BAIActivateArtifactsModalArtifactsFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called once the mutation settles, with the ids of the artifacts that failed`,table:{type:{summary:`(e: React.MouseEvent, failedArtifactIds: string[]) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,L.jsx)(e,{})]},z=({defaultOpen:e=!1})=>{let[t,n]=(0,F.useState)(e),{artifacts:r}=(0,I.useLazyLoadQuery)(N,{}),i=r?.edges?.map(e=>e.node);return i&&i.length>0&&(0,L.jsxs)(m,{direction:`column`,gap:`md`,children:[(0,L.jsx)(_,{onClick:()=>n(!0),children:`Open Modal`}),(0,L.jsx)(j,{selectedArtifactsFragment:i,open:t,onOk:()=>n(!1),onCancel:()=>n(!1)})]})},B={name:`Basic`,parameters:{docs:{description:{story:`Activate a single artifact. The modal displays the artifact name in the confirmation message.`}}},render:()=>(0,L.jsx)(C,{mockResolvers:{ArtifactConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model-v1.0`}}]}),RestoreArtifactsPayload:()=>({artifacts:[{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,availability:`AVAILABLE`}]})},children:(0,L.jsx)(z,{})})},V=[`Default`],B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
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
}`,...B.parameters?.docs?.source},description:{story:`Single artifact activation`,...B.parameters?.docs?.description}}}})))()}H();export{B as Default,V as __namedExportsOrder,R as default};