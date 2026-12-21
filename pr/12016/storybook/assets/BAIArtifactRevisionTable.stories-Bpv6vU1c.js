import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./omit-CntEYmYa.js";import{n as ee,t as a}from"./map-CLZMgxwS.js";import{n as o,t as s}from"./includes-DMTgV4pD.js";import{t as c}from"./jsx-runtime-MKhVqBIO.js";import{n as te,t as l}from"./useBAIi18n-BZf3DQOW.js";import{t as u}from"./dayjs.min-D7GtMU8l.js";import{t as d}from"./compiler-runtime-DU4U6aph.js";import{c as f,h as p,m,o as h,s as g}from"./iframe-DDR5B1j7.js";import{n as _,t as ne}from"./BAIFlex-Dh194mfP.js";import{t as v}from"./react-relay-BQkexfz5.js";import{c as re,o as ie,r as ae}from"./helper-BwwspND3.js";import{n as oe,t as y}from"./Badge-DFpx1nie.js";import{n as b,t as x}from"./BAIButton-CGV34qeI.js";import{n as se,t as ce}from"./BAITable-CweMcNOL.js";import{n as le,t as ue}from"./BAIArtifactStatusBadge-DpezXSfT.js";import{a as de,i as fe,n as S,r as C}from"./storybook-mock-utils-BqLAdkd_.js";import{n as pe,t as w}from"./RelayResolver-BpHLHiEJ.js";var T;function E(){return(E=t((()=>{T={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIArtifactRevisionTableArtifactRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDownloadButtonFragment`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDeleteButtonFragment`}],type:`ArtifactRevision`,abstractKey:null},T.hash=`4b886a8f1069332114e0162802fc049f`})))()}var D;function O(){return(O=t((()=>{D={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionTableLatestRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},D.hash=`7598c47b813de8a7d1823fd229eeda60`})))()}function me(e,t){return(0,N.jsx)(ue,{artifactRevisionFrgmt:t})}function he(e){return e?(0,N.jsx)(m,{monospace:!0,children:ae(e,`auto`)?.displayValue}):(0,N.jsx)(m,{monospace:!0,children:`N/A`})}function ge(e){return e?(0,N.jsx)(m,{type:`secondary`,title:(0,A.default)(e).toString(),children:(0,A.default)(e).fromNow()}):`N/A`}function _e(e){return e.id}var k,A,j,M,N,P,F,I;function L(){return(L=t((()=>{E(),O(),k=d(),re(),l(),_(),p(),se(),le(),oe(),A=e(u(),1),j=e(f(),1),o(),i(),a(),M=v(),N=c(),A.default.extend(j.default),P=[`version`,`status`,`size`,`updatedAt`],[...P,...P.map(e=>`-${e}`)],F=e=>s(P,e),I=e=>{"use memo";let t=(0,k.c)(24),n,i,a,o,s,c;t[0]===e?(n=t[1],i=t[2],a=t[3],o=t[4],s=t[5],c=t[6]):({artifactRevisionFrgmt:n,latestRevisionFrgmt:o,customizeColumns:i,disableSorter:a,onChangeOrder:s,...c}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=a,t[4]=o,t[5]=s,t[6]=c);let{t:l}=te(),u=(0,M.useFragment)(T,n),d=(0,M.useFragment)(D,o),f;if(t[7]!==i||t[8]!==a||t[9]!==d||t[10]!==l){let e;t[12]===d?e=t[13]:(e=(e,t)=>(0,N.jsx)(`div`,{children:(0,N.jsxs)(ne,{align:`center`,gap:`xs`,children:[(0,N.jsx)(m,{monospace:!0,strong:!0,children:e}),d&&d.id===t.id&&(0,N.jsx)(y,{variant:`info`,label:`Latest`}),t.status===`PULLED`&&(0,N.jsx)(y,{variant:`neutral`,label:t.status})]})}),t[12]=d,t[13]=e);let n;t[14]===a?n=t[15]:(n=e=>a?r(e,`sorter`):e,t[14]=a,t[15]=n);let o=ee(ie([{title:l(`comp:BAIArtifactRevisionTable.Version`),dataIndex:`version`,key:`version`,sorter:F(`version`),render:e},{title:l(`comp:BAIArtifactRevisionTable.Status`),dataIndex:`status`,key:`status`,sorter:F(`status`),render:me},{title:l(`comp:BAIArtifactRevisionTable.Size`),dataIndex:`size`,key:`size`,sorter:F(`size`),render:he},{title:l(`comp:BAIArtifactTable.Updated`),dataIndex:`updatedAt`,key:`updatedAt`,sorter:F(`updatedAt`),render:ge}]),n);f=i?i(o):o,t[7]=i,t[8]=a,t[9]=d,t[10]=l,t[11]=f}else f=t[11];let p=f,h;t[16]===Symbol.for(`react.memo_cache_sentinel`)?(h={x:`max-content`},t[16]=h):h=t[16];let g;t[17]===s?g=t[18]:(g=e=>{s?.(e||null)},t[17]=s,t[18]=g);let _;return t[19]!==p||t[20]!==u||t[21]!==g||t[22]!==c?(_=(0,N.jsx)(ce,{scroll:h,rowKey:_e,resizable:!0,columns:p,dataSource:u,onChangeOrder:g,...c}),t[19]=p,t[20]=u,t[21]=g,t[22]=c,t[23]=_):_=t[23],_}})))()}var R;function z(){return(z=t((()=>{R=(function(){var e=[{kind:`Literal`,name:`id`,value:`artifact-1`}],t=[{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`offset`,value:0}],n=[{kind:`Literal`,name:`limit`,value:1},{kind:`Literal`,name:`orderBy`,value:[{direction:`DESC`,field:`VERSION`},{direction:`DESC`,field:`UPDATED_AT`}]}],r={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{alias:null,args:t,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionTableArtifactRevisionFragment`}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:100,offset:0)`},{alias:`latestVersion`,args:n,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionTableLatestRevisionFragment`}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"direction":"DESC","field":"VERSION"},{"direction":"DESC","field":"UPDATED_AT"}])`}],storageKey:`artifact(id:"artifact-1")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactRevisionTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{alias:null,args:t,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:100,offset:0)`},{alias:`latestVersion`,args:n,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[r],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"direction":"DESC","field":"VERSION"},{"direction":"DESC","field":"UPDATED_AT"}])`},r],storageKey:`artifact(id:"artifact-1")`}]},params:{cacheID:`71987b8f9a83a0e6c2c99b50af2f685f`,id:null,metadata:{},name:`BAIArtifactRevisionTableStoriesQuery`,operationKind:`query`,text:`query BAIArtifactRevisionTableStoriesQuery {
  artifact(id: "artifact-1") {
    revisions(limit: 100, offset: 0) {
      edges {
        node {
          ...BAIArtifactRevisionTableArtifactRevisionFragment
          id
        }
      }
    }
    latestVersion: revisions(limit: 1, orderBy: [{field: VERSION, direction: DESC}, {field: UPDATED_AT, direction: DESC}]) {
      edges {
        node {
          ...BAIArtifactRevisionTableLatestRevisionFragment
          id
        }
      }
    }
    id
  }
}

