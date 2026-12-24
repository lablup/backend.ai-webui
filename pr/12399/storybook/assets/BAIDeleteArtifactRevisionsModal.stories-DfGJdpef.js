import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./isEmpty-SRC6Jtfi.js";import{t as i}from"./compiler-runtime-DU4U6aph.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./useBAIi18n-foYp8TiS.js";import{n as c,t as l}from"./BAIModal-BYpOVCzA.js";import{d as ee,l as u}from"./touchPresentation-D4qcB20E.js";import{C as d,et as f,h as p,m}from"./iframe-BNYlrXXB.js";import{n as h,t as te}from"./BAIAlert-DEXmt3n1.js";import{n as g,t as ne}from"./BAIFlex-Bj0wA43N.js";import{t as _}from"./react-relay-CtM3Uabd.js";import{c as v,o as re,r as y,s as ie}from"./helper-BwwspND3.js";import{a as b,n as x}from"./chunk-Z7SQORRT-4duPzESb.js";import{n as S,t as C}from"./BAIButton-BJNbEv6r.js";import{n as w,t as ae}from"./BAIUnmountAfterClose-8h0yfCxo.js";import{n as T,t as oe}from"./BAIQuestionIconWithTooltip-Dk_AgGJe.js";import{n as E,t as se}from"./BAITable-DsfYev2j.js";import{n as D,t as ce}from"./BAIArtifactDescriptions-D3qycN-c.js";import{n as O,t as k}from"./RelayResolver-DfV6aklG.js";var A;function j(){return(j=e((()=>{A=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`input`}],t=[{kind:`Variable`,name:`input`,variableName:`input`}],n={alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null};return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIDeleteArtifactRevisionsModalCleanupVersionMutation`,selections:[{alias:null,args:t,concreteType:`CleanupArtifactRevisionsPayload`,kind:`LinkedField`,name:`cleanupArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[n],storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}],type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIDeleteArtifactRevisionsModalCleanupVersionMutation`,selections:[{alias:null,args:t,concreteType:`CleanupArtifactRevisionsPayload`,kind:`LinkedField`,name:`cleanupArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}]},params:{cacheID:`03897a25039ccf906a0013edbae95224`,id:null,metadata:{},name:`BAIDeleteArtifactRevisionsModalCleanupVersionMutation`,operationKind:`mutation`,text:`mutation BAIDeleteArtifactRevisionsModalCleanupVersionMutation(
  $input: CleanupArtifactRevisionsInput!
) {
  cleanupArtifactRevisions(input: $input) {
    artifactRevisions {
      edges {
        node {
          status
          id
        }
      }
    }
  }
}
`}}})(),A.hash=`a1b18aa3dacff842d5e39ba15c4e3994`})))()}var M;function N(){return(N=e((()=>{M={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIDeleteArtifactRevisionsModalArtifactFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactDescriptionsFragment`}],type:`Artifact`,abstractKey:null},M.hash=`8eac061158289fcc677ac78d52d22410`})))()}var P;function F(){return(F=e((()=>{P={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIDeleteArtifactRevisionsModalArtifactRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},P.hash=`621b082dd3c1f76c46533833531e4ecd`})))()}function le(e){return e.status!==`PULLING`&&e.status!==`SCANNED`}function ue(e){return(0,R.jsx)(m,{monospace:!0,children:e})}function de(e){return(0,R.jsx)(m,{monospace:!0,children:e?y(e,`auto`)?.displayValue:`N/A`})}function fe(e){return e.fieldId}var I,L,R,z;function B(){return(B=e((()=>{j(),N(),F(),I=i(),d(),v(),s(),h(),g(),c(),T(),p(),w(),E(),D(),u(),r(),L=_(),R=a(),z=e=>{let t=(0,I.c)(80),r,i,a,s,c;t[0]===e?(r=t[1],i=t[2],a=t[3],s=t[4],c=t[5]):({selectedArtifactFrgmt:s,selectedArtifactRevisionFrgmt:c,onOk:a,onCancel:i,...r}=e,t[0]=e,t[1]=r,t[2]=i,t[3]=a,t[4]=s,t[5]=c);let{t:u}=o(),{token:d}=ee(),[p,m]=(0,L.useMutation)(A),h=(0,L.useFragment)(M,s),g=(0,L.useFragment)(P,c),_,v,y,b,x,S,C,w,T,E,D,O,k,j,N,F,z,B;if(t[6]!==p||t[7]!==m||t[8]!==r||t[9]!==i||t[10]!==a||t[11]!==h||t[12]!==g||t[13]!==u||t[14]!==d){let e=g.filter(le),o=[{title:u(`comp:BAIDeleteArtifactModal.Version`),dataIndex:`version`,key:`version`,render:ue,width:`50%`},{title:u(`comp:BAIDeleteArtifactModal.Size`),dataIndex:`size`,key:`size`,render:de}];b=ae,y=l,t[33]===u?F=t[34]:(F=u(`comp:BAIDeleteArtifactModal.RemoveVersions`),t[33]=u,t[34]=F),z=!0,B=t=>{p({variables:{input:{artifactRevisionIds:e.map(fe)}},onCompleted:(e,n)=>{if(n&&n.length>0){n.forEach(e=>{f.error(e.message??u(`comp:BAIDeleteArtifactModal.FailedToRemoveVersions`))});return}let r=e.cleanupArtifactRevisions;r?(f.success(u(`comp:BAIDeleteArtifactModal.SuccessFullyRemoved`,{count:r.artifactRevisions.edges.length})),a(t)):f.error(u(`comp:BAIDeleteArtifactModal.FailedToRemoveVersions`))},onError:e=>{f.error(e.message??u(`comp:BAIDeleteArtifactModal.FailedToRemoveVersions`))}})},t[35]===i?S=t[36]:(S=e=>{i(e)},t[35]=i,t[36]=S),t[37]===u?C=t[38]:(C=u(`general.button.Remove`),t[37]=u,t[38]=C),t[39]===u?w=t[40]:(w=u(`general.button.Cancel`),t[39]=u,t[40]=w);let s=n(e)||m;t[41]!==m||t[42]!==s?(T={danger:!0,loading:m,disabled:s},t[41]=m,t[42]=s,t[43]=T):T=t[43],E=r,v=ne,D=`column`,O=`sm`,k=`stretch`,t[44]!==e||t[45]!==g.length||t[46]!==u||t[47]!==d?(j=e.length===g.length?null:(0,R.jsx)(te,{icon:(0,R.jsx)(oe,{title:u(`comp:BAIDeleteArtifactModal.OnlyVersionsNotInPULLINGOrSCANNED`),iconProps:{style:{color:d(`--color-info`)}},style:{marginRight:d(`--spacing-2`)}}),showIcon:!0,title:u(`comp:BAIDeleteArtifactModal.ExcludedVersions`,{count:g.length-e.length})}),t[44]=e,t[45]=g.length,t[46]=u,t[47]=d,t[48]=j):j=t[48],t[49]===h?N=t[50]:(N=h&&(0,R.jsx)(ce,{artifactFrgmt:h}),t[49]=h,t[50]=N),_=se,x=re(o),t[6]=p,t[7]=m,t[8]=r,t[9]=i,t[10]=a,t[11]=h,t[12]=g,t[13]=u,t[14]=d,t[15]=_,t[16]=v,t[17]=y,t[18]=b,t[19]=x,t[20]=S,t[21]=C,t[22]=w,t[23]=T,t[24]=E,t[25]=D,t[26]=O,t[27]=k,t[28]=j,t[29]=N,t[30]=F,t[31]=z,t[32]=B}else _=t[15],v=t[16],y=t[17],b=t[18],x=t[19],S=t[20],C=t[21],w=t[22],T=t[23],E=t[24],D=t[25],O=t[26],k=t[27],j=t[28],N=t[29],F=t[30],z=t[31],B=t[32];let V;t[51]===g?V=t[52]:(V=ie(g),t[51]=g,t[52]=V);let H;t[53]===Symbol.for(`react.memo_cache_sentinel`)?(H={showSizeChanger:!1},t[53]=H):H=t[53];let U;t[54]!==_||t[55]!==x||t[56]!==V?(U=(0,R.jsx)(_,{columns:x,dataSource:V,pagination:H}),t[54]=_,t[55]=x,t[56]=V,t[57]=U):U=t[57];let W;t[58]!==v||t[59]!==U||t[60]!==D||t[61]!==O||t[62]!==k||t[63]!==j||t[64]!==N?(W=(0,R.jsxs)(v,{direction:D,gap:O,align:k,children:[j,N,U]}),t[58]=v,t[59]=U,t[60]=D,t[61]=O,t[62]=k,t[63]=j,t[64]=N,t[65]=W):W=t[65];let G;t[66]!==y||t[67]!==S||t[68]!==C||t[69]!==w||t[70]!==T||t[71]!==E||t[72]!==W||t[73]!==F||t[74]!==z||t[75]!==B?(G=(0,R.jsx)(y,{title:F,centered:z,onOk:B,onCancel:S,okText:C,cancelText:w,okButtonProps:T,...E,children:W}),t[66]=y,t[67]=S,t[68]=C,t[69]=w,t[70]=T,t[71]=E,t[72]=W,t[73]=F,t[74]=z,t[75]=B,t[76]=G):G=t[76];let K;return t[77]!==b||t[78]!==G?(K=(0,R.jsx)(b,{children:G}),t[77]=b,t[78]=G,t[79]=K):K=t[79],K}})))()}var V;function H(){return(H=e((()=>{V=(function(){var e={kind:`Literal`,name:`offset`,value:0},t=[{kind:`Literal`,name:`first`,value:1},e],n=[{kind:`Literal`,name:`first`,value:10},e],r={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},i={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIDeleteArtifactRevisionsModalStoriesQuery`,selections:[{alias:null,args:t,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIDeleteArtifactRevisionsModalArtifactFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:1,offset:0)`},{alias:null,args:n,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIDeleteArtifactRevisionsModalArtifactRevisionFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifactRevisions(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIDeleteArtifactRevisionsModalStoriesQuery`,selections:[{alias:null,args:t,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[r,i,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,concreteType:`SourceInfo`,kind:`LinkedField`,name:`source`,plural:!1,selections:[i,{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null}],storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifacts(first:1,offset:0)`},{alias:null,args:n,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifactRevisions(first:10,offset:0)`}]},params:{cacheID:`d17d10a95746d621fca6c70d41733383`,id:null,metadata:{},name:`BAIDeleteArtifactRevisionsModalStoriesQuery`,operationKind:`query`,text:`query BAIDeleteArtifactRevisionsModalStoriesQuery {
  artifacts(offset: 0, first: 1) {
    edges {
      node {
        ...BAIDeleteArtifactRevisionsModalArtifactFragment
        id
      }
    }
  }
  artifactRevisions(offset: 0, first: 10) {
    edges {
      node {
        ...BAIDeleteArtifactRevisionsModalArtifactRevisionFragment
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

fragment BAIDeleteArtifactRevisionsModalArtifactFragment on Artifact {
  id
  ...BAIArtifactDescriptionsFragment
}

fragment BAIDeleteArtifactRevisionsModalArtifactRevisionFragment on ArtifactRevision {
  id
  fieldId
  version
  size
  status
}
`}}})(),V.hash=`219164404d6fd8910ca00a4e7fff6816`})))()}function U(e){return e.node}var W,G,K,q,J,Y,X,Z,Q,$,pe;function me(){return(me=e((()=>{H(),W=i(),O(),S(),g(),B(),G=t(),K=_(),b(),q=a(),J={title:`Fragments/BAIDeleteArtifactRevisionsModal`,component:z,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
- **Status Filtering**: Automatically filters out PULLING and SCANNED status revisions
- **Exclusion Alert**: Displays alert when some revisions are excluded from deletion
- **Artifact Info**: Shows artifact description (name, type, architecture)
- **Mutation Integration**: Uses \`cleanupArtifactRevisions\` mutation
- **Success/Error Handling**: Displays success/error messages via Ant Design message component
- **Loading State**: Remove button shows loading state during mutation execution
- **Danger Button**: Remove button is styled as danger (red) to indicate destructive action
- **Smart Disabling**: Button disabled when no deletable revisions or during execution

## Usage Pattern
The modal is typically used with artifact revision selection:
1. User selects one or more artifact revisions
2. Clicks "Remove" button
3. Modal shows table of selected revisions with artifact info
4. Revisions with PULLING or SCANNED status are filtered out with alert
5. On Remove, mutation executes and modal closes on success

For other props, refer to [Ant Design Modal](https://ant.design/components/modal).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedArtifactFrgmt:{control:!1,description:`GraphQL fragment reference for artifact data (can be null)`,table:{type:{summary:`BAIDeleteArtifactRevisionsModalArtifactFragment$key | null`}}},selectedArtifactRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revisions`,table:{type:{summary:`BAIDeleteArtifactRevisionsModalArtifactRevisionFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after successful mutation completion`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,q.jsx)(x,{children:(0,q.jsx)(e,{})})]},Y=()=>{let e=(0,W.c)(7),[t,n]=(0,G.useState)(!1),r;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(r={},e[0]=r):r=e[0];let{artifacts:i,artifactRevisions:a}=(0,K.useLazyLoadQuery)(V,r),o=i?.edges?.[0]?.node,s;e[1]===a?.edges?s=e[2]:(s=a?.edges?.map(U),e[1]=a?.edges,e[2]=s);let c=s,l;return e[3]!==o||e[4]!==t||e[5]!==c?(l=c&&c.length>0&&(0,q.jsxs)(ne,{direction:`column`,gap:`md`,children:[(0,q.jsx)(C,{onClick:()=>n(!0),children:`Open Modal`}),(0,q.jsx)(z,{selectedArtifactFrgmt:o??null,selectedArtifactRevisionFrgmt:c,open:t,onOk:()=>n(!1),onCancel:()=>n(!1)})]}),e[3]=o,e[4]=t,e[5]=c,e[6]=l):l=e[6],l},X={name:`Basic`,parameters:{docs:{description:{story:`Delete multiple artifact revisions. The modal displays a table with version and size columns.`}}},render:()=>(0,q.jsx)(k,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`my-model`,type:`model`,architecture:`x86_64`,description:`A trained machine learning model`,source:{name:`HuggingFace`,url:`https://huggingface.co/my-model`}}),ArtifactRevisionConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,size:`1073741824`,status:`READY`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v1.1.0`,size:`2147483648`,status:`READY`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==`,version:`v2.0.0`,size:`3221225472`,status:`READY`}}]}),CleanupArtifactRevisionsPayload:()=>({artifactRevisions:{edges:[]}})},children:(0,q.jsx)(Y,{})})},Z={name:`WithExcludedRevisions`,parameters:{docs:{description:{story:`Some revisions are excluded from deletion due to PULLING or SCANNED status. An alert shows how many are excluded.`}}},render:()=>(0,q.jsx)(k,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`dataset-train`,type:`dataset`,architecture:`aarch64`,description:`Training dataset for ML model`,source:{name:`S3 Bucket`,url:`https://s3.amazonaws.com/datasets/train`}}),ArtifactRevisionConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,size:`1073741824`,status:`READY`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v1.1.0`,size:`2147483648`,status:`PULLING`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==`,version:`v2.0.0`,size:`3221225472`,status:`SCANNED`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==`,version:`v2.1.0`,size:`4294967296`,status:`READY`}}]}),CleanupArtifactRevisionsPayload:()=>({artifactRevisions:{edges:[]}})},children:(0,q.jsx)(Y,{})})},Q={name:`SingleRevision`,parameters:{docs:{description:{story:`Delete a single artifact revision.`}}},render:()=>(0,q.jsx)(k,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`config-file`,type:`other`,architecture:`noarch`,description:`Configuration file`,source:{name:`Local`,url:``}}),ArtifactRevisionConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`latest`,size:`1024`,status:`READY`}}]}),CleanupArtifactRevisionsPayload:()=>({artifactRevisions:{edges:[]}})},children:(0,q.jsx)(Y,{})})},$={name:`AllExcluded`,parameters:{docs:{description:{story:`All revisions are in PULLING or SCANNED status, so the Remove button is disabled.`}}},render:()=>(0,q.jsx)(k,{mockResolvers:{Artifact:()=>({id:`QXJ0aWZhY3Q6YXJ0aWZhY3QtMQ==`,name:`in-progress-model`,type:`model`,architecture:`x86_64`,description:`Model currently being processed`,source:{name:`GitHub`,url:`https://github.com/org/model`}}),ArtifactRevisionConnection:()=>({edges:[{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==`,version:`v1.0.0`,size:`1073741824`,status:`PULLING`}},{node:{id:`QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==`,version:`v2.0.0`,size:`2147483648`,status:`SCANNED`}}]}),CleanupArtifactRevisionsPayload:()=>({artifactRevisions:{edges:[]}})},children:(0,q.jsx)(Y,{})})},pe=[`Default`,`WithExcludedRevisions`,`SingleRevision`,`AllExcluded`],X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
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
      source: {
        name: 'HuggingFace',
        url: 'https://huggingface.co/my-model'
      }
    }),
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
          version: 'v1.0.0',
          size: '1073741824',
          // 1GB
          status: 'READY'
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMg==',
          version: 'v1.1.0',
          size: '2147483648',
          // 2GB
          status: 'READY'
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMw==',
          version: 'v2.0.0',
          size: '3221225472',
          // 3GB
          status: 'READY'
        }
      }]
    }),
    CleanupArtifactRevisionsPayload: () => ({
      artifactRevisions: {
        edges: []
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Multiple revisions deletion`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'WithExcludedRevisions',
  parameters: {
    docs: {
      description: {
        story: 'Some revisions are excluded from deletion due to PULLING or SCANNED status. An alert shows how many are excluded.'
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
      source: {
        name: 'S3 Bucket',
        url: 'https://s3.amazonaws.com/datasets/train'
      }
    }),
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
          version: 'v1.0.0',
          size: '1073741824',
          status: 'READY'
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
          status: 'SCANNED' // Will be excluded
        }
      }, {
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtNA==',
          version: 'v2.1.0',
          size: '4294967296',
          status: 'READY'
        }
      }]
    }),
    CleanupArtifactRevisionsPayload: () => ({
      artifactRevisions: {
        edges: []
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Z.parameters?.docs?.source},description:{story:`With excluded revisions (PULLING/SCANNED status)`,...Z.parameters?.docs?.description}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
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
      source: {
        name: 'Local',
        url: ''
      }
    }),
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          id: 'QXJ0aWZhY3RSZXZpc2lvbjpyZXYtMQ==',
          version: 'latest',
          size: '1024',
          // 1KB
          status: 'READY'
        }
      }]
    }),
    CleanupArtifactRevisionsPayload: () => ({
      artifactRevisions: {
        edges: []
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Q.parameters?.docs?.source},description:{story:`Single revision deletion`,...Q.parameters?.docs?.description}}},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{
  name: 'AllExcluded',
  parameters: {
    docs: {
      description: {
        story: 'All revisions are in PULLING or SCANNED status, so the Remove button is disabled.'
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
      source: {
        name: 'GitHub',
        url: 'https://github.com/org/model'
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
          status: 'SCANNED'
        }
      }]
    }),
    CleanupArtifactRevisionsPayload: () => ({
      artifactRevisions: {
        edges: []
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...$.parameters?.docs?.source},description:{story:`All revisions excluded (no deletable revisions)`,...$.parameters?.docs?.description}}}})))()}me();export{$ as AllExcluded,X as Default,Q as SingleRevision,Z as WithExcludedRevisions,pe as __namedExportsOrder,J as default};