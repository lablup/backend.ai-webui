import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n,y as r}from"./hooks-CSGdX9bx.js";import{t as i}from"./jsx-runtime-MKhVqBIO.js";import{n as a,t as o}from"./useBAIi18n-BNjyNVql.js";import{n as s,t as c}from"./BAIModal-BkLvtWiX.js";import{n as l,t as u}from"./Text-BYGohqEv.js";import{C as d,S as f}from"./iframe-CosxZL6-.js";import{n as p,t as m}from"./BAIFlex-DnaoYTJ1.js";import{t as h}from"./react-relay-BQkexfz5.js";import{n as g,t as _}from"./BAIButton-RtBre8vt.js";import{n as v,t as y}from"./BAIBulkErrorModal-B_8DhgOP.js";import{n as b,t as x}from"./BAIUnmountAfterClose-C87K2Pew.js";import{n as S,t as C}from"./RelayResolver-CfZMXg9a.js";var w;function T(){return(T=e((()=>{w={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIDeactivateArtifactsModalArtifactsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],type:`Artifact`,abstractKey:null},w.hash=`dc9ed8e2de13dae6ba39bd5450666daa`})))()}var E;function D(){return(D=e((()=>{E=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n=[{alias:null,args:[{kind:`Variable`,name:`input`,variableName:`input`}],concreteType:`PartialBulkArtifactsPayload`,kind:`LinkedField`,name:`partialBulkDeleteArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`availability`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,selections:n,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,selections:n},params:{cacheID:`6c07b526af3f353eaa93e3b6dfd88147`,id:null,metadata:{},name:`BAIDeactivateArtifactsModalDeleteArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIDeactivateArtifactsModalDeleteArtifactsMutation(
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
`}}})(),E.hash=`ce674ac703257f81a2cdc6cc92108cc6`})))()}var O,k,A,j;function M(){return(M=e((()=>{T(),D(),d(),n(),o(),v(),s(),b(),l(),O=t(),k=h(),A=i(),j=({selectedArtifactsFragment:e,onOk:t,onCancel:n,...i})=>{let{t:o}=a(),{message:s}=f.useApp(),{getErrorMessage:l}=r(),d=(0,k.useFragment)(w,e),[p,m]=(0,k.useMutation)(E),[h,g]=(0,O.useState)([]),_=(e,n)=>{s.error(o(`comp:BAIDeactivateArtifactsModal.SomeArtifactsFailedToDeactivate`,{count:n.length})),g(n),t?.(e,n.map(e=>e.key))};return(0,A.jsxs)(A.Fragment,{children:[(0,A.jsx)(x,{children:(0,A.jsx)(c,{title:o(`comp:BAIDeactivateArtifactsModal.DeactivateArtifacts`),centered:!0,okText:o(`comp:BAIDeactivateArtifactsModal.Deactivate`),onOk:e=>{p({variables:{input:{ids:d.map(e=>e.entityId)}},onCompleted:(n,r)=>{if(r&&r.length>0){_(e,d.map(e=>({key:e.id,name:e.name,error:r[0]?.message??o(`comp:BAIDeactivateArtifactsModal.FailedToDeactivateArtifacts`)})));return}let{failed:i}=n.partialBulkDeleteArtifacts;i.length===0?(s.success(o(`comp:BAIDeactivateArtifactsModal.SuccessfullyDeactivated`)),t?.(e,[])):_(e,i.map(e=>{let t=d.find(t=>t.entityId===e.id);return{key:t?.id??e.id,name:t?.name??e.id,error:e.message}}))},onError:t=>{_(e,d.map(e=>({key:e.id,name:e.name,error:l(t,o(`comp:BAIDeactivateArtifactsModal.FailedToDeactivateArtifacts`))})))}})},onCancel:e=>{n?.(e)},okButtonProps:{danger:!0,loading:m},...i,children:(0,A.jsx)(u,{children:d.length===1?o(`comp:BAIDeactivateArtifactsModal.AreYouSureYouWantToDeactivateOne`,{name:d[0].name}):o(`comp:BAIDeactivateArtifactsModal.AreYouSureYouWantToDeactivateSome`,{count:d.length})})})}),(0,A.jsx)(y,{open:h.length>0,title:o(`comp:BAIDeactivateArtifactsModal.SomeArtifactsFailedToDeactivate`,{count:h.length}),columns:[{key:`name`,dataIndex:`name`,title:o(`comp:BAIDeactivateArtifactsModal.Name`)},{key:`error`,dataIndex:`error`,title:o(`comp:BAIDeactivateArtifactsModal.Error`)}],dataSource:h,onRequestClose:()=>g([])})]})}})))()}var N;function P(){return(P=e((()=>{N=(function(){var e=[{kind:`Literal`,name:`first`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIDeactivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIDeactivateArtifactsModalArtifactsFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIDeactivateArtifactsModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:10,offset:0)`}]},params:{cacheID:`b8f5f0b37bbe1588144e5664d2b6128a`,id:null,metadata:{},name:`BAIDeactivateArtifactsModalStoriesQuery`,operationKind:`query`,text:`query BAIDeactivateArtifactsModalStoriesQuery {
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
`}}})(),N.hash=`62755d4a528917eb88590facd80b7764`})))()}var F,I,L,R,z,B,V;function H(){return(H=e((()=>{P(),S(),g(),p(),M(),F=t(),I=h(),L=i(),R={title:`Fragments/BAIDeactivateArtifactsModal`,component:j,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{selectedArtifactsFragment:{control:!1,description:`GraphQL fragment reference for selected artifacts`,table:{type:{summary:`BAIDeactivateArtifactsModalArtifactsFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after successful mutation completion`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,L.jsx)(e,{})]},z=()=>{let[e,t]=(0,F.useState)(!1),{artifacts:n}=(0,I.useLazyLoadQuery)(N,{}),r=n?.edges?.map(e=>e.node);return r&&r.length>0&&(0,L.jsxs)(m,{direction:`column`,gap:`md`,children:[(0,L.jsx)(_,{onClick:()=>t(!0),children:`Open Modal`}),(0,L.jsx)(j,{selectedArtifactsFragment:r,open:e,onOk:()=>t(!1),onCancel:()=>t(!1)})]})},B={name:`Basic`,parameters:{docs:{description:{story:`Deactivate a single artifact. The modal displays the artifact name in the confirmation message with a danger-styled button.`}}},render:()=>(0,L.jsx)(C,{mockResolvers:{ArtifactConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model-v1.0`}}]}),DeleteArtifactsPayload:()=>({artifacts:[{id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,availability:`ARCHIVED`}]})},children:(0,L.jsx)(z,{})})},V=[`Default`],B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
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
}`,...B.parameters?.docs?.source},description:{story:`Single artifact deactivation`,...B.parameters?.docs?.description}}}})))()}H();export{B as Default,V as __namedExportsOrder,R as default};