import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./omit-CntEYmYa.js";import{n as a,t as o}from"./map-BiKmjJiP.js";import{n as s,t as c}from"./includes-DMTgV4pD.js";import{n as l,t as u}from"./isEmpty-SRC6Jtfi.js";import{t as d}from"./compiler-runtime-DU4U6aph.js";import{t as f}from"./jsx-runtime-MKhVqBIO.js";import{n as p,t as m}from"./useBAIi18n-C0CS344O.js";import{t as h}from"./dayjs.min-D7GtMU8l.js";import{n as g,t as _}from"./createLucideIcon-BXqG86fR.js";import{n as v,t as ee}from"./ban-rjBe89Oj.js";import{n as y,t as b}from"./BAIArtifactTypeToken-2Ue2FNzz.js";import{n as x,t as S}from"./Text-BYGohqEv.js";import{c as te,h as ne,m as C,o as re,s as ie}from"./iframe-CJ93OSrO.js";import{n as ae,t as w}from"./BAIFlex-Bj0wA43N.js";import{t as oe}from"./react-relay-BQkexfz5.js";import{c as se,o as ce,r as le,s as ue}from"./helper-BwwspND3.js";import{n as de,t as fe}from"./Link-DhweVFHf.js";import{a as pe,n as me}from"./chunk-Z7SQORRT-4duPzESb.js";import{n as he,t as T}from"./BAIButton-DUteR0cP.js";import{n as ge,t as _e}from"./BAILink-DCWwpV9k.js";import{n as ve,t as ye}from"./BAITable-BD7iAa3M.js";import{n as be,t as xe}from"./BAIArtifactStatusBadge-DFr4wRXv.js";import{n as Se,t as Ce}from"./BAIArtifactRevisionDownloadButton-3tHpNIO7.js";import{a as we,i as Te,n as Ee,r as E}from"./storybook-mock-utils-BqLAdkd_.js";import{n as De,t as D}from"./RelayResolver-BB7zflQJ.js";var O,k;function A(){return(A=t((()=>{g(),O={name:`undo`,size:24,node:[[`path`,{d:`M3 7v6h6`,key:`1v2h90`}],[`path`,{d:`M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13`,key:`1r6uu6`}]]},O.node,k=_(O)})))()}var j;function M(){return(M=t((()=>{j=(function(){var e={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},t={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},n=[t,{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null}];return{argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIArtifactTableArtifactFragment`,selections:[e,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},t,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`scannedAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`availability`,storageKey:null},{alias:null,args:null,concreteType:`SourceInfo`,kind:`LinkedField`,name:`registry`,plural:!1,selections:n,storageKey:null},{alias:null,args:null,concreteType:`SourceInfo`,kind:`LinkedField`,name:`source`,plural:!1,selections:n,storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactTypeTokenFragment`},{alias:`latestVersion`,args:[{kind:`Literal`,name:`limit`,value:1},{kind:`Literal`,name:`orderBy`,value:[{direction:`DESC`,field:`VERSION`},{direction:`DESC`,field:`UPDATED_AT`}]}],concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[e,{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDownloadButtonFragment`}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"direction":"DESC","field":"VERSION"},{"direction":"DESC","field":"UPDATED_AT"}])`}],type:`Artifact`,abstractKey:null}})(),j.hash=`99d9088d9d3951f760b1f65d41b319f9`})))()}function Oe(e,t){return(0,L.jsxs)(w,{direction:`column`,align:`start`,wrap:`wrap`,children:[(0,L.jsxs)(w,{gap:`xs`,children:[(0,L.jsx)(_e,{to:`/reservoir/`+t.entityId,style:{},children:e}),(0,L.jsx)(b,{artifactTypeFrgmt:t})]}),t.description&&(0,L.jsx)(S,{color:`secondary`,size:`sm`,display:`block`,children:t.description})]})}function ke(e,t){let n=t.latestVersion?.edges[0]?.node;return!n||l(n)||!n.size?(0,L.jsx)(C,{monospace:!0,children:`N/A`}):(0,L.jsx)(C,{monospace:!0,children:le(n.size,`auto`)?.displayValue})}function Ae(e){return!e||l(e)?(0,L.jsx)(S,{color:`secondary`,children:`N/A`}):(0,L.jsx)(S,{color:`secondary`,children:(0,P.default)(e).fromNow()})}function je(e){return!e||l(e)?(0,L.jsx)(S,{color:`secondary`,children:`N/A`}):(0,L.jsx)(S,{color:`secondary`,children:(0,P.default)(e).fromNow()})}function Me(e,t){return(0,L.jsx)(b,{artifactTypeFrgmt:t})}function Ne(e,t){return t?.source?(0,L.jsx)(S,{children:t?.registry?`${t.registry.name} (${t.registry.url})`:`N/A`}):`-`}function Pe(e,t){return t?.source?(0,L.jsx)(fe,{href:t.source.url??``,target:`_blank`,rel:`noopener noreferrer`,children:t.source.name||`N/A`}):`-`}function Fe(e){return e.id}var N,P,F,I,L,R,z,B;function V(){return(V=t((()=>{M(),N=d(),se(),m(),he(),ae(),ge(),ne(),ve(),Se(),be(),y(),de(),x(),P=e(h(),1),F=e(te(),1),s(),u(),i(),o(),v(),A(),I=oe(),L=f(),P.default.extend(F.default),R=[`name`,`type`,`scannedAt`,`updatedAt`],[...R,...R.map(e=>`-${e}`)],z=e=>c(R,e),B=e=>{let t=(0,N.c)(39),n,i,o,s,c,u,d;t[0]===e?(n=t[1],i=t[2],o=t[3],s=t[4],c=t[5],u=t[6],d=t[7]):({artifactFragment:n,onClickPull:c,onClickDelete:s,onClickRestore:u,disableSorter:i,onChangeOrder:o,...d}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=o,t[4]=s,t[5]=c,t[6]=u,t[7]=d);let{t:f}=p(),m=(0,I.useFragment)(j,n),h,g,_,v;if(t[8]!==i||t[9]!==s||t[10]!==c||t[11]!==u||t[12]!==f){let e;t[17]!==s||t[18]!==u||t[19]!==f?(e=(e,t)=>{let n=t.availability;if(n===`ALIVE`)return(0,L.jsx)(T,{title:f(`comp:BAIArtifactTable.Deactivate`),size:`small`,danger:!0,icon:(0,L.jsx)(ee,{}),onClick:()=>s(t.id)});if(n===`DELETED`)return(0,L.jsx)(T,{title:f(`comp:BAIArtifactTable.Activate`),size:`small`,icon:(0,L.jsx)(k,{}),onClick:()=>u(t.id)})},t[17]=s,t[18]=u,t[19]=f,t[20]=e):e=t[20];let n;t[21]!==c||t[22]!==f?(n=(e,t)=>{let n=t.latestVersion?.edges[0]?.node;return!n||l(n)?(0,L.jsx)(C,{monospace:!0,children:`N/A`}):(0,L.jsxs)(w,{gap:`xs`,wrap:`wrap`,align:`center`,children:[(0,L.jsx)(C,{monospace:!0,children:n.version}),(0,L.jsx)(xe,{artifactRevisionFrgmt:n}),n.status===`SCANNED`?(0,L.jsx)(Ce,{title:f(`comp:BAIArtifactTable.PullLatestVersion`),revisionsFrgmt:[n],disabled:t.availability!==`ALIVE`,size:`small`,onClick:()=>c(t.id,n.id)}):null]})},t[21]=c,t[22]=f,t[23]=n):n=t[23];let o=[{title:f(`comp:BAIArtifactRevisionTable.Name`),dataIndex:`name`,key:`name`,sorter:z(`name`),render:Oe},{title:f(`comp:BAIArtifactTable.Controls`),key:`controls`,render:e},{title:f(`comp:BAIArtifactRevisionTable.LatestVersion`),key:`latest_version`,render:n},{title:f(`comp:BAIArtifactRevisionTable.Size`),key:`size`,sorter:z(`size`),render:ke},{title:f(`comp:BAIArtifactTable.Scanned`),dataIndex:`scannedAt`,key:`scanned_at`,sorter:z(`scannedAt`),render:Ae},{title:f(`comp:BAIArtifactRevisionTable.Updated`),dataIndex:`updatedAt`,key:`updated_at`,sorter:z(`updatedAt`),render:je},{title:f(`comp:BAIArtifactDescriptions.Type`),key:`type`,sorter:z(`type`),render:Me,defaultHidden:!0},{title:f(`comp:BAIArtifactTable.Registry`),dataIndex:`registry.name`,key:`registry.name`,render:Ne,defaultHidden:!0},{title:f(`comp:BAIArtifactTable.Source`),dataIndex:`source.name`,key:`source.name`,render:Pe,defaultHidden:!0}];h=ye,t[24]===Symbol.for(`react.memo_cache_sentinel`)?(g={x:`max-content`},t[24]=g):g=t[24],_=Fe;let d;t[25]===i?d=t[26]:(d=e=>i?r(e,`sorter`):e,t[25]=i,t[26]=d),v=a(ce(o),d),t[8]=i,t[9]=s,t[10]=c,t[11]=u,t[12]=f,t[13]=h,t[14]=g,t[15]=_,t[16]=v}else h=t[13],g=t[14],_=t[15],v=t[16];let y;t[27]===m?y=t[28]:(y=ue(m),t[27]=m,t[28]=y);let b;t[29]===o?b=t[30]:(b=e=>{o?.(e||null)},t[29]=o,t[30]=b);let x;return t[31]!==h||t[32]!==g||t[33]!==_||t[34]!==v||t[35]!==y||t[36]!==b||t[37]!==d?(x=(0,L.jsx)(h,{scroll:g,rowKey:_,columns:v,dataSource:y,onChangeOrder:b,...d}),t[31]=h,t[32]=g,t[33]=_,t[34]=v,t[35]=y,t[36]=b,t[37]=d,t[38]=x):x=t[38],x}})))()}var H;function Ie(){return(Ie=t((()=>{H=(function(){var e=[{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`offset`,value:0}],t={alias:null,args:null,kind:`ScalarField`,name:`count`,storageKey:null},n={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},r={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},i=[r,{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactTableArtifactFragment`}],storageKey:null}],storageKey:null},t],storageKey:`artifacts(limit:100,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactConnection`,kind:`LinkedField`,name:`artifacts`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`Artifact`,kind:`LinkedField`,name:`node`,plural:!1,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},r,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`scannedAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`availability`,storageKey:null},{alias:null,args:null,concreteType:`SourceInfo`,kind:`LinkedField`,name:`registry`,plural:!1,selections:i,storageKey:null},{alias:null,args:null,concreteType:`SourceInfo`,kind:`LinkedField`,name:`source`,plural:!1,selections:i,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null},{alias:`latestVersion`,args:[{kind:`Literal`,name:`limit`,value:1},{kind:`Literal`,name:`orderBy`,value:[{direction:`DESC`,field:`VERSION`},{direction:`DESC`,field:`UPDATED_AT`}]}],concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[n,{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"direction":"DESC","field":"VERSION"},{"direction":"DESC","field":"UPDATED_AT"}])`}],storageKey:null}],storageKey:null},t],storageKey:`artifacts(limit:100,offset:0)`}]},params:{cacheID:`b60b066f7e3f39045d87d4e23ad6274a`,id:null,metadata:{},name:`BAIArtifactTableStoriesQuery`,operationKind:`query`,text:`query BAIArtifactTableStoriesQuery {
  artifacts(limit: 100, offset: 0) {
    edges {
      node {
        ...BAIArtifactTableArtifactFragment
        id
      }
    }
    count
  }
}

fragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {
  status
}

fragment BAIArtifactStatusBadgeFragment on ArtifactRevision {
  status
}

fragment BAIArtifactTableArtifactFragment on Artifact {
  id
  entityId
  name
  description
  updatedAt
  scannedAt
  availability
  registry {
    name
    url
  }
  source {
    name
    url
  }
  ...BAIArtifactTypeTokenFragment
  latestVersion: revisions(limit: 1, orderBy: [{field: VERSION, direction: DESC}, {field: UPDATED_AT, direction: DESC}]) {
    edges {
      node {
        id
        version
        size
        status
        ...BAIArtifactStatusBadgeFragment
        ...BAIArtifactRevisionDownloadButtonFragment
      }
    }
  }
}

fragment BAIArtifactTypeTokenFragment on Artifact {
  type
}
`}}})(),H.hash=`225cd0f6f4c5c53ba620f42b9e8c1442`})))()}function Le(e){return e?.node}function Re(e){return!!e}var ze,U,Be,W,Ve,G,K,q,J,Y,X,Z,Q,He;function $(){return($=t((()=>{Ie(),ze=d(),De(),Ee(),ie(),V(),U=n(),Be=oe(),pe(),W=f(),Ve={title:`Fragments/BAIArtifactTable`,component:B,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:"\n**BAIArtifactTable** is a specialized table component for displaying Backend.AI artifact information with Relay GraphQL integration.\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `artifactFragment` | `BAIArtifactTableArtifactFragment$key` | - | GraphQL fragment reference (required) |\n| `onClickPull` | `(artifactId: string, revisionId: string) => void` | - | Callback when pull button is clicked |\n| `onClickDelete` | `(artifactId: string) => void` | - | Callback when deactivate button is clicked |\n| `onClickRestore` | `(artifactId: string) => void` | - | Callback when activate button is clicked |\n| `order` | `(typeof availableArtifactSorterValues)[number] \\| null` | - | Current sort, e.g. `name` / `-updatedAt` (server-side) |\n| `onChangeOrder` | `(order: (typeof availableArtifactSorterValues)[number] \\| null) => void` | - | Callback when a sortable header is clicked |\n| `disableSorter` | `boolean` | `false` | Strips every column sorter |\n\n## Pre-configured Columns\n- **Name**: Artifact name with type token and description\n- **Controls**: Activate/Deactivate buttons based on artifact availability\n- **Latest Version**: Latest revision version with status badge and pull button\n- **Size**: Latest revision size in human-readable format\n- **Scanned**: Time since last scan (relative time)\n- **Updated**: Time since last update (relative time)\n- **Type**: Artifact type tag (hidden by default; carries the `TYPE` ordering)\n- **Registry**: Registry name and URL (hidden by default)\n- **Source**: Source repository link (hidden by default)\n\nName, Type, Size, Scanned and Updated carry **server-side** sorters: the table is order-controlled, so\n`order` and `onChangeOrder` must be wired together. These stories hold the order in local state, so the\nheader arrows respond, but the mocked resolver does not re-sort the rows — only the real query does.\n\nFor other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).\n        "}}},argTypes:{artifactFragment:{control:!1,description:`GraphQL fragment reference for artifact data`,table:{type:{summary:`BAIArtifactTableArtifactFragment$key`}}},onClickPull:{action:`pull-clicked`,description:`Callback when pull button is clicked`,table:{type:{summary:`(artifactId: string, revisionId: string) => void`}}},onClickDelete:{action:`delete-clicked`,description:`Callback when deactivate button is clicked`,table:{type:{summary:`(artifactId: string) => void`}}},onClickRestore:{action:`restore-clicked`,description:`Callback when activate button is clicked`,table:{type:{summary:`(artifactId: string) => void`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=E[n]||E.en;return(0,W.jsx)(me,{children:(0,W.jsx)(re,{locale:r,clientPromise:we,anonymousClientFactory:Te,children:(0,W.jsx)(e,{})})})}]},G=e=>{let t=(0,ze.c)(13),{onClickPull:n,onClickDelete:r,onClickRestore:i,loading:a}=e,[o,s]=(0,U.useState)(null),c;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(c={},t[0]=c):c=t[0];let{artifacts:l}=(0,Be.useLazyLoadQuery)(H,c),u;t[1]===l?.edges?u=t[2]:(u=l?.edges.map(Le).filter(Re)??[],t[1]=l?.edges,t[2]=u);let d=u,f=l?.count??0,p;t[3]===f?p=t[4]:(p={total:f,pageSize:10},t[3]=f,t[4]=p);let m;return t[5]!==d||t[6]!==a||t[7]!==r||t[8]!==n||t[9]!==i||t[10]!==o||t[11]!==p?(m=(0,W.jsx)(B,{artifactFragment:d,order:o,onChangeOrder:s,onClickPull:n,onClickDelete:r,onClickRestore:i,loading:a,pagination:p}),t[5]=d,t[6]=a,t[7]=r,t[8]=n,t[9]=i,t[10]=o,t[11]=p,t[12]=m):m=t[12],m},K=(e,t={})=>({id:btoa(`ArtifactNode:artifact-${e}`),name:`artifact-${e}`,description:`Description for artifact ${e}`,updatedAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),scannedAt:new Date(Date.now()-e*12*60*60*1e3).toISOString(),availability:`ALIVE`,type:e%3==0?`MODEL`:e%3==1?`PACKAGE`:`IMAGE`,registry:{name:`docker.io`,url:`https://hub.docker.com`},source:{name:`github.com/org/repo-${e}`,url:`https://github.com/org/repo-${e}`},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-${e}`),version:`v1.${e}.0`,size:`${(e+1)*1024*1024*100}`,status:`SCANNED`}}]},...t}),q={name:`Basic`,parameters:{docs:{description:{story:`Basic artifact table displaying multiple artifacts with their latest versions and statuses.`}}},render:e=>(0,W.jsx)(D,{mockResolvers:{Query:()=>({artifacts:{edges:[{node:K(1,{type:`MODEL`})},{node:K(2,{type:`PACKAGE`})},{node:K(3,{type:`IMAGE`})},{node:K(4,{type:`MODEL`,availability:`DELETED`})},{node:K(5,{type:`PACKAGE`,latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-5`),version:`v1.5.0`,size:`524288000`,status:`PULLING`}}]}})}],count:5}})},children:(0,W.jsx)(G,{...e})})},J={name:`ActivateDeactivate`,parameters:{docs:{description:{story:`Demonstrates activate and deactivate controls. Click deactivate (ban icon) to mark as deleted, or activate (undo icon) to restore.`}}},render:()=>{let[e,t]=(0,U.useState)(null);return(0,W.jsxs)(`div`,{children:[(0,W.jsxs)(`div`,{style:{marginBottom:16},children:[(0,W.jsx)(`strong`,{children:`Last Action:`}),` `,e||`None`]}),(0,W.jsx)(D,{mockResolvers:{Query:()=>({artifacts:{edges:[{node:K(1,{availability:`ALIVE`,type:`MODEL`})},{node:K(2,{availability:`DELETED`,type:`PACKAGE`})},{node:K(3,{availability:`ALIVE`,type:`IMAGE`})}],count:3}})},children:(0,W.jsx)(G,{onClickDelete:e=>t(`Deactivate ${e}`),onClickRestore:e=>t(`Activate ${e}`),onClickPull:(e,n)=>t(`Pull ${e}/${n}`)})})]})}},Y={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays artifacts with different revision statuses (SCANNED, PULLING, VERIFYING, FAILED).`}}},render:()=>(0,W.jsx)(D,{mockResolvers:{Query:()=>({artifacts:{edges:[{node:K(1,{latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`),version:`v1.1.0`,size:`104857600`,status:`SCANNED`}}]}})},{node:K(2,{latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-2`),version:`v1.2.0`,size:`209715200`,status:`PULLING`}}]}})},{node:K(3,{latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-3`),version:`v1.3.0`,size:`314572800`,status:`VERIFYING`}}]}})},{node:K(4,{latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-4`),version:`v1.4.0`,size:`419430400`,status:`FAILED`}}]}})}],count:4}})},children:(0,W.jsx)(G,{onClickPull:()=>{},onClickDelete:()=>{},onClickRestore:()=>{}})})},X={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the artifact table in a loading state with reduced opacity.`}}},render:()=>(0,W.jsx)(D,{mockResolvers:{Query:()=>({artifacts:{edges:[{node:K(1)},{node:K(2)}],count:2}})},children:(0,W.jsx)(G,{loading:!0,onClickPull:()=>{},onClickDelete:()=>{},onClickRestore:()=>{}})})},Z={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the artifact table when no artifacts are available.`}}},render:()=>(0,W.jsx)(D,{mockResolvers:{Query:()=>({artifacts:{edges:[],count:0}})},children:(0,W.jsx)(G,{onClickPull:()=>{},onClickDelete:()=>{},onClickRestore:()=>{}})})},Q={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case combining pull, activate, and deactivate actions.`}}},render:()=>{let[e,t]=(0,U.useState)([]),n=e=>{t(t=>[e,...t].slice(0,5))};return(0,W.jsxs)(`div`,{children:[(0,W.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,W.jsx)(`strong`,{children:`Recent Actions:`}),e.length>0?(0,W.jsx)(`ul`,{style:{margin:`8px 0 0 0`,paddingLeft:20},children:e.map((e,t)=>(0,W.jsx)(`li`,{children:e},t))}):(0,W.jsx)(`div`,{style:{marginTop:8},children:`No actions yet`})]}),(0,W.jsx)(D,{mockResolvers:{Query:()=>({artifacts:{edges:[{node:K(1,{type:`MODEL`,availability:`ALIVE`})},{node:K(2,{type:`PACKAGE`,availability:`DELETED`})},{node:K(3,{type:`IMAGE`,availability:`ALIVE`,latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-3`),version:`v2.0.1`,size:`314572800`,status:`SCANNED`}}]}})},{node:K(4,{type:`MODEL`,availability:`ALIVE`,latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-4`),version:`v3.1.0`,size:`524288000`,status:`PULLING`}}]}})}],count:4}})},children:(0,W.jsx)(G,{onClickPull:(e,t)=>n(`Pull: ${e} (revision: ${t})`),onClickDelete:e=>n(`Deactivate: ${e}`),onClickRestore:e=>n(`Activate: ${e}`)})})]})}},He=[`Default`,`WithControls`,`DifferentStatuses`,`Loading`,`Empty`,`RealWorldExample`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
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
      artifacts: {
        edges: [{
          node: generateMockArtifact(1, {
            type: 'MODEL'
          })
        }, {
          node: generateMockArtifact(2, {
            type: 'PACKAGE'
          })
        }, {
          node: generateMockArtifact(3, {
            type: 'IMAGE'
          })
        }, {
          node: generateMockArtifact(4, {
            type: 'MODEL',
            availability: 'DELETED'
          })
        }, {
          node: generateMockArtifact(5, {
            type: 'PACKAGE',
            latestVersion: {
              edges: [{
                node: {
                  id: btoa('ArtifactRevisionNode:revision-5'),
                  version: 'v1.5.0',
                  size: '524288000',
                  status: 'PULLING'
                }
              }]
            }
          })
        }],
        count: 5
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
          artifacts: {
            edges: [{
              node: generateMockArtifact(1, {
                availability: 'ALIVE',
                type: 'MODEL'
              })
            }, {
              node: generateMockArtifact(2, {
                availability: 'DELETED',
                type: 'PACKAGE'
              })
            }, {
              node: generateMockArtifact(3, {
                availability: 'ALIVE',
                type: 'IMAGE'
              })
            }],
            count: 3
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
      artifacts: {
        edges: [{
          node: generateMockArtifact(1, {
            latestVersion: {
              edges: [{
                node: {
                  id: btoa('ArtifactRevisionNode:revision-1'),
                  version: 'v1.1.0',
                  size: '104857600',
                  status: 'SCANNED'
                }
              }]
            }
          })
        }, {
          node: generateMockArtifact(2, {
            latestVersion: {
              edges: [{
                node: {
                  id: btoa('ArtifactRevisionNode:revision-2'),
                  version: 'v1.2.0',
                  size: '209715200',
                  status: 'PULLING'
                }
              }]
            }
          })
        }, {
          node: generateMockArtifact(3, {
            latestVersion: {
              edges: [{
                node: {
                  id: btoa('ArtifactRevisionNode:revision-3'),
                  version: 'v1.3.0',
                  size: '314572800',
                  status: 'VERIFYING'
                }
              }]
            }
          })
        }, {
          node: generateMockArtifact(4, {
            latestVersion: {
              edges: [{
                node: {
                  id: btoa('ArtifactRevisionNode:revision-4'),
                  version: 'v1.4.0',
                  size: '419430400',
                  status: 'FAILED'
                }
              }]
            }
          })
        }],
        count: 4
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
      artifacts: {
        edges: [{
          node: generateMockArtifact(1)
        }, {
          node: generateMockArtifact(2)
        }],
        count: 2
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
      artifacts: {
        edges: [],
        count: 0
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
          artifacts: {
            edges: [{
              node: generateMockArtifact(1, {
                type: 'MODEL',
                availability: 'ALIVE'
              })
            }, {
              node: generateMockArtifact(2, {
                type: 'PACKAGE',
                availability: 'DELETED'
              })
            }, {
              node: generateMockArtifact(3, {
                type: 'IMAGE',
                availability: 'ALIVE',
                latestVersion: {
                  edges: [{
                    node: {
                      id: btoa('ArtifactRevisionNode:revision-3'),
                      version: 'v2.0.1',
                      size: '314572800',
                      status: 'SCANNED'
                    }
                  }]
                }
              })
            }, {
              node: generateMockArtifact(4, {
                type: 'MODEL',
                availability: 'ALIVE',
                latestVersion: {
                  edges: [{
                    node: {
                      id: btoa('ArtifactRevisionNode:revision-4'),
                      version: 'v3.1.0',
                      size: '524288000',
                      status: 'PULLING'
                    }
                  }]
                }
              })
            }],
            count: 4
          }
        })
      }}>
          <QueryResolver onClickPull={(artifactId, revisionId) => addAction(\`Pull: \${artifactId} (revision: \${revisionId})\`)} onClickDelete={id => addAction(\`Deactivate: \${id}\`)} onClickRestore={id => addAction(\`Activate: \${id}\`)} />
        </RelayResolver>
      </div>;
  }
}`,...Q.parameters?.docs?.source},description:{story:`Real-world example combining multiple features.`,...Q.parameters?.docs?.description}}}})))()}$();export{q as Default,Y as DifferentStatuses,Z as Empty,X as Loading,Q as RealWorldExample,J as WithControls,He as __namedExportsOrder,Ve as default};