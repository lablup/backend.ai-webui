import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./omit-CntEYmYa.js";import{n as ee,t as a}from"./map-CLZMgxwS.js";import{n as o,t as s}from"./includes-DMTgV4pD.js";import{t as c}from"./jsx-runtime-MKhVqBIO.js";import{n as l,t as u}from"./useBAIi18n-CR2mSYWP.js";import{t as d}from"./dayjs.min-D7GtMU8l.js";import{c as f,h as te,m as p,o as ne,s as re}from"./iframe-SpIH43rU.js";import{n as ie,t as ae}from"./BAIFlex-DnaoYTJ1.js";import{t as m}from"./react-relay-CDKBZFrB.js";import{a as oe,r as se,s as h}from"./helper-CflGUxlz.js";import{n as g,t as ce}from"./Badge-ncoLB5-N.js";import{n as le,t as _}from"./BAIButton-nhLSpbra.js";import{n as v,t as y}from"./BAITable-Di01qnzj.js";import{n as ue,t as b}from"./BAIArtifactStatusBadge-CRdiddCX.js";import{a as de,i as x,n as S,r as C}from"./storybook-mock-utils-BqLAdkd_.js";import{n as w,t as T}from"./RelayResolver-BK8h-MjU.js";var E;function D(){return(D=t((()=>{E={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIArtifactRevisionTableArtifactRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sizeBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDownloadButtonFragment`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDeleteButtonFragment`}],type:`ArtifactRevision`,abstractKey:null},E.hash=`ddb8c47b3213d4978501780284b51171`})))()}var O;function k(){return(k=t((()=>{O={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionTableLatestRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},O.hash=`7598c47b813de8a7d1823fd229eeda60`})))()}var A,j,M,N,P,F,I;function L(){return(L=t((()=>{D(),k(),h(),u(),ie(),te(),v(),ue(),g(),A=e(d(),1),j=e(f(),1),o(),a(),i(),M=m(),N=c(),A.default.extend(j.default),P=[`version`,`state`,`sizeBytes`,`updatedAt`],[...P,...P.map(e=>`-${e}`)],F=e=>s(P,e),I=({artifactRevisionFrgmt:e,latestRevisionFrgmt:t,customizeColumns:n,disableSorter:i,onChangeOrder:a,...o})=>{let{t:s}=l(),c=(0,M.useFragment)(E,e),u=(0,M.useFragment)(O,t),d=ee(oe([{title:s(`comp:BAIArtifactRevisionTable.Version`),dataIndex:`version`,key:`version`,sorter:F(`version`),render:(e,t)=>(0,N.jsx)(`div`,{children:(0,N.jsxs)(ae,{align:`center`,gap:`xs`,children:[(0,N.jsx)(p,{monospace:!0,strong:!0,children:e}),u&&u.id===t.id&&(0,N.jsx)(ce,{variant:`info`,label:`Latest`})]})})},{title:s(`comp:BAIArtifactRevisionTable.Status`),dataIndex:`state`,key:`state`,sorter:F(`state`),render:(e,t)=>(0,N.jsx)(b,{artifactRevisionFrgmt:t})},{title:s(`comp:BAIArtifactRevisionTable.Size`),dataIndex:`sizeBytes`,key:`sizeBytes`,sorter:F(`sizeBytes`),render:e=>e?(0,N.jsx)(p,{monospace:!0,children:se(e,`auto`)?.displayValue}):(0,N.jsx)(p,{monospace:!0,children:`N/A`})},{title:s(`comp:BAIArtifactTable.Updated`),dataIndex:`updatedAt`,key:`updatedAt`,sorter:F(`updatedAt`),render:e=>e?(0,N.jsx)(p,{type:`secondary`,title:(0,A.default)(e).toString(),children:(0,A.default)(e).fromNow()}):`N/A`}]),e=>i?r(e,`sorter`):e),f=n?n(d):d;return(0,N.jsx)(y,{scroll:{x:`max-content`},rowKey:e=>e.id,resizable:!0,columns:f,dataSource:c,onChangeOrder:e=>{a?.(e||null)},...o})}})))()}var R;function z(){return(z=t((()=>{R=(function(){var e=[{kind:`Literal`,name:`id`,value:`00000000-0000-4000-8000-000000000001`}],t=[{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`offset`,value:0}],n=[{kind:`Literal`,name:`limit`,value:1},{kind:`Literal`,name:`orderBy`,value:[{version:`DESC`},{updatedAt:`DESC`}]}],r={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{alias:null,args:t,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionTableArtifactRevisionFragment`}],storageKey:null}],storageKey:`revisions(limit:100,offset:0)`},{alias:`latestVersion`,args:n,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionTableLatestRevisionFragment`}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"version":"DESC"},{"updatedAt":"DESC"}])`}],storageKey:`artifact(id:"00000000-0000-4000-8000-000000000001")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactRevisionTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{alias:null,args:t,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`sizeBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactImportProgress`,kind:`LinkedField`,name:`progress`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`downloadedBytes`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:100,offset:0)`},{alias:`latestVersion`,args:n,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[r],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"version":"DESC"},{"updatedAt":"DESC"}])`},r],storageKey:`artifact(id:"00000000-0000-4000-8000-000000000001")`}]},params:{cacheID:`bd58156a0a95a52e0b81e7b2f37a3f90`,id:null,metadata:{},name:`BAIArtifactRevisionTableStoriesQuery`,operationKind:`query`,text:`query BAIArtifactRevisionTableStoriesQuery {
  artifact(id: "00000000-0000-4000-8000-000000000001") {
    revisions(limit: 100, offset: 0) {
      items {
        ...BAIArtifactRevisionTableArtifactRevisionFragment
        id
      }
    }
    latestVersion: revisions(limit: 1, orderBy: [{version: DESC}, {updatedAt: DESC}]) {
      items {
        ...BAIArtifactRevisionTableLatestRevisionFragment
        id
      }
    }
    id
  }
}