fragment BAIArtifactRevisionDeleteButtonFragment on ArtifactRevision {
  status
}

fragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {
  status
}

fragment BAIArtifactRevisionTableArtifactRevisionFragment on ArtifactRevision {
  id
  version
  size
  status
  updatedAt
  ...BAIArtifactStatusBadgeFragment
  ...BAIArtifactRevisionDownloadButtonFragment
  ...BAIArtifactRevisionDeleteButtonFragment
}

fragment BAIArtifactRevisionTableLatestRevisionFragment on ArtifactRevision {
  id
}

fragment BAIArtifactStatusBadgeFragment on ArtifactRevision {
  status
}
`}}})(),R.hash=`c76ddd2bc0d0edc5ec72cca26edf6ad9`})))()}var B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=t((()=>{z(),pe(),S(),b(),g(),L(),B=n(),V=v(),H=c(),U={title:`Fragments/BAIArtifactRevisionTable`,component:I,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`
**BAIArtifactRevisionTable** is a specialized table component for displaying artifact revision history with Relay GraphQL integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`artifactRevisionFrgmt\` | \`BAIArtifactRevisionTableArtifactRevisionFragment$key\` | - | GraphQL fragment reference for revisions (required) |
| \`latestRevisionFrgmt\` | \`BAIArtifactRevisionTableLatestRevisionFragment$key \\| null\` | - | Fragment reference for latest revision indicator |
| \`customizeColumns\` | \`(baseColumns) => BAIColumnType[]\` | - | Function to customize table columns |

## Pre-configured Columns
- **Version**: Revision version with "Latest" badge and PULLED status badge
- **Status**: Revision status (SCANNED, PULLING, VERIFYING, FAILED) with tag
- **Size**: Revision size in human-readable format
- **Updated**: Time since last update (relative time)

For other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).
        `}}},argTypes:{artifactRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revisions`,table:{type:{summary:`BAIArtifactRevisionTableArtifactRevisionFragment$key`}}},latestRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for latest revision indicator`,table:{type:{summary:`BAIArtifactRevisionTableLatestRevisionFragment$key | null | undefined`}}},customizeColumns:{control:!1,description:`Function to customize table columns. Receives base columns and returns customized columns.`,table:{type:{summary:`(baseColumns: BAIColumnType[]) => BAIColumnType[]`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=C[n]||C.en;return(0,H.jsx)(h,{locale:r,clientPromise:de,anonymousClientFactory:fe,children:(0,H.jsx)(e,{})})}]},W=({customizeColumns:e,loading:t})=>{let{artifact:n}=(0,V.useLazyLoadQuery)(R,{}),r=n?.revisions?.edges.map(e=>e?.node).filter(e=>!!e)??[],i=n?.latestVersion?.edges?.[0]?.node??null;return(0,H.jsx)(I,{artifactRevisionFrgmt:r,latestRevisionFrgmt:i,customizeColumns:e,loading:t,pagination:{total:r.length,pageSize:10}})},G=(e,t={})=>({id:btoa(`ArtifactRevisionNode:revision-${e}`),version:`v1.${e}.0`,size:`${(e+1)*1024*1024*100}`,status:`SCANNED`,updatedAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),...t}),K={name:`Basic`,parameters:{docs:{description:{story:`Basic artifact revision table displaying multiple revisions with their statuses and metadata.`}}},render:e=>(0,H.jsx)(w,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1)},{node:G(2,{status:`PULLING`})},{node:G(3)},{node:G(4,{status:`VERIFYING`})},{node:G(5)}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{...e})})},q={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays artifact revisions with different statuses (SCANNED, PULLING, VERIFYING, FAILED, PULLED).`}}},render:()=>(0,H.jsx)(w,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1,{status:`SCANNED`,version:`v2.0.0`})},{node:G(2,{status:`PULLING`,version:`v1.9.0`})},{node:G(3,{status:`VERIFYING`,version:`v1.8.0`})},{node:G(4,{status:`FAILED`,version:`v1.7.0`})},{node:G(5,{status:`PULLED`,version:`v1.6.0`})}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{})})},J={name:`CustomColumns`,parameters:{docs:{description:{story:`Demonstrates column customization by adding an actions column to the table.`}}},render:()=>(0,H.jsx)(w,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1)},{node:G(2)},{node:G(3)}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{customizeColumns:e=>[...e,{key:`actions`,title:`Actions`,width:150,render:()=>(0,H.jsx)(x,{type:`primary`,size:`small`,children:`Download`})}]})})},Y={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the artifact revision table in a loading state with reduced opacity.`}}},render:()=>(0,H.jsx)(w,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1)},{node:G(2)}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{loading:!0})})},X={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the artifact revision table when no revisions are available.`}}},render:()=>(0,H.jsx)(w,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[]},latestVersion:{edges:[]}}})},children:(0,H.jsx)(W,{})})},Z={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case showing version history with latest revision indicator.`}}},render:()=>{let[e,t]=(0,B.useState)(null);return(0,H.jsxs)(`div`,{children:[(0,H.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,H.jsx)(`strong`,{children:`Selected Revision:`}),` `,e||`None selected`]}),(0,H.jsx)(w,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1,{version:`v2.1.0`,status:`SCANNED`,size:`524288000`})},{node:G(2,{version:`v2.0.1`,status:`PULLED`,size:`520093696`})},{node:G(3,{version:`v2.0.0`,status:`SCANNED`,size:`515899392`})},{node:G(4,{version:`v1.9.5`,status:`PULLING`,size:`511705088`})},{node:G(5,{version:`v1.9.0`,status:`SCANNED`,size:`507510784`})}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{customizeColumns:e=>[...e,{key:`actions`,title:`Actions`,width:120,render:(e,n)=>(0,H.jsx)(x,{type:`link`,size:`small`,onClick:()=>t(n.version),children:`Select`})}]})})]})}},Q=[`Default`,`DifferentStatuses`,`WithCustomColumns`,`Loading`,`Empty`,`RealWorldExample`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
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
          edges: [{
            node: generateMockRevision(1)
          }, {
            node: generateMockRevision(2, {
              status: 'PULLING'
            })
          }, {
            node: generateMockRevision(3)
          }, {
            node: generateMockRevision(4, {
              status: 'VERIFYING'
            })
          }, {
            node: generateMockRevision(5)
          }]
        },
        latestVersion: {
          edges: [{
            node: {
              id: btoa('ArtifactRevisionNode:revision-1')
            }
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
        story: 'Displays artifact revisions with different statuses (SCANNED, PULLING, VERIFYING, FAILED, PULLED).'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      artifact: {
        revisions: {
          edges: [{
            node: generateMockRevision(1, {
              status: 'SCANNED',
              version: 'v2.0.0'
            })
          }, {
            node: generateMockRevision(2, {
              status: 'PULLING',
              version: 'v1.9.0'
            })
          }, {
            node: generateMockRevision(3, {
              status: 'VERIFYING',
              version: 'v1.8.0'
            })
          }, {
            node: generateMockRevision(4, {
              status: 'FAILED',
              version: 'v1.7.0'
            })
          }, {
            node: generateMockRevision(5, {
              status: 'PULLED',
              version: 'v1.6.0'
            })
          }]
        },
        latestVersion: {
          edges: [{
            node: {
              id: btoa('ArtifactRevisionNode:revision-1')
            }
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
          edges: [{
            node: generateMockRevision(1)
          }, {
            node: generateMockRevision(2)
          }, {
            node: generateMockRevision(3)
          }]
        },
        latestVersion: {
          edges: [{
            node: {
              id: btoa('ArtifactRevisionNode:revision-1')
            }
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
          edges: [{
            node: generateMockRevision(1)
          }, {
            node: generateMockRevision(2)
          }]
        },
        latestVersion: {
          edges: [{
            node: {
              id: btoa('ArtifactRevisionNode:revision-1')
            }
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
          edges: []
        },
        latestVersion: {
          edges: []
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
              edges: [{
                node: generateMockRevision(1, {
                  version: 'v2.1.0',
                  status: 'SCANNED',
                  size: '524288000'
                })
              }, {
                node: generateMockRevision(2, {
                  version: 'v2.0.1',
                  status: 'PULLED',
                  size: '520093696'
                })
              }, {
                node: generateMockRevision(3, {
                  version: 'v2.0.0',
                  status: 'SCANNED',
                  size: '515899392'
                })
              }, {
                node: generateMockRevision(4, {
                  version: 'v1.9.5',
                  status: 'PULLING',
                  size: '511705088'
                })
              }, {
                node: generateMockRevision(5, {
                  version: 'v1.9.0',
                  status: 'SCANNED',
                  size: '507510784'
                })
              }]
            },
            latestVersion: {
              edges: [{
                node: {
                  id: btoa('ArtifactRevisionNode:revision-1')
                }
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