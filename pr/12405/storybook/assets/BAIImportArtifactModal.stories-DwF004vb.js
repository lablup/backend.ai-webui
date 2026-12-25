import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./isEmpty-SRC6Jtfi.js";import{t as i}from"./compiler-runtime-DU4U6aph.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./useBAIi18n-C0CS344O.js";import{n as c,t as l}from"./BAIModal-rE9rmn2p.js";import{d as ee,l as u}from"./touchPresentation-D4qcB20E.js";import{C as d,S as te,h as f,m as p}from"./iframe-DbXiuxdh.js";import{n as m,t as ne}from"./BAIAlert-c6pmEoyM.js";import{n as h,t as g}from"./BAIFlex-Bj0wA43N.js";import{t as _}from"./react-relay-BQkexfz5.js";import{c as v,o as re,r as y,s as ie}from"./helper-BwwspND3.js";import{a as b,n as x}from"./chunk-Z7SQORRT-4duPzESb.js";import{n as S,t as C}from"./BAIButton-LqwXQJNG.js";import{n as w,t as ae}from"./BAIUnmountAfterClose-8h0yfCxo.js";import{n as T,t as oe}from"./BAIQuestionIconWithTooltip-Ds1Z-O0_.js";import{n as E,t as se}from"./BAITable-BkIa0OLa.js";import{n as D,t as ce}from"./BAIArtifactDescriptions-r_cTzc3Y.js";import{n as O,t as k}from"./RelayResolver-BB7zflQJ.js";var A;function j(){return(j=e((()=>{A={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIImportArtifactModalArtifactFragment`,selections:[{kind:`RequiredField`,field:{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},action:`THROW`},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{kind:`RequiredField`,field:{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},action:`THROW`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactDescriptionsFragment`}],type:`Artifact`,abstractKey:null},A.hash=`0acb4346670ccea65e9b31dd5d1dde6b`})))()}var M;function N(){return(N=e((()=>{M={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIImportArtifactModalArtifactRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},M.hash=`ffe03fd9195e02d00eac623a59a5915e`})))()}var P;function F(){return(F=e((()=>{P=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`connectionIds`},t={defaultValue:null,kind:`LocalArgument`,name:`input`},n=[{kind:`Variable`,name:`input`,variableName:`input`}],r={alias:null,args:null,kind:`ScalarField`,name:`taskId`,storageKey:null},i={alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},a={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},o={alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[a,{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null}],storageKey:null}],storageKey:null};return{fragment:{argumentDefinitions:[e,t],kind:`Fragment`,metadata:null,name:`BAIImportArtifactModalImportArtifactsMutation`,selections:[{alias:null,args:n,concreteType:`ImportArtifactsPayload`,kind:`LinkedField`,name:`importArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionImportTask`,kind:`LinkedField`,name:`tasks`,plural:!0,selections:[r,{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[i],storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[o],storageKey:null}],storageKey:null}],type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[t,e],kind:`Operation`,name:`BAIImportArtifactModalImportArtifactsMutation`,selections:[{alias:null,args:n,concreteType:`ImportArtifactsPayload`,kind:`LinkedField`,name:`importArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionImportTask`,kind:`LinkedField`,name:`tasks`,plural:!0,selections:[r,{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[i,a],storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[o,{alias:null,args:null,filters:null,handle:`appendEdge`,key:``,kind:`LinkedHandle`,name:`edges`,handleArgs:[{kind:`Variable`,name:`connections`,variableName:`connectionIds`}]}],storageKey:null}],storageKey:null}]},params:{cacheID:`7ff02c568f1c337b76719e22a948ac6b`,id:null,metadata:{},name:`BAIImportArtifactModalImportArtifactsMutation`,operationKind:`mutation`,text:`mutation BAIImportArtifactModalImportArtifactsMutation(
  $input: ImportArtifactsInput!
) {
  importArtifacts(input: $input) {
    tasks {
      taskId
      artifactRevision {
        version
        id
      }
    }
    artifactRevisions {
      edges {
        node {
          id
          status
        }
      }
    }
  }
}
`}}})(),P.hash=`7918fb18108ff64999034b77bf975aa9`})))()}function le(e){return e.status===`SCANNED`}function ue(e){return(0,R.jsx)(p,{monospace:!0,children:e})}function de(e){return(0,R.jsx)(p,{monospace:!0,children:e?y(e,`auto`)?.displayValue:`N/A`})}function fe(e){return e.fieldId}function pe(e){return e.taskId!=null}var I,L,R,z;function B(){return(B=e((()=>{j(),N(),F(),I=i(),d(),v(),s(),m(),h(),c(),T(),f(),w(),E(),D(),u(),r(),L=_(),R=a(),z=e=>{let t=(0,I.c)(74),r,i,a,s,c,u;t[0]===e?(r=t[1],i=t[2],a=t[3],s=t[4],c=t[5],u=t[6]):({selectedArtifactFrgmt:c,selectedArtifactRevisionFrgmt:u,onOk:s,onCancel:a,connectionIds:r,...i}=e,t[0]=e,t[1]=r,t[2]=i,t[3]=a,t[4]=s,t[5]=c,t[6]=u);let{t:d}=o(),{message:f}=te.useApp(),{token:p}=ee(),m=(0,L.useFragment)(A,c),h=(0,L.useFragment)(M,u),[_,v]=(0,L.useMutation)(P),y,b,x,S,C,w,T,E,D,O,k,j,N,F,z,B,V,H,U;if(t[7]!==r||t[8]!==_||t[9]!==v||t[10]!==f||t[11]!==i||t[12]!==a||t[13]!==s||t[14]!==m||t[15]!==h||t[16]!==d||t[17]!==p){let e=h.filter(le),o=[{title:d(`comp:BAIImportArtifactModal.Version`),dataIndex:`version`,key:`version`,render:ue,width:`50%`},{title:d(`comp:BAIImportArtifactModal.Size`),dataIndex:`size`,key:`size`,render:de}];S=ae,x=l,t[37]===d?H=t[38]:(H=d(`comp:BAIImportArtifactModal.PullVersion`),t[37]=d,t[38]=H),U=!0,w=t=>{_({variables:{input:{artifactRevisionIds:e.map(fe)},connectionIds:r??[]},onCompleted:(e,n)=>{if(n&&n.length>0){n.forEach(e=>f.error(e.message??d(`comp:BAIImportArtifactModal.FailedToPullVersions`)));return}let r=e.importArtifacts;r?(f.success(d(`comp:BAIImportArtifactModal.SuccessFullyPulled`,{count:r.artifactRevisions.edges.length})),s(t,r.tasks.filter(pe).map(e=>({taskId:e.taskId,version:e.artifactRevision.version,artifact:{id:m?.entityId??``,name:m?.name??``}})))):f.error(d(`comp:BAIImportArtifactModal.FailedToPullVersions`))},onError:e=>{f.error(e.message??d(`comp:BAIImportArtifactModal.FailedToPullVersions`))}})},t[39]===a?T=t[40]:(T=e=>{a(e)},t[39]=a,t[40]=T),t[41]===d?E=t[42]:(E=d(`comp:BAIImportArtifactModal.Pull`),t[41]=d,t[42]=E),t[43]===d?D=t[44]:(D=d(`general.button.Cancel`),t[43]=d,t[44]=D),O={loading:v,disabled:v||n(e)},k=i,b=g,N=`column`,F=`md`,z=`stretch`,B=e.length!==h.length&&(0,R.jsx)(ne,{icon:(0,R.jsx)(oe,{title:d(`comp:BAIImportArtifactModal.OnlySCANNEDVersionsCanBePulled`),iconProps:{style:{color:p(`--color-info`)}},style:{marginRight:p(`--spacing-2`)}}),showIcon:!0,title:d(`comp:BAIImportArtifactModal.ExcludedVersions`,{count:h.length-e.length})}),t[45]===m?V=t[46]:(V=m&&(0,R.jsx)(ce,{artifactFrgmt:m}),t[45]=m,t[46]=V),y=se,C=re(o),j=ie(e),t[7]=r,t[8]=_,t[9]=v,t[10]=f,t[11]=i,t[12]=a,t[13]=s,t[14]=m,t[15]=h,t[16]=d,t[17]=p,t[18]=y,t[19]=b,t[20]=x,t[21]=S,t[22]=C,t[23]=w,t[24]=T,t[25]=E,t[26]=D,t[27]=O,t[28]=k,t[29]=j,t[30]=N,t[31]=F,t[32]=z,t[33]=B,t[34]=V,t[35]=H,t[36]=U}else y=t[18],b=t[19],x=t[20],S=t[21],C=t[22],w=t[23],T=t[24],E=t[25],D=t[26],O=t[27],k=t[28],j=t[29],N=t[30],F=t[31],z=t[32],B=t[33],V=t[34],H=t[35],U=t[36];let W;t[47]===Symbol.for(`react.memo_cache_sentinel`)?(W={showSizeChanger:!1},t[47]=W):W=t[47];let G;t[48]!==y||t[49]!==C||t[50]!==j?(G=(0,R.jsx)(y,{columns:C,dataSource:j,pagination:W}),t[48]=y,t[49]=C,t[50]=j,t[51]=G):G=t[51];let K;t[52]!==b||t[53]!==G||t[54]!==N||t[55]!==F||t[56]!==z||t[57]!==B||t[58]!==V?(K=(0,R.jsxs)(b,{direction:N,gap:F,align:z,children:[B,V,G]}),t[52]=b,t[53]=G,t[54]=N,t[55]=F,t[56]=z,t[57]=B,t[58]=V,t[59]=K):K=t[59];let q;t[60]!==x||t[61]!==w||t[62]!==T||t[63]!==E||t[64]!==D||t[65]!==O||t[66]!==k||t[67]!==K||t[68]!==H||t[69]!==U?(q=(0,R.jsx)(x,{title:H,centered:U,onOk:w,onCancel:T,okText:E,cancelText:D,okButtonProps:O,...k,children:K}),t[60]=x,t[61]=w,t[62]=T,t[63]=E,t[64]=D,t[65]=O,t[66]=k,t[67]=K,t[68]=H,t[69]=U,t[70]=q):q=t[70];let J;return t[71]!==S||t[72]!==q?(J=(0,R.jsx)(S,{children:q}),t[71]=S,t[72]=q,t[73]=J):J=t[73],J}})))()}var V;function H(){return(H=e((()=>{V=(function(){var e={kind:`Literal`,name:`offset`,value:0},t=[{kind:`Literal`,name:`first`,value:1},e],n=[{kind:`Literal`,name:`first`,value:10},e],r={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},i={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIImportArtifactModalStoriesQuery`,selections:[{alias:null,args:t,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIImportArtifactModalArtifactFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:1,offset:0)`},{alias:null,args:n,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIImportArtifactModalArtifactRevisionFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifactRevisions(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIImportArtifactModalStoriesQuery`,selections:[{alias:null,args:t,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},i,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,concreteType:`SourceInfo`,kind:`LinkedField`,name:`source`,plural:!1,selections:[i,{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null}],storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:1,offset:0)`},{alias:null,args:n,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifactRevisions(first:10,offset:0)`}]},params:{cacheID:`e2b3f70afea0f5dae44f15a93d48db98`,id:null,metadata:{},name:`BAIImportArtifactModalStoriesQuery`,operationKind:`query`,text:`query BAIImportArtifactModalStoriesQuery {
  artifacts(offset: 0, first: 1) {
    edges {
      node {
        ...BAIImportArtifactModalArtifactFragment
        id
      }
    }
  }
  artifactRevisions(offset: 0, first: 10) {
    edges {
      node {
        ...BAIImportArtifactModalArtifactRevisionFragment
        id
      }
    }
  }
}

fragment BAIArtifactDescriptionsFragment on Artifact {
  name
  description
  source {
    name
    url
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
  size
  status
}
`}}})(),V.hash=`394fcfbbf5961a2e6360c1529efe1be7`})))()}function U(e){return e.node}var W,G,K,q,J,Y,X,Z,Q,$,me;function he(){return(he=e((()=>{H(),W=i(),O(),S(),h(),B(),G=t(),K=_(),b(),q=a(),J={title:`Fragments/BAIImportArtifactModal`,component:z,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIImportArtifactModal** is a modal for importing (pulling) artifact revisions with table view and filtering.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedArtifactFrgmt\` | \`BAIImportArtifactModalArtifactFragment$key \\| null\` | - | GraphQL fragment reference for artifact data |
| \`selectedArtifactRevisionFrgmt\` | \`BAIImportArtifactModalArtifactRevisionFragment$key\` | - | GraphQL fragment reference for artifact revisions (required) |
| \`onOk\` | \`(e: React.MouseEvent, tasks: Array) => void\` | - | Called after successful mutation with task information |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |
| \`connectionIds\` | \`string[]\` | - | Optional Relay connection IDs for cache updates |

## Features
- **Revision Table**: Shows version and size columns for selected revisions
- **Status Filtering**: Only SCANNED status revisions can be imported
- **Exclusion Alert**: Displays alert when some revisions are excluded from import
- **Artifact Info**: Shows artifact description (name, type, architecture)
- **Mutation Integration**: Uses \`importArtifacts\` mutation
- **Success/Error Handling**: Displays success/error messages via Ant Design message component
- **Loading State**: Pull button shows loading state during mutation execution
- **Smart Disabling**: Button disabled when no importable revisions or during execution
- **Task Tracking**: Returns task information in onOk callback for progress tracking

## Usage Pattern
The modal is typically used with artifact revision selection:
1. User selects one or more artifact revisions
2. Clicks "Pull" button
3. Modal shows table of selected revisions with artifact info
4. Revisions without SCANNED status are filtered out with alert
5. On Pull, mutation executes and modal closes on success with task info

For other props, refer to [Ant Design Modal](https://ant.design/components/modal).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedArtifactFrgmt:{control:!1,description:`GraphQL fragment reference for artifact data (can be null)`,table:{type:{summary:`BAIImportArtifactModalArtifactFragment$key | null`}}},selectedArtifactRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revisions`,table:{type:{summary:`BAIImportArtifactModalArtifactRevisionFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after successful mutation completion with task information`,table:{type:{summary:`(e: React.MouseEvent, tasks: { taskId: string; version: string; artifact: { id: string; name: string } }[]) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},connectionIds:{control:!1,description:`Optional Relay connection IDs for cache updates`,table:{type:{summary:`string[]`}}}},decorators:[e=>(0,q.jsx)(x,{children:(0,q.jsx)(e,{})})]},Y=()=>{let e=(0,W.c)(7),[t,n]=(0,G.useState)(!1),r;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(r={},e[0]=r):r=e[0];let{artifacts:i,artifactRevisions:a}=(0,K.useLazyLoadQuery)(V,r),o=i?.edges?.[0]?.node,s;e[1]===a?.edges?s=e[2]:(s=a?.edges?.map(U),e[1]=a?.edges,e[2]=s);let c=s,l;return e[3]!==o||e[4]!==t||e[5]!==c?(l=c&&c.length>0&&(0,q.jsxs)(g,{direction:`column`,gap:`md`,children:[(0,q.jsx)(C,{onClick:()=>n(!0),children:`Open Modal`}),(0,q.jsx)(z,{selectedArtifactFrgmt:o??null,selectedArtifactRevisionFrgmt:c,open:t,onOk:()=>{n(!1)},onCancel:()=>n(!1)})]}),e[3]=o,e[4]=t,e[5]=c,e[6]=l):l=e[6],l},X={name:`Basic`,parameters:{docs:{description:{story:`Import multiple artifact revisions with SCANNED status. The modal displays a table with version and size columns.`}}},render:()=>(0,q.jsx)(k,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`pytorch-model`,type:`model`,architecture:`x86_64`,description:`PyTorch deep learning model`,source:{name:`HuggingFace Hub`,url:`https://huggingface.co/pytorch/model`}}),ArtifactRevisionConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,size:`2147483648`,status:`SCANNED`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v1.1.0`,size:`3221225472`,status:`SCANNED`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==`,version:`v2.0.0`,size:`4294967296`,status:`SCANNED`}}]}),ImportArtifactsPayload:()=>({tasks:[{taskId:`task-1`,artifactRevision:{version:`v1.0.0`}}]})},children:(0,q.jsx)(Y,{})})},Z={name:`WithExcludedRevisions`,parameters:{docs:{description:{story:`Some revisions are excluded from import because they are not in SCANNED status. An alert shows how many are excluded.`}}},render:()=>(0,q.jsx)(k,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`tensorflow-dataset`,type:`dataset`,architecture:`noarch`,description:`TensorFlow training dataset`,source:{name:`Google Cloud Storage`,url:`https://storage.googleapis.com/datasets/tf`}}),ArtifactRevisionConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,size:`1073741824`,status:`SCANNED`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v1.1.0`,size:`2147483648`,status:`PULLING`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==`,version:`v2.0.0`,size:`3221225472`,status:`READY`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==`,version:`v2.1.0`,size:`4294967296`,status:`SCANNED`}}]}),ImportArtifactsPayload:()=>({tasks:[{taskId:`task-1`,artifactRevision:{version:`v1.0.0`}}]})},children:(0,q.jsx)(Y,{})})},Q={name:`SingleRevision`,parameters:{docs:{description:{story:`Import a single artifact revision.`}}},render:()=>(0,q.jsx)(k,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`llm-weights`,type:`model`,architecture:`x86_64`,description:`Large language model weights`,source:{name:`HuggingFace`,url:`https://huggingface.co/llm/weights`}}),ArtifactRevisionConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`latest`,size:`10737418240`,status:`SCANNED`}}]}),ImportArtifactsPayload:()=>({tasks:[{taskId:`task-1`,artifactRevision:{version:`latest`}}]})},children:(0,q.jsx)(Y,{})})},$={name:`AllExcluded`,parameters:{docs:{description:{story:`All revisions are not in SCANNED status, so the Pull button is disabled.`}}},render:()=>(0,q.jsx)(k,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`processing-artifact`,type:`model`,architecture:`aarch64`,description:`Artifact currently being processed`,source:{name:`Internal Registry`,url:`https://registry.internal/artifacts`}}),ArtifactRevisionConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,size:`1073741824`,status:`PULLING`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v2.0.0`,size:`2147483648`,status:`READY`}}]}),ImportArtifactsPayload:()=>({tasks:[]})},children:(0,q.jsx)(Y,{})})},me=[`Default`,`WithExcludedRevisions`,`SingleRevision`,`AllExcluded`],X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Import multiple artifact revisions with SCANNED status. The modal displays a table with version and size columns.'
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
      source: {
        name: 'HuggingFace Hub',
        url: 'https://huggingface.co/pytorch/model'
      }
    }),
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
          version: 'v1.0.0',
          size: '2147483648',
          // 2GB
          status: 'SCANNED'
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
          version: 'v1.1.0',
          size: '3221225472',
          // 3GB
          status: 'SCANNED'
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==',
          version: 'v2.0.0',
          size: '4294967296',
          // 4GB
          status: 'SCANNED'
        }
      }]
    }),
    ImportArtifactsPayload: () => ({
      tasks: [{
        taskId: 'task-1',
        artifactRevision: {
          version: 'v1.0.0'
        }
      }]
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Multiple SCANNED revisions ready to be pulled`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'WithExcludedRevisions',
  parameters: {
    docs: {
      description: {
        story: 'Some revisions are excluded from import because they are not in SCANNED status. An alert shows how many are excluded.'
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
      source: {
        name: 'Google Cloud Storage',
        url: 'https://storage.googleapis.com/datasets/tf'
      }
    }),
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
          version: 'v1.0.0',
          size: '1073741824',
          status: 'SCANNED'
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
          version: 'v1.1.0',
          size: '2147483648',
          status: 'PULLING' // Will be excluded
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==',
          version: 'v2.0.0',
          size: '3221225472',
          status: 'READY' // Will be excluded
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==',
          version: 'v2.1.0',
          size: '4294967296',
          status: 'SCANNED'
        }
      }]
    }),
    ImportArtifactsPayload: () => ({
      tasks: [{
        taskId: 'task-1',
        artifactRevision: {
          version: 'v1.0.0'
        }
      }]
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Z.parameters?.docs?.source},description:{story:`With excluded revisions (non-SCANNED status)`,...Z.parameters?.docs?.description}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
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
      source: {
        name: 'HuggingFace',
        url: 'https://huggingface.co/llm/weights'
      }
    }),
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
          version: 'latest',
          size: '10737418240',
          // 10GB
          status: 'SCANNED'
        }
      }]
    }),
    ImportArtifactsPayload: () => ({
      tasks: [{
        taskId: 'task-1',
        artifactRevision: {
          version: 'latest'
        }
      }]
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Q.parameters?.docs?.source},description:{story:`Single revision import`,...Q.parameters?.docs?.description}}},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{
  name: 'AllExcluded',
  parameters: {
    docs: {
      description: {
        story: 'All revisions are not in SCANNED status, so the Pull button is disabled.'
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
      source: {
        name: 'Internal Registry',
        url: 'https://registry.internal/artifacts'
      }
    }),
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
          version: 'v1.0.0',
          size: '1073741824',
          status: 'PULLING'
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
          version: 'v2.0.0',
          size: '2147483648',
          status: 'READY'
        }
      }]
    }),
    ImportArtifactsPayload: () => ({
      tasks: []
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...$.parameters?.docs?.source},description:{story:`All revisions excluded (no pullable revisions)`,...$.parameters?.docs?.description}}}})))()}he();export{$ as AllExcluded,X as Default,Q as SingleRevision,Z as WithExcludedRevisions,me as __namedExportsOrder,J as default};