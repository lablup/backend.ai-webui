import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./omit-CntEYmYa.js";import{n as a,t as o}from"./map-CLZMgxwS.js";import{n as s,t as c}from"./includes-DMTgV4pD.js";import{n as l,t as u}from"./isEmpty-SRC6Jtfi.js";import{t as d}from"./jsx-runtime-MKhVqBIO.js";import{n as ee,t as f}from"./useBAIi18n-CR2mSYWP.js";import{t as p}from"./dayjs.min-D7GtMU8l.js";import{t as m}from"./compiler-runtime-DU4U6aph.js";import{n as h,t as g}from"./createLucideIcon-BXqG86fR.js";import{n as _,t as v}from"./BAIArtifactTypeToken-1wj_Qr3C.js";import{n as y,t as b}from"./Text-DIgVxYSn.js";import{c as te,h as ne,m as x,o as re,s as ie}from"./iframe-DwGcfVmE.js";import{n as ae,t as S}from"./BAIFlex-DnaoYTJ1.js";import{t as C}from"./react-relay-CDKBZFrB.js";import{a as oe,o as se,r as ce,s as le}from"./helper-CflGUxlz.js";import{n as ue,t as de}from"./Link-C7tnMPkn.js";import{a as fe,n as pe}from"./chunk-Z7SQORRT-DBmIVriU.js";import{n as me,t as he}from"./BAIButton-rosPxg1S.js";import{n as ge,t as _e}from"./BAILink-BsFKFMyQ.js";import{n as ve,t as ye}from"./BAITable-BCa5F-Mu.js";import{n as be,t as xe}from"./BAIArtifactStatusBadge-CRdiddCX.js";import{i as Se,o as Ce,r as we}from"./artifactHelpers-B_grDP5K.js";import{n as Te,t as Ee}from"./BAIArtifactRevisionDownloadButton-DVEkXUbe.js";import{a as De,i as Oe,n as ke,r as w}from"./storybook-mock-utils-BqLAdkd_.js";import{n as Ae,t as T}from"./RelayResolver-BK8h-MjU.js";var E,D;function O(){return(O=t((()=>{h(),E={name:`ban`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`M4.929 4.929 19.07 19.071`,key:`196cmz`}]]},E.node,D=g(E)})))()}var k,A;function j(){return(j=t((()=>{h(),k={name:`undo`,size:24,node:[[`path`,{d:`M3 7v6h6`,key:`1v2h90`}],[`path`,{d:`M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13`,key:`1r6uu6`}]]},k.node,A=g(k)})))()}var M;function N(){return(N=t((()=>{M=(function(){var e={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},t={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},n={alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null};return{argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIArtifactTableArtifactFragment`,selections:[e,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},t,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`scannedAt`,storageKey:null},n,{alias:null,args:null,kind:`ScalarField`,name:`sourceRegistryType`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactRegistry`,kind:`LinkedField`,name:`registry`,plural:!1,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null}],storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactTypeTokenFragment`},{alias:`latestVersion`,args:[{kind:`Literal`,name:`limit`,value:1},{kind:`Literal`,name:`orderBy`,value:[{version:`DESC`},{updatedAt:`DESC`}]}],concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[e,{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sizeBytes`,storageKey:null},n,{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDownloadButtonFragment`}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"version":"DESC"},{"updatedAt":"DESC"}])`}],type:`Artifact`,abstractKey:null}})(),M.hash=`820366039d1fa6878efb0468b8916a63`})))()}function je(e,t){return(0,R.jsxs)(S,{direction:`column`,align:`start`,wrap:`wrap`,children:[(0,R.jsxs)(S,{gap:`xs`,children:[(0,R.jsx)(_e,{to:`/reservoir/`+t.entityId,style:{},children:e}),(0,R.jsx)(v,{artifactTypeFrgmt:t})]}),t.description&&(0,R.jsx)(b,{color:`secondary`,size:`sm`,display:`block`,children:t.description})]})}function Me(e,t){let n=t.latestVersion?.items[0];return!n||l(n)||!n.sizeBytes?(0,R.jsx)(x,{monospace:!0,children:`N/A`}):(0,R.jsx)(x,{monospace:!0,children:ce(n.sizeBytes,`auto`)?.displayValue})}function Ne(e){return!e||l(e)?(0,R.jsx)(b,{color:`secondary`,children:`N/A`}):(0,R.jsx)(b,{color:`secondary`,children:(0,F.default)(e).fromNow()})}function Pe(e){return!e||l(e)?(0,R.jsx)(b,{color:`secondary`,children:`N/A`}):(0,R.jsx)(b,{color:`secondary`,children:(0,F.default)(e).fromNow()})}function Fe(e,t){return(0,R.jsx)(v,{artifactTypeFrgmt:t})}function Ie(e,t){return t?.registry?(0,R.jsx)(b,{children:`${t.registry.name} (${t.registry.url})`}):`N/A`}function Le(e,t){let n=we(t);return n.name?n.url?(0,R.jsx)(de,{href:n.url,target:`_blank`,rel:`noopener noreferrer`,children:n.name}):(0,R.jsx)(b,{children:n.name}):`-`}function Re(e){return e.id}var P,F,I,L,R,z,B,V;function ze(){return(ze=t((()=>{N(),P=m(),le(),f(),me(),ae(),ge(),ne(),ve(),Te(),be(),_(),Se(),ue(),y(),F=e(p(),1),I=e(te(),1),s(),u(),i(),o(),O(),j(),L=C(),R=d(),F.default.extend(I.default),z=[`name`,`type`,`scannedAt`,`updatedAt`],[...z,...z.map(e=>`-${e}`)],B=e=>c(z,e),V=e=>{"use memo";let t=(0,P.c)(39),n,i,o,s,c,u,d;t[0]===e?(n=t[1],i=t[2],o=t[3],s=t[4],c=t[5],u=t[6],d=t[7]):({artifactFragment:n,onClickPull:c,onClickDelete:s,onClickRestore:u,disableSorter:i,onChangeOrder:o,...d}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=o,t[4]=s,t[5]=c,t[6]=u,t[7]=d);let{t:f}=ee(),p=(0,L.useFragment)(M,n),m,h,g,_;if(t[8]!==i||t[9]!==s||t[10]!==c||t[11]!==u||t[12]!==f){let e;t[17]!==s||t[18]!==u||t[19]!==f?(e=(e,t)=>{let n=t.state;if(n===`READY`)return(0,R.jsx)(he,{title:f(`comp:BAIArtifactTable.Deactivate`),size:`small`,danger:!0,icon:(0,R.jsx)(D,{}),onClick:()=>s(t.id)});if(n===`DELETED`)return(0,R.jsx)(he,{title:f(`comp:BAIArtifactTable.Activate`),size:`small`,icon:(0,R.jsx)(A,{}),onClick:()=>u(t.id)})},t[17]=s,t[18]=u,t[19]=f,t[20]=e):e=t[20];let n;t[21]!==c||t[22]!==f?(n=(e,t)=>{let n=t.latestVersion?.items[0];return!n||l(n)?(0,R.jsx)(x,{monospace:!0,children:`N/A`}):(0,R.jsxs)(S,{gap:`xs`,wrap:`wrap`,align:`center`,children:[(0,R.jsx)(x,{monospace:!0,children:n.version}),(0,R.jsx)(xe,{artifactRevisionFrgmt:n}),Ce(n)?(0,R.jsx)(Ee,{title:f(`comp:BAIArtifactTable.PullLatestVersion`),revisionsFrgmt:[n],disabled:t.state!==`READY`,size:`small`,onClick:()=>c(t.id,n.id)}):null]})},t[21]=c,t[22]=f,t[23]=n):n=t[23];let o=[{title:f(`comp:BAIArtifactRevisionTable.Name`),dataIndex:`name`,key:`name`,sorter:B(`name`),render:je},{title:f(`comp:BAIArtifactTable.Controls`),key:`controls`,render:e},{title:f(`comp:BAIArtifactRevisionTable.LatestVersion`),key:`latest_version`,render:n},{title:f(`comp:BAIArtifactRevisionTable.Size`),key:`size`,sorter:B(`size`),render:Me},{title:f(`comp:BAIArtifactTable.Scanned`),dataIndex:`scannedAt`,key:`scanned_at`,sorter:B(`scannedAt`),render:Ne},{title:f(`comp:BAIArtifactRevisionTable.Updated`),dataIndex:`updatedAt`,key:`updated_at`,sorter:B(`updatedAt`),render:Pe},{title:f(`comp:BAIArtifactDescriptions.Type`),key:`type`,sorter:B(`type`),render:Fe,defaultHidden:!0},{title:f(`comp:BAIArtifactTable.Registry`),dataIndex:`registry.name`,key:`registry.name`,render:Ie,defaultHidden:!0},{title:f(`comp:BAIArtifactTable.Source`),dataIndex:`source.name`,key:`source.name`,render:Le,defaultHidden:!0}];m=ye,t[24]===Symbol.for(`react.memo_cache_sentinel`)?(h={x:`max-content`},t[24]=h):h=t[24],g=Re;let d;t[25]===i?d=t[26]:(d=e=>i?r(e,`sorter`):e,t[25]=i,t[26]=d),_=a(oe(o),d),t[8]=i,t[9]=s,t[10]=c,t[11]=u,t[12]=f,t[13]=m,t[14]=h,t[15]=g,t[16]=_}else m=t[13],h=t[14],g=t[15],_=t[16];let v;t[27]===p?v=t[28]:(v=se(p),t[27]=p,t[28]=v);let y;t[29]===o?y=t[30]:(y=e=>{o?.(e||null)},t[29]=o,t[30]=y);let b;return t[31]!==m||t[32]!==h||t[33]!==g||t[34]!==_||t[35]!==v||t[36]!==y||t[37]!==d?(b=(0,R.jsx)(m,{scroll:h,rowKey:g,columns:_,dataSource:v,onChangeOrder:y,...d}),t[31]=m,t[32]=h,t[33]=g,t[34]=_,t[35]=v,t[36]=y,t[37]=d,t[38]=b):b=t[38],b}})))()}var H;function Be(){return(Be=t((()=>{H=(function(){var e=[{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`offset`,value:0}],t={alias:null,args:null,kind:`ScalarField`,name:`totalCount`,storageKey:null},n={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},r={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},i={alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},a={alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactPage`,kind:`LinkedField`,name:`adminArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactTableArtifactFragment`}],storageKey:null},t],storageKey:`adminArtifacts(limit:100,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactPage`,kind:`LinkedField`,name:`adminArtifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`items`,plural:!0,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},r,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`scannedAt`,storageKey:null},i,{alias:null,args:null,kind:`ScalarField`,name:`sourceRegistryType`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactRegistry`,kind:`LinkedField`,name:`registry`,plural:!1,selections:[r,a,{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null},n],storageKey:null},a,{alias:`latestVersion`,args:[{kind:`Literal`,name:`limit`,value:1},{kind:`Literal`,name:`orderBy`,value:[{version:`DESC`},{updatedAt:`DESC`}]}],concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sizeBytes`,storageKey:null},i,{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactImportProgress`,kind:`LinkedField`,name:`progress`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`downloadedBytes`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"version":"DESC"},{"updatedAt":"DESC"}])`}],storageKey:null},t],storageKey:`adminArtifacts(limit:100,offset:0)`}]},params:{cacheID:`498695b2cd95d01b76d25e949d661371`,id:null,metadata:{},name:`BAIArtifactTableStoriesQuery`,operationKind:`query`,text:`query BAIArtifactTableStoriesQuery {
  adminArtifacts(limit: 100, offset: 0) {
    items {
      ...BAIArtifactTableArtifactFragment
      id
    }
    totalCount
  }
}

fragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {
  state
  desiredState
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

fragment BAIArtifactTableArtifactFragment on Artifact {
  id
  entityId
  name
  description
  updatedAt
  scannedAt
  state
  sourceRegistryType
  registry {
    name
    type
    url
    id
  }
  ...BAIArtifactTypeTokenFragment
  latestVersion: revisions(limit: 1, orderBy: [{version: DESC}, {updatedAt: DESC}]) {
    items {
      id
      version
      sizeBytes
      state
      desiredState
      ...BAIArtifactStatusBadgeFragment
      ...BAIArtifactRevisionDownloadButtonFragment
    }
  }
}

fragment BAIArtifactTypeTokenFragment on Artifact {
  type
}
`}}})(),H.hash=`1d5953406f41b1c7c8a3d2ffa2b494d4`})))()}var U,Ve,W,He,G,K,q,J,Y,X,Z,Q,Ue;function $(){return($=t((()=>{Be(),Ae(),ke(),ie(),ze(),U=n(),Ve=C(),fe(),W=d(),He={title:`Fragments/BAIArtifactTable`,component:V,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:"\n**BAIArtifactTable** is a specialized table component for displaying Backend.AI artifact information with Relay GraphQL integration.\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `artifactFragment` | `BAIArtifactTableArtifactFragment$key` | - | GraphQL fragment reference (required) |\n| `onClickPull` | `(artifactId: string, revisionId: string) => void` | - | Callback when pull button is clicked |\n| `onClickDelete` | `(artifactId: string) => void` | - | Callback when deactivate button is clicked |\n| `onClickRestore` | `(artifactId: string) => void` | - | Callback when activate button is clicked |\n| `order` | `(typeof availableArtifactSorterValues)[number] \\| null` | - | Current sort, e.g. `name` / `-updatedAt` (server-side) |\n| `onChangeOrder` | `(order: (typeof availableArtifactSorterValues)[number] \\| null) => void` | - | Callback when a sortable header is clicked |\n| `disableSorter` | `boolean` | `false` | Strips every column sorter |\n\n## Pre-configured Columns\n- **Name**: Artifact name with type token and description\n- **Controls**: Activate/Deactivate buttons based on artifact availability\n- **Latest Version**: Latest revision version with status badge and pull button\n- **Size**: Latest revision size in human-readable format\n- **Scanned**: Time since last scan (relative time)\n- **Updated**: Time since last update (relative time)\n- **Type**: Artifact type tag (hidden by default; carries the `TYPE` ordering)\n- **Registry**: Registry name and URL (hidden by default)\n- **Source**: Source repository link (hidden by default)\n\nName, Type, Size, Scanned and Updated carry **server-side** sorters: the table is order-controlled, so\n`order` and `onChangeOrder` must be wired together. These stories hold the order in local state, so the\nheader arrows respond, but the mocked resolver does not re-sort the rows — only the real query does.\n\nFor other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).\n        "}}},argTypes:{artifactFragment:{control:!1,description:`GraphQL fragment reference for artifact data`,table:{type:{summary:`BAIArtifactTableArtifactFragment$key`}}},onClickPull:{action:`pull-clicked`,description:`Callback when pull button is clicked`,table:{type:{summary:`(artifactId: string, revisionId: string) => void`}}},onClickDelete:{action:`delete-clicked`,description:`Callback when deactivate button is clicked`,table:{type:{summary:`(artifactId: string) => void`}}},onClickRestore:{action:`restore-clicked`,description:`Callback when activate button is clicked`,table:{type:{summary:`(artifactId: string) => void`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=w[n]||w.en;return(0,W.jsx)(pe,{children:(0,W.jsx)(re,{locale:r,clientPromise:De,anonymousClientFactory:Oe,children:(0,W.jsx)(e,{})})})}]},G=({onClickPull:e,onClickDelete:t,onClickRestore:n,loading:r})=>{let[i,a]=(0,U.useState)(null),{adminArtifacts:o}=(0,Ve.useLazyLoadQuery)(H,{}),s=o?.items??[];return(0,W.jsx)(V,{artifactFragment:s,order:i,onChangeOrder:a,onClickPull:e,onClickDelete:t,onClickRestore:n,loading:r,pagination:{total:o?.totalCount??0,pageSize:10}})},K=(e,t={})=>({id:btoa(`Artifact:artifact-${e}`),name:`artifact-${e}`,description:`Description for artifact ${e}`,updatedAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),scannedAt:new Date(Date.now()-e*12*60*60*1e3).toISOString(),state:`READY`,type:e%3==0?`MODEL`:e%3==1?`PACKAGE`:`IMAGE`,sourceRegistryType:null,registry:{name:`huggingface`,type:`huggingface`,url:`https://huggingface.co`},latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-${e}`),version:`v1.${e}.0`,sizeBytes:(e+1)*1024*1024*100,state:`SCANNED`,desiredState:null,progress:null}]},...t}),q={name:`Basic`,parameters:{docs:{description:{story:`Basic artifact table displaying multiple artifacts with their latest versions and statuses.`}}},render:e=>(0,W.jsx)(T,{mockResolvers:{Query:()=>({adminArtifacts:{items:[K(1,{type:`MODEL`}),K(2,{type:`PACKAGE`}),K(3,{type:`IMAGE`}),K(4,{type:`MODEL`,state:`DELETED`}),K(5,{type:`PACKAGE`,latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-5`),version:`v1.5.0`,sizeBytes:524288e3,state:`PULLING`,desiredState:null,progress:null}]}})],totalCount:5}})},children:(0,W.jsx)(G,{...e})})},J={name:`ActivateDeactivate`,parameters:{docs:{description:{story:`Demonstrates activate and deactivate controls. Click deactivate (ban icon) to mark as deleted, or activate (undo icon) to restore.`}}},render:()=>{let[e,t]=(0,U.useState)(null);return(0,W.jsxs)(`div`,{children:[(0,W.jsxs)(`div`,{style:{marginBottom:16},children:[(0,W.jsx)(`strong`,{children:`Last Action:`}),` `,e||`None`]}),(0,W.jsx)(T,{mockResolvers:{Query:()=>({adminArtifacts:{items:[K(1,{state:`READY`,type:`MODEL`}),K(2,{state:`DELETED`,type:`PACKAGE`}),K(3,{state:`READY`,type:`IMAGE`})],totalCount:3}})},children:(0,W.jsx)(G,{onClickDelete:e=>t(`Deactivate ${e}`),onClickRestore:e=>t(`Activate ${e}`),onClickPull:(e,n)=>t(`Pull ${e}/${n}`)})})]})}},Y={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays artifacts with different revision statuses (SCANNED, PULLING, VERIFYING, FAILED).`}}},render:()=>(0,W.jsx)(T,{mockResolvers:{Query:()=>({adminArtifacts:{items:[K(1,{latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-1`),version:`v1.1.0`,sizeBytes:104857600,state:`SCANNED`,desiredState:null,progress:null}]}}),K(2,{latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-2`),version:`v1.2.0`,sizeBytes:209715200,state:`PULLING`,desiredState:null,progress:null}]}}),K(3,{latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-3`),version:`v1.3.0`,sizeBytes:314572800,state:`VERIFYING`,desiredState:null,progress:null}]}}),K(4,{latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-4`),version:`v1.4.0`,sizeBytes:419430400,state:`FAILED`,desiredState:null,progress:null}]}})],totalCount:4}})},children:(0,W.jsx)(G,{onClickPull:()=>{},onClickDelete:()=>{},onClickRestore:()=>{}})})},X={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the artifact table in a loading state with reduced opacity.`}}},render:()=>(0,W.jsx)(T,{mockResolvers:{Query:()=>({adminArtifacts:{items:[K(1),K(2)],totalCount:2}})},children:(0,W.jsx)(G,{loading:!0,onClickPull:()=>{},onClickDelete:()=>{},onClickRestore:()=>{}})})},Z={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the artifact table when no artifacts are available.`}}},render:()=>(0,W.jsx)(T,{mockResolvers:{Query:()=>({adminArtifacts:{items:[],totalCount:0}})},children:(0,W.jsx)(G,{onClickPull:()=>{},onClickDelete:()=>{},onClickRestore:()=>{}})})},Q={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case combining pull, activate, and deactivate actions.`}}},render:()=>{let[e,t]=(0,U.useState)([]),n=e=>{t(t=>[e,...t].slice(0,5))};return(0,W.jsxs)(`div`,{children:[(0,W.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,W.jsx)(`strong`,{children:`Recent Actions:`}),e.length>0?(0,W.jsx)(`ul`,{style:{margin:`8px 0 0 0`,paddingLeft:20},children:e.map((e,t)=>(0,W.jsx)(`li`,{children:e},t))}):(0,W.jsx)(`div`,{style:{marginTop:8},children:`No actions yet`})]}),(0,W.jsx)(T,{mockResolvers:{Query:()=>({adminArtifacts:{items:[K(1,{type:`MODEL`,state:`READY`}),K(2,{type:`PACKAGE`,state:`DELETED`}),K(3,{type:`IMAGE`,state:`READY`,latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-3`),version:`v2.0.1`,sizeBytes:314572800,state:`SCANNED`,desiredState:null,progress:null}]}}),K(4,{type:`MODEL`,state:`READY`,latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-4`),version:`v3.1.0`,sizeBytes:524288e3,state:`PULLING`,desiredState:null,progress:null}]}})],totalCount:4}})},children:(0,W.jsx)(G,{onClickPull:(e,t)=>n(`Pull: ${e} (revision: ${t})`),onClickDelete:e=>n(`Deactivate: ${e}`),onClickRestore:e=>n(`Activate: ${e}`)})})]})}},Ue=[`Default`,`WithControls`,`DifferentStatuses`,`Loading`,`Empty`,`RealWorldExample`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic artifact table displaying multiple artifacts with their latest versions and statuses.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminArtifacts: {
        items: [generateMockArtifact(1, {
          type: 'MODEL'
        }), generateMockArtifact(2, {
          type: 'PACKAGE'
        }), generateMockArtifact(3, {
          type: 'IMAGE'
        }), generateMockArtifact(4, {
          type: 'MODEL',
          state: 'DELETED'
        }), generateMockArtifact(5, {
          type: 'PACKAGE',
          latestVersion: {
            items: [{
              id: btoa('ArtifactRevision:revision-5'),
              version: 'v1.5.0',
              sizeBytes: 524288000,
              state: 'PULLING',
              desiredState: null,
              progress: null
            }]
          }
        })],
        totalCount: 5
      }
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...q.parameters?.docs?.source},description:{story:`Basic artifact table with mock data showing various artifact types and statuses.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: 'ActivateDeactivate',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates activate and deactivate controls. Click deactivate (ban icon) to mark as deleted, or activate (undo icon) to restore.'
      }
    }
  },
  render: () => {
    const [selectedAction, setSelectedAction] = useState<string | null>(null);
    return <div>
        <div style={{
        marginBottom: 16
      }}>
          <strong>Last Action:</strong> {selectedAction || 'None'}
        </div>
        <RelayResolver mockResolvers={{
        Query: () => ({
          adminArtifacts: {
            items: [generateMockArtifact(1, {
              state: 'READY',
              type: 'MODEL'
            }), generateMockArtifact(2, {
              state: 'DELETED',
              type: 'PACKAGE'
            }), generateMockArtifact(3, {
              state: 'READY',
              type: 'IMAGE'
            })],
            totalCount: 3
          }
        })
      }}>
          <QueryResolver onClickDelete={id => setSelectedAction(\`Deactivate \${id}\`)} onClickRestore={id => setSelectedAction(\`Activate \${id}\`)} onClickPull={(artifactId, revisionId) => setSelectedAction(\`Pull \${artifactId}/\${revisionId}\`)} />
        </RelayResolver>
      </div>;
  }
}`,...J.parameters?.docs?.source},description:{story:`Artifact table with activate/deactivate functionality demonstration.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: 'DifferentStatuses',
  parameters: {
    docs: {
      description: {
        story: 'Displays artifacts with different revision statuses (SCANNED, PULLING, VERIFYING, FAILED).'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminArtifacts: {
        items: [generateMockArtifact(1, {
          latestVersion: {
            items: [{
              id: btoa('ArtifactRevision:revision-1'),
              version: 'v1.1.0',
              sizeBytes: 104857600,
              state: 'SCANNED',
              desiredState: null,
              progress: null
            }]
          }
        }), generateMockArtifact(2, {
          latestVersion: {
            items: [{
              id: btoa('ArtifactRevision:revision-2'),
              version: 'v1.2.0',
              sizeBytes: 209715200,
              state: 'PULLING',
              desiredState: null,
              progress: null
            }]
          }
        }), generateMockArtifact(3, {
          latestVersion: {
            items: [{
              id: btoa('ArtifactRevision:revision-3'),
              version: 'v1.3.0',
              sizeBytes: 314572800,
              state: 'VERIFYING',
              desiredState: null,
              progress: null
            }]
          }
        }), generateMockArtifact(4, {
          latestVersion: {
            items: [{
              id: btoa('ArtifactRevision:revision-4'),
              version: 'v1.4.0',
              sizeBytes: 419430400,
              state: 'FAILED',
              desiredState: null,
              progress: null
            }]
          }
        })],
        totalCount: 4
      }
    })
  }}>
      <QueryResolver onClickPull={() => {}} onClickDelete={() => {}} onClickRestore={() => {}} />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`Artifact table showing different revision statuses.`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: 'LoadingState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the artifact table in a loading state with reduced opacity.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminArtifacts: {
        items: [generateMockArtifact(1), generateMockArtifact(2)],
        totalCount: 2
      }
    })
  }}>
      <QueryResolver loading={true} onClickPull={() => {}} onClickDelete={() => {}} onClickRestore={() => {}} />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Artifact table in loading state.`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the artifact table when no artifacts are available.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      adminArtifacts: {
        items: [],
        totalCount: 0
      }
    })
  }}>
      <QueryResolver onClickPull={() => {}} onClickDelete={() => {}} onClickRestore={() => {}} />
    </RelayResolver>
}`,...Z.parameters?.docs?.source},description:{story:`Artifact table with no artifacts (empty state).`,...Z.parameters?.docs?.description}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  name: 'RealWorldUsage',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates a realistic use case combining pull, activate, and deactivate actions.'
      }
    }
  },
  render: () => {
    const [actions, setActions] = useState<string[]>([]);
    const addAction = (action: string) => {
      setActions(prev => [action, ...prev].slice(0, 5));
    };
    return <div>
        <div style={{
        marginBottom: 16,
        padding: 12,
        background: '#f5f5f5',
        borderRadius: 4
      }}>
          <strong>Recent Actions:</strong>
          {actions.length > 0 ? <ul style={{
          margin: '8px 0 0 0',
          paddingLeft: 20
        }}>
              {actions.map((action, idx) => <li key={idx}>{action}</li>)}
            </ul> : <div style={{
          marginTop: 8
        }}>No actions yet</div>}
        </div>
        <RelayResolver mockResolvers={{
        Query: () => ({
          adminArtifacts: {
            items: [generateMockArtifact(1, {
              type: 'MODEL',
              state: 'READY'
            }), generateMockArtifact(2, {
              type: 'PACKAGE',
              state: 'DELETED'
            }), generateMockArtifact(3, {
              type: 'IMAGE',
              state: 'READY',
              latestVersion: {
                items: [{
                  id: btoa('ArtifactRevision:revision-3'),
                  version: 'v2.0.1',
                  sizeBytes: 314572800,
                  state: 'SCANNED',
                  desiredState: null,
                  progress: null
                }]
              }
            }), generateMockArtifact(4, {
              type: 'MODEL',
              state: 'READY',
              latestVersion: {
                items: [{
                  id: btoa('ArtifactRevision:revision-4'),
                  version: 'v3.1.0',
                  sizeBytes: 524288000,
                  state: 'PULLING',
                  desiredState: null,
                  progress: null
                }]
              }
            })],
            totalCount: 4
          }
        })
      }}>
          <QueryResolver onClickPull={(artifactId, revisionId) => addAction(\`Pull: \${artifactId} (revision: \${revisionId})\`)} onClickDelete={id => addAction(\`Deactivate: \${id}\`)} onClickRestore={id => addAction(\`Activate: \${id}\`)} />
        </RelayResolver>
      </div>;
  }
}`,...Q.parameters?.docs?.source},description:{story:`Real-world example combining multiple features.`,...Q.parameters?.docs?.description}}}})))()}$();export{q as Default,Y as DifferentStatuses,Z as Empty,X as Loading,Q as RealWorldExample,J as WithControls,Ue as __namedExportsOrder,He as default};