import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./omit-CntEYmYa.js";import{n as a,t as o}from"./map-BiKmjJiP.js";import{n as s,t as c}from"./includes-DMTgV4pD.js";import{t as l}from"./compiler-runtime-DU4U6aph.js";import{t as u}from"./jsx-runtime-MKhVqBIO.js";import{n as ee,t as d}from"./useBAIi18n-C0CS344O.js";import{t as f}from"./dayjs.min-D7GtMU8l.js";import{c as p,h as m,m as h,o as g,s as _}from"./iframe-B6Ing4C0.js";import{n as v,t as te}from"./BAIFlex-Bj0wA43N.js";import{t as y}from"./react-relay-BQkexfz5.js";import{c as ne,o as re,r as ie}from"./helper-BwwspND3.js";import{n as ae,t as b}from"./Badge-DFpx1nie.js";import{n as oe,t as x}from"./BAIButton-DMPEu3ox.js";import{n as se,t as ce}from"./BAITable-lQZ0r0Sb.js";import{n as le,t as ue}from"./BAIArtifactStatusBadge-DFr4wRXv.js";import{a as de,i as fe,n as pe,r as S}from"./storybook-mock-utils-BqLAdkd_.js";import{n as me,t as C}from"./RelayResolver-BB7zflQJ.js";var w;function T(){return(T=t((()=>{w={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIArtifactRevisionTableArtifactRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null},{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDownloadButtonFragment`},{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDeleteButtonFragment`}],type:`ArtifactRevision`,abstractKey:null},w.hash=`4b886a8f1069332114e0162802fc049f`})))()}var E;function D(){return(D=t((()=>{E={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionTableLatestRevisionFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},E.hash=`7598c47b813de8a7d1823fd229eeda60`})))()}function he(e,t){return(0,M.jsx)(ue,{artifactRevisionFrgmt:t})}function ge(e){return e?(0,M.jsx)(h,{monospace:!0,children:ie(e,`auto`)?.displayValue}):(0,M.jsx)(h,{monospace:!0,children:`N/A`})}function _e(e){return e?(0,M.jsx)(h,{type:`secondary`,title:(0,k.default)(e).toString(),children:(0,k.default)(e).fromNow()}):`N/A`}function ve(e){return e.id}var O,k,A,j,M,N,P,F;function I(){return(I=t((()=>{T(),D(),O=l(),ne(),d(),v(),m(),se(),le(),ae(),k=e(f(),1),A=e(p(),1),s(),i(),o(),j=y(),M=u(),k.default.extend(A.default),N=[`version`,`status`,`size`,`updatedAt`],[...N,...N.map(e=>`-${e}`)],P=e=>c(N,e),F=e=>{let t=(0,O.c)(24),n,i,o,s,c,l;t[0]===e?(n=t[1],i=t[2],o=t[3],s=t[4],c=t[5],l=t[6]):({artifactRevisionFrgmt:n,latestRevisionFrgmt:s,customizeColumns:i,disableSorter:o,onChangeOrder:c,...l}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=o,t[4]=s,t[5]=c,t[6]=l);let{t:u}=ee(),d=(0,j.useFragment)(w,n),f=(0,j.useFragment)(E,s),p;if(t[7]!==i||t[8]!==o||t[9]!==f||t[10]!==u){let e;t[12]===f?e=t[13]:(e=(e,t)=>(0,M.jsx)(`div`,{children:(0,M.jsxs)(te,{align:`center`,gap:`xs`,children:[(0,M.jsx)(h,{monospace:!0,strong:!0,children:e}),f&&f.id===t.id&&(0,M.jsx)(b,{variant:`info`,label:`Latest`}),t.status===`PULLED`&&(0,M.jsx)(b,{variant:`neutral`,label:t.status})]})}),t[12]=f,t[13]=e);let n;t[14]===o?n=t[15]:(n=e=>o?r(e,`sorter`):e,t[14]=o,t[15]=n);let s=a(re([{title:u(`comp:BAIArtifactRevisionTable.Version`),dataIndex:`version`,key:`version`,sorter:P(`version`),render:e},{title:u(`comp:BAIArtifactRevisionTable.Status`),dataIndex:`status`,key:`status`,sorter:P(`status`),render:he},{title:u(`comp:BAIArtifactRevisionTable.Size`),dataIndex:`size`,key:`size`,sorter:P(`size`),render:ge},{title:u(`comp:BAIArtifactTable.Updated`),dataIndex:`updatedAt`,key:`updatedAt`,sorter:P(`updatedAt`),render:_e}]),n);p=i?i(s):s,t[7]=i,t[8]=o,t[9]=f,t[10]=u,t[11]=p}else p=t[11];let m=p,g;t[16]===Symbol.for(`react.memo_cache_sentinel`)?(g={x:`max-content`},t[16]=g):g=t[16];let _;t[17]===c?_=t[18]:(_=e=>{c?.(e||null)},t[17]=c,t[18]=_);let v;return t[19]!==m||t[20]!==d||t[21]!==_||t[22]!==l?(v=(0,M.jsx)(ce,{scroll:g,rowKey:ve,resizable:!0,columns:m,dataSource:d,onChangeOrder:_,...l}),t[19]=m,t[20]=d,t[21]=_,t[22]=l,t[23]=v):v=t[23],v}})))()}var L;function R(){return(R=t((()=>{L=(function(){var e=[{kind:`Literal`,name:`id`,value:`artifact-1`}],t=[{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`offset`,value:0}],n=[{kind:`Literal`,name:`limit`,value:1},{kind:`Literal`,name:`orderBy`,value:[{direction:`DESC`,field:`VERSION`},{direction:`DESC`,field:`UPDATED_AT`}]}],r={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{alias:null,args:t,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionTableArtifactRevisionFragment`}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:100,offset:0)`},{alias:`latestVersion`,args:n,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionTableLatestRevisionFragment`}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"direction":"DESC","field":"VERSION"},{"direction":"DESC","field":"UPDATED_AT"}])`}],storageKey:`artifact(id:"artifact-1")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactRevisionTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{alias:null,args:t,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[r,{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`updatedAt`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:100,offset:0)`},{alias:`latestVersion`,args:n,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`revisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[r],storageKey:null}],storageKey:null}],storageKey:`revisions(limit:1,orderBy:[{"direction":"DESC","field":"VERSION"},{"direction":"DESC","field":"UPDATED_AT"}])`},r],storageKey:`artifact(id:"artifact-1")`}]},params:{cacheID:`71987b8f9a83a0e6c2c99b50af2f685f`,id:null,metadata:{},name:`BAIArtifactRevisionTableStoriesQuery`,operationKind:`query`,text:`query BAIArtifactRevisionTableStoriesQuery {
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
`}}})(),L.hash=`c76ddd2bc0d0edc5ec72cca26edf6ad9`})))()}function ye(e){return e?.node}function be(e){return!!e}var z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=t((()=>{R(),z=l(),me(),pe(),oe(),_(),I(),B=n(),V=y(),H=u(),U={title:`Fragments/BAIArtifactRevisionTable`,component:F,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`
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
        `}}},argTypes:{artifactRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revisions`,table:{type:{summary:`BAIArtifactRevisionTableArtifactRevisionFragment$key`}}},latestRevisionFrgmt:{control:!1,description:`GraphQL fragment reference for latest revision indicator`,table:{type:{summary:`BAIArtifactRevisionTableLatestRevisionFragment$key | null | undefined`}}},customizeColumns:{control:!1,description:`Function to customize table columns. Receives base columns and returns customized columns.`,table:{type:{summary:`(baseColumns: BAIColumnType[]) => BAIColumnType[]`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=S[n]||S.en;return(0,H.jsx)(g,{locale:r,clientPromise:de,anonymousClientFactory:fe,children:(0,H.jsx)(e,{})})}]},W=e=>{let t=(0,z.c)(11),{customizeColumns:n,loading:r}=e,i;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(i={},t[0]=i):i=t[0];let{artifact:a}=(0,V.useLazyLoadQuery)(L,i),o;t[1]===a?.revisions?.edges?o=t[2]:(o=a?.revisions?.edges.map(ye).filter(be)??[],t[1]=a?.revisions?.edges,t[2]=o);let s=o,c=a?.latestVersion?.edges?.[0]?.node??null,l;t[3]===s.length?l=t[4]:(l={total:s.length,pageSize:10},t[3]=s.length,t[4]=l);let u;return t[5]!==n||t[6]!==c||t[7]!==r||t[8]!==s||t[9]!==l?(u=(0,H.jsx)(F,{artifactRevisionFrgmt:s,latestRevisionFrgmt:c,customizeColumns:n,loading:r,pagination:l}),t[5]=n,t[6]=c,t[7]=r,t[8]=s,t[9]=l,t[10]=u):u=t[10],u},G=(e,t={})=>({id:btoa(`ArtifactRevisionNode:revision-${e}`),version:`v1.${e}.0`,size:`${(e+1)*1024*1024*100}`,status:`SCANNED`,updatedAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),...t}),K={name:`Basic`,parameters:{docs:{description:{story:`Basic artifact revision table displaying multiple revisions with their statuses and metadata.`}}},render:e=>(0,H.jsx)(C,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1)},{node:G(2,{status:`PULLING`})},{node:G(3)},{node:G(4,{status:`VERIFYING`})},{node:G(5)}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{...e})})},q={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays artifact revisions with different statuses (SCANNED, PULLING, VERIFYING, FAILED, PULLED).`}}},render:()=>(0,H.jsx)(C,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1,{status:`SCANNED`,version:`v2.0.0`})},{node:G(2,{status:`PULLING`,version:`v1.9.0`})},{node:G(3,{status:`VERIFYING`,version:`v1.8.0`})},{node:G(4,{status:`FAILED`,version:`v1.7.0`})},{node:G(5,{status:`PULLED`,version:`v1.6.0`})}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{})})},J={name:`CustomColumns`,parameters:{docs:{description:{story:`Demonstrates column customization by adding an actions column to the table.`}}},render:()=>(0,H.jsx)(C,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1)},{node:G(2)},{node:G(3)}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{customizeColumns:e=>[...e,{key:`actions`,title:`Actions`,width:150,render:()=>(0,H.jsx)(x,{type:`primary`,size:`small`,children:`Download`})}]})})},Y={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the artifact revision table in a loading state with reduced opacity.`}}},render:()=>(0,H.jsx)(C,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1)},{node:G(2)}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{loading:!0})})},X={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the artifact revision table when no revisions are available.`}}},render:()=>(0,H.jsx)(C,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[]},latestVersion:{edges:[]}}})},children:(0,H.jsx)(W,{})})},Z={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case showing version history with latest revision indicator.`}}},render:()=>{let[e,t]=(0,B.useState)(null);return(0,H.jsxs)(`div`,{children:[(0,H.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,H.jsx)(`strong`,{children:`Selected Revision:`}),` `,e||`None selected`]}),(0,H.jsx)(C,{mockResolvers:{Query:()=>({artifact:{revisions:{edges:[{node:G(1,{version:`v2.1.0`,status:`SCANNED`,size:`524288000`})},{node:G(2,{version:`v2.0.1`,status:`PULLED`,size:`520093696`})},{node:G(3,{version:`v2.0.0`,status:`SCANNED`,size:`515899392`})},{node:G(4,{version:`v1.9.5`,status:`PULLING`,size:`511705088`})},{node:G(5,{version:`v1.9.0`,status:`SCANNED`,size:`507510784`})}]},latestVersion:{edges:[{node:{id:btoa(`ArtifactRevisionNode:revision-1`)}}]}}})},children:(0,H.jsx)(W,{customizeColumns:e=>[...e,{key:`actions`,title:`Actions`,width:120,render:(e,n)=>(0,H.jsx)(x,{type:`link`,size:`small`,onClick:()=>t(n.version),children:`Select`})}]})})]})}},Q=[`Default`,`DifferentStatuses`,`WithCustomColumns`,`Loading`,`Empty`,`RealWorldExample`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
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