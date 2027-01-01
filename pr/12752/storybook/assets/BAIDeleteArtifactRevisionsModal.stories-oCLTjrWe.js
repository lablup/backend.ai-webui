import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./isEmpty-SRC6Jtfi.js";import{t as i}from"./jsx-runtime-MKhVqBIO.js";import{n as a,t as o}from"./useBAIi18n-CQvU1gtM.js";import{n as s,t as c}from"./BAIModal-Bt_hWzZ6.js";import{g as l,m as u}from"./interactionModality-DfUZCg1M.js";import{C as d,H as f,h as p,m}from"./iframe-BDl8veDq.js";import{n as h,t as g}from"./BAIAlert-CNdEyG3b.js";import{n as _,t as v}from"./BAIFlex-DnaoYTJ1.js";import{t as y}from"./react-relay-CDKBZFrB.js";import{a as b,h as x,i as ee,r as te}from"./helper-CqK2GEGg.js";import{a as S,n as ne}from"./chunk-Z7SQORRT-DBmIVriU.js";import{n as re,t as ie}from"./BAIButton-Cfrr0JkV.js";import{n as ae,t as C}from"./BAIUnmountAfterClose-C87K2Pew.js";import{n as w,t as oe}from"./BAIQuestionIconWithTooltip-BN98TzvK.js";import{n as se,t as ce}from"./BAITable-BED2RDUI.js";import{a as T,i as E}from"./artifactHelpers-B_grDP5K.js";import{n as D,t as O}from"./BAIArtifactDescriptions-Cxg8bJr8.js";import{n as k,t as A}from"./RelayResolver-BK8h-MjU.js";var j;function M(){return(M=e((()=>{j=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t=[{kind:`Variable`,name:`input`,variableName:`input`}],n={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},r={alias:null,args:null,concreteType:`PartialBulkFailure`,kind:`LinkedField`,name:`failed`,plural:!0,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`message`,storageKey:null}],storageKey:null};return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIDeleteArtifactRevisionsModalCleanupVersionMutation`,selections:[{alias:null,args:t,concreteType:`PartialBulkArtifactRevisionPayload`,kind:`LinkedField`,name:`partialBulkCleanupArtifactRevision`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[n,{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`}],storageKey:null},r],storageKey:null}],type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIDeleteArtifactRevisionsModalCleanupVersionMutation`,selections:[{alias:null,args:t,concreteType:`PartialBulkArtifactRevisionPayload`,kind:`LinkedField`,name:`partialBulkCleanupArtifactRevision`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`successes`,plural:!0,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactImportProgress`,kind:`LinkedField`,name:`progress`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`downloadedBytes`,storageKey:null}],storageKey:null}],storageKey:null},r],storageKey:null}]},params:{cacheID:`d456483d671b1c83dcccd6baead56dd4`,id:null,metadata:{},name:`BAIDeleteArtifactRevisionsModalCleanupVersionMutation`,operationKind:`mutation`,text:`mutation BAIDeleteArtifactRevisionsModalCleanupVersionMutation(
  $input: PartialBulkCleanupArtifactRevisionInput!
) {
  partialBulkCleanupArtifactRevision(input: $input) {
    successes {
      id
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
`}}})(),j.hash=`a14fe78e113da86d38d11575aaee0318`})))()}var N;function P(){return(P=e((()=>{N={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIDeleteArtifactRevisionsModalArtifactFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactDescriptionsFragment`}],type:`Artifact`,abstractKey:null},N.hash=`8eac061158289fcc677ac78d52d22410`})))()}var F;function I(){return(I=e((()=>{F={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIDeleteArtifactRevisionsModalArtifactRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sizeBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},F.hash=`994b9e511e4e44b95e296f0d5c529158`})))()}var L,R,z;function B(){return(B=e((()=>{M(),P(),I(),d(),b(),o(),h(),_(),s(),w(),p(),ae(),se(),D(),E(),u(),r(),L=y(),R=i(),z=({selectedArtifactFrgmt:e,selectedArtifactRevisionFrgmt:t,onOk:r,onCancel:i,...o})=>{let{t:s}=a(),{token:u}=l(),[d,p]=(0,L.useMutation)(j),h=(0,L.useFragment)(N,e),_=(0,L.useFragment)(F,t),y=_.filter(e=>T(e)),b=new Map(_.map(e=>[e.fieldId,e.version])),S=[{title:s(`comp:BAIDeleteArtifactModal.Version`),dataIndex:`version`,key:`version`,render:e=>(0,R.jsx)(m,{monospace:!0,children:e}),width:`50%`},{title:s(`comp:BAIDeleteArtifactModal.Size`),dataIndex:`sizeBytes`,key:`sizeBytes`,render:e=>(0,R.jsx)(m,{monospace:!0,children:e?x(e,`auto`)?.displayValue:`N/A`})}];return(0,R.jsx)(C,{children:(0,R.jsx)(c,{title:s(`comp:BAIDeleteArtifactModal.RemoveVersions`),centered:!0,onOk:e=>{d({variables:{input:{ids:y.map(e=>e.fieldId)}},onCompleted:(t,n)=>{if(n&&n.length>0){n.forEach(e=>{f.error(e.message??s(`comp:BAIDeleteArtifactModal.FailedToRemoveVersions`))});return}let{successes:i,failed:a}=t.partialBulkCleanupArtifactRevision;a.forEach(e=>{f.error(`${b.get(e.id)??e.id}: ${e.message}`)}),i.length>0&&f.success(s(`comp:BAIDeleteArtifactModal.SuccessFullyRemoved`,{count:i.length})),!(a.length>0&&i.length===0)&&r(e)},onError:e=>{f.error(e.message??s(`comp:BAIDeleteArtifactModal.FailedToRemoveVersions`))}})},onCancel:e=>{i(e)},okText:s(`general.button.Remove`),cancelText:s(`general.button.Cancel`),okButtonProps:{danger:!0,loading:p,disabled:n(y)||p},...o,children:(0,R.jsxs)(v,{direction:`column`,gap:`sm`,align:`stretch`,children:[y.length===_.length?null:(0,R.jsx)(g,{icon:(0,R.jsx)(oe,{title:s(`comp:BAIDeleteArtifactModal.OnlyCleanableVersionsCanBeRemoved`),iconProps:{style:{color:u(`--color-info`)}},style:{marginRight:u(`--spacing-2`)}}),showIcon:!0,title:s(`comp:BAIDeleteArtifactModal.ExcludedVersions`,{count:_.length-y.length})}),h&&(0,R.jsx)(O,{artifactFrgmt:h}),(0,R.jsx)(ce,{columns:te(S),dataSource:ee(_),pagination:{showSizeChanger:!1}})]})})})}})))()}var V;function H(){return(H=e((()=>{V=(function(){var e={kind:`Literal`,name:`offset`,value:0},t=[{kind:`Literal`,name:`limit`,value:1},e],n=[{kind:`Literal`,name:`limit`,value:10},e],r={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},i={alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIDeleteArtifactRevisionsModalStoriesQuery`,selections:[{alias:null,args:t,concreteType:`ArtifactPage`,kind:`LinkedField`,name:`adminArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIDeleteArtifactRevisionsModalArtifactFragment`}],storageKey:null}],storageKey:`adminArtifacts(limit:1,offset:0)`},{alias:null,args:n,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`adminArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIDeleteArtifactRevisionsModalArtifactRevisionFragment`}],storageKey:null}],storageKey:`adminArtifactRevisions(limit:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIDeleteArtifactRevisionsModalStoriesQuery`,selections:[{alias:null,args:t,concreteType:`ArtifactPage`,kind:`LinkedField`,name:`adminArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`items`,plural:!0,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sourceRegistryType`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactRegistry`,kind:`LinkedField`,name:`registry`,plural:!1,selections:[i,{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null},r],storageKey:null},i],storageKey:null}],storageKey:`adminArtifacts(limit:1,offset:0)`},{alias:null,args:n,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`adminArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sizeBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null}],storageKey:null}],storageKey:`adminArtifactRevisions(limit:10,offset:0)`}]},params:{cacheID:`753a4338edd71ba38c79aec3c5f8e910`,id:null,metadata:{},name:`BAIDeleteArtifactRevisionsModalStoriesQuery`,operationKind:`query`,text:`query BAIDeleteArtifactRevisionsModalStoriesQuery {
  adminArtifacts(offset: 0, limit: 1) {
    items {
      ...BAIDeleteArtifactRevisionsModalArtifactFragment
      id
    }
  }
  adminArtifactRevisions(offset: 0, limit: 10) {
    items {
      ...BAIDeleteArtifactRevisionsModalArtifactRevisionFragment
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

fragment BAIDeleteArtifactRevisionsModalArtifactFragment on Artifact {
  id
  ...BAIArtifactDescriptionsFragment
}

fragment BAIDeleteArtifactRevisionsModalArtifactRevisionFragment on ArtifactRevision {
  id
  fieldId
  version
  sizeBytes
  state
  desiredState
}
`}}})(),V.hash=`045e08a9fda9dde351392520aed5bb93`})))()}var U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{H(),k(),re(),_(),B(),U=t(),W=y(),S(),G=i(),K={title:`Fragments/BAIDeleteArtifactRevisionsModal`,component:z,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIDeleteArtifactRevisionsModal** is a modal for deleting artifact revisions with table view and filtering.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedArtifactFrgmt\` | \`BAIDeleteArtifactRevisionsModalArtifactFragment$key \\| null\` | - | GraphQL fragment reference for artifact data |
| \`selectedArtifactRevisionFrgmt\` | \`BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$key\` | - | GraphQL fragment reference for artifact revisions (required) |
| \`onOk\` | \`(e: React.MouseEvent) => void\` | - | Called after successful mutation completion (not on button click) |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Revision Table**: Shows version and size columns for selected revisions
- **Status Filtering**: Automatically filters out revisions that cannot be cleaned up (SCANNED, PULLING, VERIFYING, CLEANING)
- **Exclusion Alert**: Displays alert when some revisions are excluded from deletion
- **Artifact Info**: Shows artifact description (name, type, architecture)
- **Mutation Integration**: Uses \`partialBulkCleanupArtifactRevision\` mutation
- **Success/Error Handling**: Displays success/error messages via Ant Design message component
- **Loading State**: Remove button shows loading state during mutation execution
- **Danger Button**: Remove button is styled as danger (red) to indicate destructive action
- **Smart Disabling**: Button disabled when no deletable revisions or during execution

## Usage Pattern
The modal is typically used with artifact revision selection:
1. User selects one or more artifact revisions
2. Clicks "Remove" button
3. Modal shows table of selected revisions with artifact info
4. Revisions that cannot be cleaned up are filtered out with alert
5. On Remove, mutation executes and modal closes on success

For other props, refer to [Ant Design Modal](https://ant.design/components/modal).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedArtifactFrgmt:{control:!1,description:`GraphQL fragment reference for artifact data (can be null)`,table:{type:{summary:`BAIDeleteArtifactRevisionsModalArtifactFragment$key | null`}}},selectedArtifactRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revisions`,table:{type:{summary:`BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after successful mutation completion`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,G.jsx)(ne,{children:(0,G.jsx)(e,{})})]},q=()=>{let[e,t]=(0,U.useState)(!1),{adminArtifacts:n,adminArtifactRevisions:r}=(0,W.useLazyLoadQuery)(V,{}),i=n?.items?.[0],a=r?.items;return a&&a.length>0&&(0,G.jsxs)(v,{direction:`column`,gap:`md`,children:[(0,G.jsx)(ie,{onClick:()=>t(!0),children:`Open Modal`}),(0,G.jsx)(z,{selectedArtifactFrgmt:i??null,selectedArtifactRevisionFrgmt:a,open:e,onOk:()=>t(!1),onCancel:()=>t(!1)})]})},J={name:`Basic`,parameters:{docs:{description:{story:`Delete multiple artifact revisions. The modal displays a table with version and size columns.`}}},render:()=>(0,G.jsx)(A,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model`,type:`model`,architecture:`x86_64`,description:`A trained machine learning model`,sourceRegistryType:null,registry:{type:`huggingface`,url:`https://huggingface.co`}}),ArtifactRevisionPage:()=>({items:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,sizeBytes:1073741824,state:`AVAILABLE`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v1.1.0`,sizeBytes:2147483648,state:`AVAILABLE`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==`,version:`v2.0.0`,sizeBytes:3221225472,state:`AVAILABLE`,desiredState:null}]}),PartialBulkArtifactRevisionPayload:()=>({successes:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,fieldId:`00000000-0000-4000-8000-000000000002`,version:`v1.0.0`,state:`CLEANING`,desiredState:`SCANNED`,progress:null}],failed:[]})},children:(0,G.jsx)(q,{})})},Y={name:`WithExcludedRevisions`,parameters:{docs:{description:{story:`Some revisions are excluded from deletion because of their state. An alert shows how many are excluded.`}}},render:()=>(0,G.jsx)(A,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`dataset-train`,type:`dataset`,architecture:`aarch64`,description:`Training dataset for ML model`,sourceRegistryType:null,registry:{type:`huggingface`,url:`https://huggingface.co`}}),ArtifactRevisionPage:()=>({items:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,sizeBytes:1073741824,state:`AVAILABLE`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v1.1.0`,sizeBytes:2147483648,state:`PULLING`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==`,version:`v2.0.0`,sizeBytes:3221225472,state:`SCANNED`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==`,version:`v2.1.0`,sizeBytes:4294967296,state:`AVAILABLE`,desiredState:null}]}),PartialBulkArtifactRevisionPayload:()=>({successes:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,fieldId:`00000000-0000-4000-8000-000000000002`,version:`v1.0.0`,state:`CLEANING`,desiredState:`SCANNED`,progress:null}],failed:[]})},children:(0,G.jsx)(q,{})})},X={name:`SingleRevision`,parameters:{docs:{description:{story:`Delete a single artifact revision.`}}},render:()=>(0,G.jsx)(A,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`config-file`,type:`other`,architecture:`noarch`,description:`Configuration file`,sourceRegistryType:null,registry:{type:`huggingface`,url:`https://huggingface.co`}}),ArtifactRevisionPage:()=>({items:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`latest`,sizeBytes:1024,state:`AVAILABLE`,desiredState:null}]}),PartialBulkArtifactRevisionPayload:()=>({successes:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,fieldId:`00000000-0000-4000-8000-000000000002`,version:`v1.0.0`,state:`CLEANING`,desiredState:`SCANNED`,progress:null}],failed:[]})},children:(0,G.jsx)(q,{})})},Z={name:`AllExcluded`,parameters:{docs:{description:{story:`All revisions are in a state that cannot be cleaned up, so the Remove button is disabled.`}}},render:()=>(0,G.jsx)(A,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`in-progress-model`,type:`model`,architecture:`x86_64`,description:`Model currently being processed`,sourceRegistryType:null,registry:{type:`huggingface`,url:`https://huggingface.co`}}),ArtifactRevisionPage:()=>({items:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,sizeBytes:1073741824,state:`PULLING`,desiredState:null},{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v2.0.0`,sizeBytes:2147483648,state:`SCANNED`,desiredState:null}]}),PartialBulkArtifactRevisionPayload:()=>({successes:[{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,fieldId:`00000000-0000-4000-8000-000000000002`,version:`v1.0.0`,state:`CLEANING`,desiredState:`SCANNED`,progress:null}],failed:[]})},children:(0,G.jsx)(q,{})})},Q=[`Default`,`WithExcludedRevisions`,`SingleRevision`,`AllExcluded`],J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Delete multiple artifact revisions. The modal displays a table with version and size columns.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
      name: 'my-model',
      type: 'model',
      architecture: 'x86_64',
      description: 'A trained machine learning model',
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
        // 1GB
        state: 'AVAILABLE',
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
        version: 'v1.1.0',
        sizeBytes: 2147483648,
        // 2GB
        state: 'AVAILABLE',
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==',
        version: 'v2.0.0',
        sizeBytes: 3221225472,
        // 3GB
        state: 'AVAILABLE',
        desiredState: null
      }]
    }),
    PartialBulkArtifactRevisionPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        fieldId: '00000000-0000-4000-8000-000000000002',
        version: 'v1.0.0',
        state: 'CLEANING',
        desiredState: 'SCANNED',
        progress: null
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...J.parameters?.docs?.source},description:{story:`Multiple revisions deletion`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: 'WithExcludedRevisions',
  parameters: {
    docs: {
      description: {
        story: 'Some revisions are excluded from deletion because of their state. An alert shows how many are excluded.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
      name: 'dataset-train',
      type: 'dataset',
      architecture: 'aarch64',
      description: 'Training dataset for ML model',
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
        state: 'AVAILABLE',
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
        state: 'SCANNED',
        // Will be excluded
        desiredState: null
      }, {
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==',
        version: 'v2.1.0',
        sizeBytes: 4294967296,
        state: 'AVAILABLE',
        desiredState: null
      }]
    }),
    PartialBulkArtifactRevisionPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        fieldId: '00000000-0000-4000-8000-000000000002',
        version: 'v1.0.0',
        state: 'CLEANING',
        desiredState: 'SCANNED',
        progress: null
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`With excluded revisions (non-removable states)`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: 'SingleRevision',
  parameters: {
    docs: {
      description: {
        story: 'Delete a single artifact revision.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
      name: 'config-file',
      type: 'other',
      architecture: 'noarch',
      description: 'Configuration file',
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
        sizeBytes: 1024,
        // 1KB
        state: 'AVAILABLE',
        desiredState: null
      }]
    }),
    PartialBulkArtifactRevisionPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        fieldId: '00000000-0000-4000-8000-000000000002',
        version: 'v1.0.0',
        state: 'CLEANING',
        desiredState: 'SCANNED',
        progress: null
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Single revision deletion`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'AllExcluded',
  parameters: {
    docs: {
      description: {
        story: 'All revisions are in a state that cannot be cleaned up, so the Remove button is disabled.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      id: 'QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==',
      name: 'in-progress-model',
      type: 'model',
      architecture: 'x86_64',
      description: 'Model currently being processed',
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
        state: 'SCANNED',
        desiredState: null
      }]
    }),
    PartialBulkArtifactRevisionPayload: () => ({
      successes: [{
        id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
        fieldId: '00000000-0000-4000-8000-000000000002',
        version: 'v1.0.0',
        state: 'CLEANING',
        desiredState: 'SCANNED',
        progress: null
      }],
      failed: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Z.parameters?.docs?.source},description:{story:`All revisions excluded (no deletable revisions)`,...Z.parameters?.docs?.description}}}})))()}$();export{Z as AllExcluded,J as Default,X as SingleRevision,Y as WithExcludedRevisions,Q as __namedExportsOrder,K as default};