import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./isEmpty-SRC6Jtfi.js";import{t as i}from"./jsx-runtime-MKhVqBIO.js";import{n as a,t as o}from"./useBAIi18n-BuDs_99P.js";import{n as s,t as c}from"./BAIModal-BJJOSp7K.js";import{g as l,m as u}from"./interactionModality-DfUZCg1M.js";import{C as d,S as f,h as p,m}from"./iframe-nZsT8M33.js";import{n as h,t as ee}from"./BAIAlert-BVncfk18.js";import{n as g,t as _}from"./BAIFlex-DnaoYTJ1.js";import{t as v}from"./react-relay-CDKBZFrB.js";import{a as y,h as b,i as x,r as te}from"./helper-Cr8zGYIh.js";import{a as S,n as C}from"./chunk-Z7SQORRT-DBmIVriU.js";import{n as ne,t as re}from"./BAIButton-CHGs_0OG.js";import{n as ie,t as w}from"./BAIUnmountAfterClose-C87K2Pew.js";import{n as T,t as ae}from"./BAIQuestionIconWithTooltip-Bdv2XE9I.js";import{n as oe,t as se}from"./BAITable-Di8rNM7r.js";import{i as ce,o as E}from"./artifactHelpers-B_grDP5K.js";import{n as D,t as O}from"./BAIArtifactDescriptions-B1NcVK3H.js";import{n as k,t as A}from"./RelayResolver-BK8h-MjU.js";var j;function M(){return(M=e((()=>{j={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIImportArtifactModalArtifactFragment`,selections:[{kind:`RequiredField`,field:{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},action:`THROW`},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{kind:`RequiredField`,field:{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},action:`THROW`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactDescriptionsFragment`}],type:`Artifact`,abstractKey:null},j.hash=`0acb4346670ccea65e9b31dd5d1dde6b`})))()}var N;function P(){return(P=e((()=>{N={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIImportArtifactModalArtifactRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sizeBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},N.hash=`f0094734ff421222cdec69fa4bcc48f5`})))()}var F;function I(){return(I=e((()=>{F=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t=[{kind:`Variable`,name:`input`,variableName:`input`}],n={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},r={alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},i={alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},a={alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null};return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIImportArtifactModalImportArtifactsMutation`,selections:[{alias:null,args:t,concreteType:`PartialBulkArtifactRevisionPayload`,kind:`LinkedField`,name:`partialBulkImportArtifactRevision`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[n,r,i,{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`}],storageKey:null},a],storageKey:null}],type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIImportArtifactModalImportArtifactsMutation`,selections:[{alias:null,args:t,concreteType:`PartialBulkArtifactRevisionPayload`,kind:`LinkedField`,name:`partialBulkImportArtifactRevision`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[n,r,i,{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactImportProgress`,kind:`LinkedField`,name:`progress`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`downloadedBytes`,storageKey:null}],storageKey:null}],storageKey:null},a],storageKey:null}]},params:{cacheID:`2524c992543420b70239736275f884d9`,id:null,metadata:{},name:`BAIImportArtifactModalImportArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIImportArtifactModalImportArtifactsMutation(
  $input: PartialBulkImportArtifactRevisionInput!
) {
  partialBulkImportArtifactRevision(input: $input) {
    successes {
      id
      fieldId
      version
      ...BAIArtifactStatusBadgeFragment
    }
    failed {
      id
      message
    }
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
`}}})(),F.hash=`b4bfb33af5ae91f84ea5b0e91b0069a5`})))()}var L,R,z;function B(){return(B=e((()=>{M(),P(),I(),d(),y(),o(),h(),g(),s(),T(),p(),ie(),oe(),D(),ce(),u(),r(),L=v(),R=i(),z=({selectedArtifactFrgmt:e,selectedArtifactRevisionFrgmt:t,onOk:r,onCancel:i,...o})=>{let{t:s}=a(),{message:u}=f.useApp(),{token:d}=l(),p=(0,L.useFragment)(j,e),h=(0,L.useFragment)(N,t),[g,v]=(0,L.useMutation)(F),y=h.filter(e=>E(e)),S=new Map(h.map(e=>[e.fieldId,e.version])),C=[{title:s(`comp:BAIImportArtifactModal.Version`),dataIndex:`version`,key:`version`,render:e=>(0,R.jsx)(m,{monospace:!0,children:e}),width:`50%`},{title:s(`comp:BAIImportArtifactModal.Size`),dataIndex:`sizeBytes`,key:`sizeBytes`,render:e=>(0,R.jsx)(m,{monospace:!0,children:e?b(e,`auto`)?.displayValue:`N/A`})}];return(0,R.jsx)(w,{children:(0,R.jsx)(c,{title:s(`comp:BAIImportArtifactModal.PullVersion`),centered:!0,onOk:e=>{g({variables:{input:{items:y.map(e=>({id:e.fieldId,input:{}}))}},onCompleted:(t,n)=>{if(n&&n.length>0){n.forEach(e=>u.error(e.message??s(`comp:BAIImportArtifactModal.FailedToPullVersions`)));return}let{successes:i,failed:a}=t.partialBulkImportArtifactRevision;a.forEach(e=>{u.error(`${S.get(e.id)??e.id}: ${e.message}`)}),i.length===0?a.length===0&&u.error(s(`comp:BAIImportArtifactModal.FailedToPullVersions`)):(u.success(s(`comp:BAIImportArtifactModal.SuccessFullyPulled`,{count:i.length})),r(e,i.map(e=>({revisionId:e.id,version:e.version,artifact:{id:p?.entityId??``,name:p?.name??``}}))))},onError:e=>{u.error(e.message??s(`comp:BAIImportArtifactModal.FailedToPullVersions`))}})},onCancel:e=>{i(e)},okText:s(`comp:BAIImportArtifactModal.Pull`),cancelText:s(`general.button.Cancel`),okButtonProps:{loading:v,disabled:v||n(y)},...o,children:(0,R.jsxs)(_,{direction:`column`,gap:`md`,align:`stretch`,children:[y.length!==h.length&&(0,R.jsx)(ee,{icon:(0,R.jsx)(ae,{title:s(`comp:BAIImportArtifactModal.OnlySCANNEDVersionsCanBePulled`),iconProps:{style:{color:d(`--color-info`)}},style:{marginRight:d(`--spacing-2`)}}),showIcon:!0,title:s(`comp:BAIImportArtifactModal.ExcludedVersions`,{count:h.length-y.length})}),p&&(0,R.jsx)(O,{artifactFrgmt:p}),(0,R.jsx)(se,{columns:te(C),dataSource:x(y),pagination:{showSizeChanger:!1}})]})})})}})))()}var V;function H(){return(H=e((()=>{V=(function(){var e={kind:`Literal`,name:`offset`,value:0},t=[{kind:`Literal`,name:`limit`,value:1},e],n=[{kind:`Literal`,name:`limit`,value:10},e],r={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},i={alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIImportArtifactModalStoriesQuery`,selections:[{alias:null,args:t,concreteType:`ArtifactPage`,kind:`LinkedField`,name:`adminArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIImportArtifactModalArtifactFragment`}],storageKey:null}],storageKey:`adminArtifacts(limit:1,offset:0)`},{alias:null,args:n,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`adminArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIImportArtifactModalArtifactRevisionFragment`}],storageKey:null}],storageKey:`adminArtifactRevisions(limit:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIImportArtifactModalStoriesQuery`,selections:[{alias:null,args:t,concreteType:`ArtifactPage`,kind:`LinkedField`,name:`adminArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`items`,plural:!0,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sourceRegistryType`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactRegistry`,kind:`LinkedField`,name:`registry`,plural:!1,selections:[i,{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null},r],storageKey:null},i],storageKey:null}],storageKey:`adminArtifacts(limit:1,offset:0)`},{alias:null,args:n,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`adminArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sizeBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null}],storageKey:null}],storageKey:`adminArtifactRevisions(limit:10,offset:0)`}]},params:{cacheID:`ceb9e24081bbf7a4c09c94889fe197c4`,id:null,metadata:{},name:`BAIImportArtifactModalStoriesQuery`,operationKind:`query`,text:`query BAIImportArtifactModalStoriesQuery {
  adminArtifacts(offset: 0, limit: 1) {
    items {
      ...BAIImportArtifactModalArtifactFragment
      id
    }
  }
  adminArtifactRevisions(offset: 0, limit: 10) {
    items {
      ...BAIImportArtifactModalArtifactRevisionFragment
      id
    }
  }
}

fragment BAIArtifactDescriptionsFragment on Artifact {
  name
  description
  sourceRegistryType
  registry {
    type
    url
    id
  }
  ...BAIArtifactTypeTokenFragment
}

fragment BAIArtifactTypeTokenFragment on Artifact {
  type
}

fragment BAIImportArtifactModalArtifactFragment on Artifact {
  id
  entityId
  name
  ...BAIArtifactDescriptionsFragment
}

fragment BAIImportArtifactModalArtifactRevisionFragment on ArtifactRevision {
  id
  fieldId
  version
  sizeBytes
  state
  desiredState
}
`}}})(),V.hash=`1b0f6d721e06fc3217966f17a9ba9b55`})))()}var U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{H(),k(),ne(),g(),B(),U=t(),W=v(),S(),G=i(),K={title:`Fragments/BAIImportArtifactModal`,component:z,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIImportArtifactModal** is a modal for importing (pulling) artifact revisions with table view and filtering.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedArtifactFrgmt\` | \`BAIImportArtifactModalArtifactFragment$key \\| null\` | - | GraphQL fragment reference for artifact data |
| \`selectedArtifactRevisionFrgmt\` | \`BAIImportArtifactModalArtifactRevisionFragment$key\` | - | GraphQL fragment reference for artifact revisions (required) |
| \`onOk\` | \`(e: React.MouseEvent, tasks: Array) => void\` | - | Called after successful mutation with task information |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Revision Table**: Shows version and size columns for selected revisions
- **Status Filtering**: Only SCANNED state revisions can be imported
- **Exclusion Alert**: Displays alert when some revisions are excluded from import
- **Artifact Info**: Shows artifact description (name, type, architecture)
- **Mutation Integration**: Uses \`partialBulkImportArtifactRevision\` mutation
- **Success/Error Handling**: Displays success/error messages via Ant Design message component
- **Loading State**: Pull button shows loading state during mutation execution
- **Smart Disabling**: Button disabled when no importable revisions or during execution
- **Task Tracking**: Returns task information in onOk callback for progress tracking

## Usage Pattern
The modal is typically used with artifact revision selection:
1. User selects one or more artifact revisions
2. Clicks "Pull" button
3. Modal shows table of selected revisions with artifact info
4. Revisions without SCANNED state are filtered out with alert
5. On Pull, mutation executes and modal closes on success with task info

For other props, refer to [Ant Design Modal](https://ant.design/components/modal).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedArtifactFrgmt:{control:!1,description:`GraphQL fragment reference for artifact data (can be null)`,table:{type:{summary:`BAIImportArtifactModalArtifactFragment$key | null`}}},selectedArtifactRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revisions`,table:{type:{summary:`BAIImportArtifactModalArtifactRevisionFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after successful mutation completion with task information`,table:{type:{summary:`(e: React.MouseEvent, tasks: { revisionId: string; version: string; artifact: { id: string; name: string } }[]) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,G.jsx)(C,{children:(0,G.jsx)(e,{})})]},q=()=>{let[e,t]=(0,U.useState)(!1),{adminArtifacts:n,adminArtifactRevisions:r}=(0,W.useLazyLoadQuery)(V,{}),i=n?.items?.[0],a=r?.items;return a&&a.length>0&&(0,G.jsxs)(_,{direction:`column`,gap:`md`,children:[(0,G.jsx)(re,{onClick:()=>t(!0),children:`Open Modal`}),(0,G.jsx)(z,{selectedArtifactFrgmt:i??null,selectedArtifactRevisionFrgmt:a,open:e,onOk:()=>{t(!1)},onCancel:()=>t(!1)})]})},J={name:`Basic`,parameters:{docs:{description:{story:`Import multiple artifact revisions with SCANNED state. The modal displays a table with version and size columns.`}}},render:()=>(0,G.jsx)(A,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`pytorch-model`,type:`model`,architecture:`x86_64`,description:`PyTorch deep learning model`,sourceRegistryType:null,registry:{type:`huggingface`,url:`https://huggingface.co`}}),ArtifactRevisionPage:()=>({items:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,sizeBytes:2147483648,state:`SCANNED`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v1.1.0`,sizeBytes:3221225472,state:`SCANNED`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==`,version:`v2.0.0`,sizeBytes:4294967296,state:`SCANNED`,desiredState:null}]}),PartialBulkArtifactRevisionPayload:()=>({successes:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,fieldId:`00000000-0000-4000-8000-000000000002`,version:`v1.0.0`,state:`PULLING`,desiredState:`AVAILABLE`,progress:null}],failed:[]})},children:(0,G.jsx)(q,{})})},Y={name:`WithExcludedRevisions`,parameters:{docs:{description:{story:`Some revisions are excluded from import because they are not in SCANNED state. An alert shows how many are excluded.`}}},render:()=>(0,G.jsx)(A,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`tensorflow-dataset`,type:`dataset`,architecture:`noarch`,description:`TensorFlow training dataset`,sourceRegistryType:null,registry:{type:`huggingface`,url:`https://huggingface.co`}}),ArtifactRevisionPage:()=>({items:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,sizeBytes:1073741824,state:`SCANNED`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v1.1.0`,sizeBytes:2147483648,state:`PULLING`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==`,version:`v2.0.0`,sizeBytes:3221225472,state:`AVAILABLE`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==`,version:`v2.1.0`,sizeBytes:4294967296,state:`SCANNED`,desiredState:null}]}),PartialBulkArtifactRevisionPayload:()=>({successes:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,fieldId:`00000000-0000-4000-8000-000000000002`,version:`v1.0.0`,state:`PULLING`,desiredState:`AVAILABLE`,progress:null}],failed:[]})},children:(0,G.jsx)(q,{})})},X={name:`SingleRevision`,parameters:{docs:{description:{story:`Import a single artifact revision.`}}},render:()=>(0,G.jsx)(A,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`llm-weights`,type:`model`,architecture:`x86_64`,description:`Large language model weights`,sourceRegistryType:null,registry:{type:`huggingface`,url:`https://huggingface.co`}}),ArtifactRevisionPage:()=>({items:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`latest`,sizeBytes:10737418240,state:`SCANNED`,desiredState:null}]}),PartialBulkArtifactRevisionPayload:()=>({successes:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,fieldId:`00000000-0000-4000-8000-000000000002`,version:`v1.0.0`,state:`PULLING`,desiredState:`AVAILABLE`,progress:null}],failed:[]})},children:(0,G.jsx)(q,{})})},Z={name:`AllExcluded`,parameters:{docs:{description:{story:`All revisions are not in SCANNED state, so the Pull button is disabled.`}}},render:()=>(0,G.jsx)(A,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`processing-artifact`,type:`model`,architecture:`aarch64`,description:`Artifact currently being processed`,sourceRegistryType:null,registry:{type:`huggingface`,url:`https://huggingface.co`}}),ArtifactRevisionPage:()=>({items:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,sizeBytes:1073741824,state:`PULLING`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v2.0.0`,sizeBytes:2147483648,state:`AVAILABLE`,desiredState:null}]}),PartialBulkArtifactRevisionPayload:()=>({successes:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,fieldId:`00000000-0000-4000-8000-000000000002`,version:`v1.0.0`,state:`PULLING`,desiredState:`AVAILABLE`,progress:null}],failed:[]})},children:(0,G.jsx)(q,{})})},Q=[`Default`,`WithExcludedRevisions`,`SingleRevision`,`AllExcluded`],J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Import multiple artifact revisions with SCANNED state. The modal displays a table with version and size columns.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
      name: 'pytorch-model',
      type: 'model',
      architecture: 'x86_64',
      description: 'PyTorch deep learning model',
      sourceRegistryType: null,
      registry: {
        type: 'huggingface',
        url: 'https://huggingface.co'
      }
    }),
    ArtifactRevisionPage: () => ({
      items: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        version: 'v1.0.0',
        sizeBytes: 2147483648,
        // 2GB
        state: 'SCANNED',
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
        version: 'v1.1.0',
        sizeBytes: 3221225472,
        // 3GB
        state: 'SCANNED',
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==',
        version: 'v2.0.0',
        sizeBytes: 4294967296,
        // 4GB
        state: 'SCANNED',
        desiredState: null
      }]
    }),
    PartialBulkArtifactRevisionPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        fieldId: '00000000-0000-4000-8000-000000000002',
        version: 'v1.0.0',
        state: 'PULLING',
        desiredState: 'AVAILABLE',
        progress: null
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...J.parameters?.docs?.source},description:{story:`Multiple SCANNED revisions ready to be pulled`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: 'WithExcludedRevisions',
  parameters: {
    docs: {
      description: {
        story: 'Some revisions are excluded from import because they are not in SCANNED state. An alert shows how many are excluded.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
      name: 'tensorflow-dataset',
      type: 'dataset',
      architecture: 'noarch',
      description: 'TensorFlow training dataset',
      sourceRegistryType: null,
      registry: {
        type: 'huggingface',
        url: 'https://huggingface.co'
      }
    }),
    ArtifactRevisionPage: () => ({
      items: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        version: 'v1.0.0',
        sizeBytes: 1073741824,
        state: 'SCANNED',
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
        version: 'v1.1.0',
        sizeBytes: 2147483648,
        state: 'PULLING',
        // Will be excluded
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==',
        version: 'v2.0.0',
        sizeBytes: 3221225472,
        state: 'AVAILABLE',
        // Will be excluded
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==',
        version: 'v2.1.0',
        sizeBytes: 4294967296,
        state: 'SCANNED',
        desiredState: null
      }]
    }),
    PartialBulkArtifactRevisionPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        fieldId: '00000000-0000-4000-8000-000000000002',
        version: 'v1.0.0',
        state: 'PULLING',
        desiredState: 'AVAILABLE',
        progress: null
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`With excluded revisions (non-SCANNED state)`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: 'SingleRevision',
  parameters: {
    docs: {
      description: {
        story: 'Import a single artifact revision.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
      name: 'llm-weights',
      type: 'model',
      architecture: 'x86_64',
      description: 'Large language model weights',
      sourceRegistryType: null,
      registry: {
        type: 'huggingface',
        url: 'https://huggingface.co'
      }
    }),
    ArtifactRevisionPage: () => ({
      items: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        version: 'latest',
        sizeBytes: 10737418240,
        // 10GB
        state: 'SCANNED',
        desiredState: null
      }]
    }),
    PartialBulkArtifactRevisionPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        fieldId: '00000000-0000-4000-8000-000000000002',
        version: 'v1.0.0',
        state: 'PULLING',
        desiredState: 'AVAILABLE',
        progress: null
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Single revision import`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'AllExcluded',
  parameters: {
    docs: {
      description: {
        story: 'All revisions are not in SCANNED state, so the Pull button is disabled.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
      name: 'processing-artifact',
      type: 'model',
      architecture: 'aarch64',
      description: 'Artifact currently being processed',
      sourceRegistryType: null,
      registry: {
        type: 'huggingface',
        url: 'https://huggingface.co'
      }
    }),
    ArtifactRevisionPage: () => ({
      items: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        version: 'v1.0.0',
        sizeBytes: 1073741824,
        state: 'PULLING',
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
        version: 'v2.0.0',
        sizeBytes: 2147483648,
        state: 'AVAILABLE',
        desiredState: null
      }]
    }),
    PartialBulkArtifactRevisionPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        fieldId: '00000000-0000-4000-8000-000000000002',
        version: 'v1.0.0',
        state: 'PULLING',
        desiredState: 'AVAILABLE',
        progress: null
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Z.parameters?.docs?.source},description:{story:`All revisions excluded (no pullable revisions)`,...Z.parameters?.docs?.description}}}})))()}$();export{Z as AllExcluded,J as Default,X as SingleRevision,Y as WithExcludedRevisions,Q as __namedExportsOrder,K as default};