fragment BAIArtifactRevisionDeleteButtonFragment on ArtifactRevision {
  state
  desiredState
}

fragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {
  state
  desiredState
}

fragment BAIArtifactRevisionTableArtifactRevisionFragment on ArtifactRevision {
  id
  version
  sizeBytes
  state
  updatedAt
  ...BAIArtifactStatusBadgeFragment
  ...BAIArtifactRevisionDownloadButtonFragment
  ...BAIArtifactRevisionDeleteButtonFragment
}

fragment BAIArtifactRevisionTableLatestRevisionFragment on ArtifactRevision {
  id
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
`}}})(),R.hash=`73aeb9f8144aa9593dfa0b9c7ae66b8d`})))()}var B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=t((()=>{z(),w(),S(),le(),re(),L(),B=n(),V=m(),H=c(),U={title:`Fragments/BAIArtifactRevisionTable`,component:I,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`
**BAIArtifactRevisionTable** is a specialized table component for displaying artifact revision history with Relay GraphQL integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`artifactRevisionFrgmt\` | \`BAIArtifactRevisionTableArtifactRevisionFragment$key\` | - | GraphQL fragment reference for revisions (required) |
| \`latestRevisionFrgmt\` | \`BAIArtifactRevisionTableLatestRevisionFragment$key \\| null\` | - | Fragment reference for latest revision indicator |
| \`customizeColumns\` | \`(baseColumns) => BAIColumnType[]\` | - | Function to customize table columns |

## Pre-configured Columns
- **Version**: Revision version with "Latest" badge
- **Status**: Revision state (SCANNED, PULLING, VERIFYING, FAILED, ...) with badge
- **Size**: Revision size in human-readable format
- **Updated**: Time since last update (relative time)

For other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).
        `}}},argTypes:{artifactRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revisions`,table:{type:{summary:`BAIArtifactRevisionTableArtifactRevisionFragment$key`}}},latestRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for latest revision indicator`,table:{type:{summary:`BAIArtifactRevisionTableLatestRevisionFragment$key | null | undefined`}}},customizeColumns:{control:!1,description:`Function to customize table columns. Receives base columns and returns customized columns.`,table:{type:{summary:`(baseColumns: BAIColumnType[]) => BAIColumnType[]`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=C[n]||C.en;return(0,H.jsx)(ne,{locale:r,clientPromise:de,anonymousClientFactory:x,children:(0,H.jsx)(e,{})})}]},W=({customizeColumns:e,loading:t})=>{let{artifact:n}=(0,V.useLazyLoadQuery)(R,{}),r=n?.revisions?.items??[],i=n?.latestVersion?.items?.[0]??null;return(0,H.jsx)(I,{artifactRevisionFrgmt:r,latestRevisionFrgmt:i,customizeColumns:e,loading:t,pagination:{total:r.length,pageSize:10}})},G=(e,t={})=>({id:btoa(`ArtifactRevision:revision-${e}`),version:`v1.${e}.0`,sizeBytes:(e+1)*1024*1024*100,state:`SCANNED`,desiredState:null,progress:null,updatedAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),...t}),K={name:`Basic`,parameters:{docs:{description:{story:`Basic artifact revision table displaying multiple revisions with their statuses and metadata.`}}},render:e=>(0,H.jsx)(T,{mockResolvers:{Query:()=>({artifact:{revisions:{items:[G(1),G(2,{state:`PULLING`}),G(3),G(4,{state:`VERIFYING`}),G(5)]},latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-1`)}]}}})},children:(0,H.jsx)(W,{...e})})},q={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays artifact revisions with different statuses (SCANNED, PULLING, VERIFYING, FAILED, AVAILABLE).`}}},render:()=>(0,H.jsx)(T,{mockResolvers:{Query:()=>({artifact:{revisions:{items:[G(1,{state:`SCANNED`,version:`v2.0.0`}),G(2,{state:`PULLING`,version:`v1.9.0`}),G(3,{state:`VERIFYING`,version:`v1.8.0`}),G(4,{state:`FAILED`,version:`v1.7.0`}),G(5,{state:`AVAILABLE`,version:`v1.6.0`})]},latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-1`)}]}}})},children:(0,H.jsx)(W,{})})},J={name:`CustomColumns`,parameters:{docs:{description:{story:`Demonstrates column customization by adding an actions column to the table.`}}},render:()=>(0,H.jsx)(T,{mockResolvers:{Query:()=>({artifact:{revisions:{items:[G(1),G(2),G(3)]},latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-1`)}]}}})},children:(0,H.jsx)(W,{customizeColumns:e=>[...e,{key:`actions`,title:`Actions`,width:150,render:()=>(0,H.jsx)(_,{type:`primary`,size:`small`,children:`Download`})}]})})},Y={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the artifact revision table in a loading state with reduced opacity.`}}},render:()=>(0,H.jsx)(T,{mockResolvers:{Query:()=>({artifact:{revisions:{items:[G(1),G(2)]},latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-1`)}]}}})},children:(0,H.jsx)(W,{loading:!0})})},X={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the artifact revision table when no revisions are available.`}}},render:()=>(0,H.jsx)(T,{mockResolvers:{Query:()=>({artifact:{revisions:{items:[]},latestVersion:{items:[]}}})},children:(0,H.jsx)(W,{})})},Z={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case showing version history with latest revision indicator.`}}},render:()=>{let[e,t]=(0,B.useState)(null);return(0,H.jsxs)(`div`,{children:[(0,H.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,H.jsx)(`strong`,{children:`Selected Revision:`}),` `,e||`None selected`]}),(0,H.jsx)(T,{mockResolvers:{Query:()=>({artifact:{revisions:{items:[G(1,{version:`v2.1.0`,state:`SCANNED`,sizeBytes:524288e3}),G(2,{version:`v2.0.1`,state:`AVAILABLE`,sizeBytes:520093696}),G(3,{version:`v2.0.0`,state:`SCANNED`,sizeBytes:515899392}),G(4,{version:`v1.9.5`,state:`PULLING`,sizeBytes:511705088}),G(5,{version:`v1.9.0`,state:`SCANNED`,sizeBytes:507510784})]},latestVersion:{items:[{id:btoa(`ArtifactRevision:revision-1`)}]}}})},children:(0,H.jsx)(W,{customizeColumns:e=>[...e,{key:`actions`,title:`Actions`,width:120,render:(e,n)=>(0,H.jsx)(_,{type:`link`,size:`small`,onClick:()=>t(n.version),children:`Select`})}]})})]})}},Q=[`Default`,`DifferentStatuses`,`WithCustomColumns`,`Loading`,`Empty`,`RealWorldExample`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic artifact revision table displaying multiple revisions with their statuses and metadata.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      artifact: {
        revisions: {
          items: [generateMockRevision(1), generateMockRevision(2, {
            state: 'PULLING'
          }), generateMockRevision(3), generateMockRevision(4, {
            state: 'VERIFYING'
          }), generateMockRevision(5)]
        },
        latestVersion: {
          items: [{
            id: btoa('ArtifactRevision:revision-1')
          }]
        }
      }
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...K.parameters?.docs?.source},description:{story:`Basic revision table with multiple revisions showing version history.`,...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: 'DifferentStatuses',
  parameters: {
    docs: {
      description: {
        story: 'Displays artifact revisions with different statuses (SCANNED, PULLING, VERIFYING, FAILED, AVAILABLE).'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      artifact: {
        revisions: {
          items: [generateMockRevision(1, {
            state: 'SCANNED',
            version: 'v2.0.0'
          }), generateMockRevision(2, {
            state: 'PULLING',
            version: 'v1.9.0'
          }), generateMockRevision(3, {
            state: 'VERIFYING',
            version: 'v1.8.0'
          }), generateMockRevision(4, {
            state: 'FAILED',
            version: 'v1.7.0'
          }), generateMockRevision(5, {
            state: 'AVAILABLE',
            version: 'v1.6.0'
          })]
        },
        latestVersion: {
          items: [{
            id: btoa('ArtifactRevision:revision-1')
          }]
        }
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...q.parameters?.docs?.source},description:{story:`Revision table showing different revision statuses.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: 'CustomColumns',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates column customization by adding an actions column to the table.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      artifact: {
        revisions: {
          items: [generateMockRevision(1), generateMockRevision(2), generateMockRevision(3)]
        },
        latestVersion: {
          items: [{
            id: btoa('ArtifactRevision:revision-1')
          }]
        }
      }
    })
  }}>
      <QueryResolver customizeColumns={baseColumns => [...baseColumns, {
      key: 'actions',
      title: 'Actions',
      width: 150,
      render: () => <BAIButton type="primary" size="small">
                Download
              </BAIButton>
    }]} />
    </RelayResolver>
}`,...J.parameters?.docs?.source},description:{story:`Revision table with custom columns including action buttons.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: 'LoadingState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the artifact revision table in a loading state with reduced opacity.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      artifact: {
        revisions: {
          items: [generateMockRevision(1), generateMockRevision(2)]
        },
        latestVersion: {
          items: [{
            id: btoa('ArtifactRevision:revision-1')
          }]
        }
      }
    })
  }}>
      <QueryResolver loading={true} />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`Revision table in loading state.`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the artifact revision table when no revisions are available.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      artifact: {
        revisions: {
          items: []
        },
        latestVersion: {
          items: []
        }
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Revision table with no revisions (empty state).`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'RealWorldUsage',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates a realistic use case showing version history with latest revision indicator.'
      }
    }
  },
  render: () => {
    const [selectedRevision, setSelectedRevision] = useState<string | null>(null);
    return <div>
        <div style={{
        marginBottom: 16,
        padding: 12,
        background: '#f5f5f5',
        borderRadius: 4
      }}>
          <strong>Selected Revision:</strong>{' '}
          {selectedRevision || 'None selected'}
        </div>
        <RelayResolver mockResolvers={{
        Query: () => ({
          artifact: {
            revisions: {
              items: [generateMockRevision(1, {
                version: 'v2.1.0',
                state: 'SCANNED',
                sizeBytes: 524288000
              }), generateMockRevision(2, {
                version: 'v2.0.1',
                state: 'AVAILABLE',
                sizeBytes: 520093696
              }), generateMockRevision(3, {
                version: 'v2.0.0',
                state: 'SCANNED',
                sizeBytes: 515899392
              }), generateMockRevision(4, {
                version: 'v1.9.5',
                state: 'PULLING',
                sizeBytes: 511705088
              }), generateMockRevision(5, {
                version: 'v1.9.0',
                state: 'SCANNED',
                sizeBytes: 507510784
              })]
            },
            latestVersion: {
              items: [{
                id: btoa('ArtifactRevision:revision-1')
              }]
            }
          }
        })
      }}>
          <QueryResolver customizeColumns={baseColumns => [...baseColumns, {
          key: 'actions',
          title: 'Actions',
          width: 120,
          render: (_text, record) => <BAIButton type="link" size="small" onClick={() => setSelectedRevision(record.version)}>
                    Select
                  </BAIButton>
        }]} />
        </RelayResolver>
      </div>;
  }
}`,...Z.parameters?.docs?.source},description:{story:`Real-world example with version history and latest revision indicator.`,...Z.parameters?.docs?.description}}}})))()}$();export{K as Default,q as DifferentStatuses,X as Empty,Y as Loading,Z as RealWorldExample,J as WithCustomColumns,Q as __namedExportsOrder,U as default};