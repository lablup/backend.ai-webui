import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./compiler-runtime-DU4U6aph.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./BAIFlex-Bj0wA43N.js";import{t as a}from"./react-relay-BQkexfz5.js";import{n as o,t as s}from"./BAIArtifactRevisionDownloadButton-DC-qwIKb.js";import{n as c,t as l}from"./RelayResolver-BB7zflQJ.js";var u;function d(){return(d=e((()=>{u=(function(){var e=[{kind:`Literal`,name:`first`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionDownloadButtonStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDownloadButtonFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifactRevisions(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactRevisionDownloadButtonStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifactRevisions(first:10,offset:0)`}]},params:{cacheID:`77a4d987273a48514738c15aca128a7e`,id:null,metadata:{},name:`BAIArtifactRevisionDownloadButtonStoriesQuery`,operationKind:`query`,text:`query BAIArtifactRevisionDownloadButtonStoriesQuery {
  artifactRevisions(offset: 0, first: 10) {
    edges {
      node {
        ...BAIArtifactRevisionDownloadButtonFragment
        id
      }
    }
  }
}

fragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {
  status
}
`}}})(),u.hash=`110e07e8baadc5bd84cb7bb1803ec55c`})))()}function f(e){return e.node}var p,m,h,g,_,v,y,b,x,S,C;function w(){return(w=e((()=>{d(),p=t(),c(),r(),o(),m=a(),h=n(),g={title:`Fragments/BAIArtifactRevisionDownloadButton`,component:s,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIArtifactRevisionDownloadButton** is a specialized download button for artifact revisions with automatic downloadability checks based on GraphQL fragment data.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`revisionsFrgmt\` | \`BAIArtifactRevisionDownloadButtonFragment$key\` | - | GraphQL fragment reference for revision data (required) |
| \`loading\` | \`boolean\` | \`false\` | Loading state (inherited from BAIButtonProps) |

## Downloadability Logic
The button automatically determines if revisions are downloadable:
- **Downloadable**: At least one revision with status === 'SCANNED'
- **Not Downloadable**: No revisions have status 'SCANNED'

## Visual States
- **Enabled**: Info colors (blue icon and background)
- **Disabled**: Disabled colors (gray)

For other props, refer to [BAIButton](?path=/docs/button-baibutton--docs).
        `}}},argTypes:{revisionsFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revision data`,table:{type:{summary:`BAIArtifactRevisionDownloadButtonFragment$key`}}},loading:{control:{type:`boolean`},description:`Loading state`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onClick:{action:`clicked`,description:`Click handler`,table:{type:{summary:`() => void`}}}}},_=e=>{let t=(0,p.c)(7),{loading:n,onClick:r}=e,i=n!==void 0&&n,a;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(a={},t[0]=a):a=t[0];let{artifactRevisions:o}=(0,m.useLazyLoadQuery)(u,a),c;t[1]===o?.edges?c=t[2]:(c=o?.edges?.map(f),t[1]=o?.edges,t[2]=c);let l=c,d;return t[3]!==i||t[4]!==r||t[5]!==l?(d=l&&l.length>0&&(0,h.jsx)(s,{revisionsFrgmt:l,loading:i,onClick:r}),t[3]=i,t[4]=r,t[5]=l,t[6]=d):d=t[6],d},v={name:`Basic`,args:{},parameters:{docs:{description:{story:`Revisions with SCANNED status are downloadable. The button appears in info colors (blue).`}}},render:e=>(0,h.jsx)(l,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`SCANNED`}},{node:{status:`READY`}}]})},children:(0,h.jsx)(_,{...e})})},y={name:`NotDownloadable`,args:{},parameters:{docs:{description:{story:`No revisions have SCANNED status, making them non-downloadable. The button is automatically disabled with gray styling.`}}},render:e=>(0,h.jsx)(l,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`READY`}},{node:{status:`PULLING`}}]})},children:(0,h.jsx)(_,{...e})})},b={name:`MixedStatus`,args:{},parameters:{docs:{description:{story:`Mix of SCANNED and non-SCANNED revisions. The button is enabled because at least one revision is downloadable.`}}},render:e=>(0,h.jsx)(l,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`READY`}},{node:{status:`SCANNED`}},{node:{status:`PULLING`}}]})},children:(0,h.jsx)(_,{...e})})},x={name:`LoadingState`,args:{loading:!0},parameters:{docs:{description:{story:`Button in loading state during download operation.`}}},render:e=>(0,h.jsx)(l,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`SCANNED`}}]})},children:(0,h.jsx)(_,{...e})})},S={name:`AllStates`,parameters:{docs:{description:{story:`Comparison of all button states: downloadable, not downloadable, and loading.`}}},render:()=>(0,h.jsxs)(i,{direction:`column`,gap:`md`,children:[(0,h.jsxs)(i,{align:`center`,gap:`sm`,children:[(0,h.jsx)(`span`,{style:{width:140},children:`Downloadable:`}),(0,h.jsx)(l,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`SCANNED`}}]})},children:(0,h.jsx)(_,{})})]}),(0,h.jsxs)(i,{align:`center`,gap:`sm`,children:[(0,h.jsx)(`span`,{style:{width:140},children:`Not Downloadable:`}),(0,h.jsx)(l,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`READY`}}]})},children:(0,h.jsx)(_,{})})]}),(0,h.jsxs)(i,{align:`center`,gap:`sm`,children:[(0,h.jsx)(`span`,{style:{width:140},children:`Loading:`}),(0,h.jsx)(l,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`SCANNED`}}]})},children:(0,h.jsx)(_,{loading:!0})})]})]})},C=[`Default`,`NotDownloadable`,`MixedStatus`,`Loading`,`AllStates`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'Revisions with SCANNED status are downloadable. The button appears in info colors (blue).'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          status: 'SCANNED'
        }
      }, {
        node: {
          status: 'READY'
        }
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...v.parameters?.docs?.source},description:{story:`Downloadable revisions - button is enabled with info styling`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  name: 'NotDownloadable',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'No revisions have SCANNED status, making them non-downloadable. The button is automatically disabled with gray styling.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          status: 'READY'
        }
      }, {
        node: {
          status: 'PULLING'
        }
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...y.parameters?.docs?.source},description:{story:`No SCANNED revisions - button is disabled`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  name: 'MixedStatus',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'Mix of SCANNED and non-SCANNED revisions. The button is enabled because at least one revision is downloadable.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          status: 'READY'
        }
      }, {
        node: {
          status: 'SCANNED'
        }
      }, {
        node: {
          status: 'PULLING'
        }
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...b.parameters?.docs?.source},description:{story:`Mixed status revisions - button is enabled if at least one is SCANNED`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  name: 'LoadingState',
  args: {
    loading: true
  },
  parameters: {
    docs: {
      description: {
        story: 'Button in loading state during download operation.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          status: 'SCANNED'
        }
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...x.parameters?.docs?.source},description:{story:`Loading state`,...x.parameters?.docs?.description}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  name: 'AllStates',
  parameters: {
    docs: {
      description: {
        story: 'Comparison of all button states: downloadable, not downloadable, and loading.'
      }
    }
  },
  render: () => <BAIFlex direction="column" gap="md">
      <BAIFlex align="center" gap="sm">
        <span style={{
        width: 140
      }}>Downloadable:</span>
        <RelayResolver mockResolvers={{
        ArtifactRevisionConnection: () => ({
          edges: [{
            node: {
              status: 'SCANNED'
            }
          }]
        })
      }}>
          <QueryResolver />
        </RelayResolver>
      </BAIFlex>

      <BAIFlex align="center" gap="sm">
        <span style={{
        width: 140
      }}>Not Downloadable:</span>
        <RelayResolver mockResolvers={{
        ArtifactRevisionConnection: () => ({
          edges: [{
            node: {
              status: 'READY'
            }
          }]
        })
      }}>
          <QueryResolver />
        </RelayResolver>
      </BAIFlex>

      <BAIFlex align="center" gap="sm">
        <span style={{
        width: 140
      }}>Loading:</span>
        <RelayResolver mockResolvers={{
        ArtifactRevisionConnection: () => ({
          edges: [{
            node: {
              status: 'SCANNED'
            }
          }]
        })
      }}>
          <QueryResolver loading />
        </RelayResolver>
      </BAIFlex>
    </BAIFlex>
}`,...S.parameters?.docs?.source},description:{story:`Comparison of all states`,...S.parameters?.docs?.description}}}})))()}w();export{S as AllStates,v as Default,x as Loading,b as MixedStatus,y as NotDownloadable,C as __namedExportsOrder,g as default};