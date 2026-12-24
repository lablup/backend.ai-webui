import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./omit-CntEYmYa.js";import{t as r}from"./compiler-runtime-DU4U6aph.js";import{t as i}from"./jsx-runtime-MKhVqBIO.js";import{n as a,t as o}from"./trash-FTNL_zRp.js";import{d as s,l as c}from"./touchPresentation-D4qcB20E.js";import{n as l,t as u}from"./BAIFlex-Bj0wA43N.js";import{t as d}from"./react-relay-BQkexfz5.js";import{n as f,t as p}from"./BAIButton-BViMRQz1.js";import{n as m,t as h}from"./RelayResolver-BB7zflQJ.js";var g;function _(){return(_=e((()=>{g={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIArtifactRevisionDeleteButtonFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},g.hash=`de15aa32192b0f0d63e3bd7f5f90d2b6`})))()}function v(e){return e.status!==`SCANNED`&&e.status!==`PULLING`}var y,b,x,S;function C(){return(C=e((()=>{_(),y=r(),f(),c(),n(),a(),b=d(),x=i(),S=e=>{let n=(0,y.c)(3),{revisionsFrgmt:r,...i}=e,{token:a}=s(),c=(0,b.useFragment)(g,r),l;n[0]===c?l=n[1]:(l=c.some(v),n[0]=c,n[1]=l);let u=l,d=i.disabled||i.loading||!u,f;return n[2]===Symbol.for(`react.memo_cache_sentinel`)?(f=(0,x.jsx)(o,{size:`1em`}),n[2]=f):f=n[2],(0,x.jsx)(p,{icon:f,disabled:d,type:`text`,style:{color:a(d?`--color-text-disabled`:`--color-error`),background:a(d?`--color-bg-container-disabled`:`--color-error-bg`),...i.style},...t(i,[`style`,`disabled`,`loading`])})}})))()}var w;function T(){return(T=e((()=>{w=(function(){var e=[{kind:`Literal`,name:`first`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionDeleteButtonStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDeleteButtonFragment`}],storageKey:null}],storageKey:null}],storageKey:`artifactRevisions(first:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactRevisionDeleteButtonStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevisionConnection`,kind:`LinkedField`,name:`artifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevisionEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`artifactRevisions(first:10,offset:0)`}]},params:{cacheID:`f9256d5d3a660072ce8d48a252703e6f`,id:null,metadata:{},name:`BAIArtifactRevisionDeleteButtonStoriesQuery`,operationKind:`query`,text:`query BAIArtifactRevisionDeleteButtonStoriesQuery {
  artifactRevisions(offset: 0, first: 10) {
    edges {
      node {
        ...BAIArtifactRevisionDeleteButtonFragment
        id
      }
    }
  }
}

fragment BAIArtifactRevisionDeleteButtonFragment on ArtifactRevision {
  status
}
`}}})(),w.hash=`9ca7f892cff7056588b89ee6cae001e2`})))()}function E(e){return e.node}var D,O,k,A,j,M,N,P,F,I,L;function R(){return(R=e((()=>{T(),D=r(),m(),l(),C(),O=d(),k=i(),A={title:`Fragments/BAIArtifactRevisionDeleteButton`,component:S,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIArtifactRevisionDeleteButton** is a specialized delete button for artifact revisions with automatic deletability checks based on GraphQL fragment data.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`revisionsFrgmt\` | \`BAIArtifactRevisionDeleteButtonFragment$key\` | - | GraphQL fragment reference for revision data (required) |
| \`loading\` | \`boolean\` | \`false\` | Loading state (inherited from BAIButtonProps) |

## Deletability Logic
The button automatically determines if revisions are deletable:
- **Deletable**: At least one revision with status !== 'SCANNED' && status !== 'PULLING'
- **Not Deletable**: All revisions have status 'SCANNED' or 'PULLING'

## Visual States
- **Enabled**: Error colors (red icon and background)
- **Disabled**: Disabled colors (gray)

For other props, refer to [BAIButton](?path=/docs/button-baibutton--docs).
        `}}},argTypes:{revisionsFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revision data`,table:{type:{summary:`BAIArtifactRevisionDeleteButtonFragment$key`}}},loading:{control:{type:`boolean`},description:`Loading state`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onClick:{action:`clicked`,description:`Click handler`,table:{type:{summary:`() => void`}}}}},j=e=>{let t=(0,D.c)(7),{loading:n,onClick:r}=e,i=n!==void 0&&n,a;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(a={},t[0]=a):a=t[0];let{artifactRevisions:o}=(0,O.useLazyLoadQuery)(w,a),s;t[1]===o?.edges?s=t[2]:(s=o?.edges?.map(E),t[1]=o?.edges,t[2]=s);let c=s,l;return t[3]!==i||t[4]!==r||t[5]!==c?(l=c&&c.length>0&&(0,k.jsx)(S,{revisionsFrgmt:c,loading:i,onClick:r}),t[3]=i,t[4]=r,t[5]=c,t[6]=l):l=t[6],l},M={name:`Basic`,args:{},parameters:{docs:{description:{story:`Revisions with deletable status (not SCANNED or PULLING). The button appears in error colors (red).`}}},render:e=>(0,k.jsx)(h,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`READY`}},{node:{status:`FAILED`}}]})},children:(0,k.jsx)(j,{...e})})},N={name:`NotDeletable`,args:{},parameters:{docs:{description:{story:`All revisions are SCANNED or PULLING, making them non-deletable. The button is automatically disabled with gray styling.`}}},render:e=>(0,k.jsx)(h,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`SCANNED`}},{node:{status:`PULLING`}}]})},children:(0,k.jsx)(j,{...e})})},P={name:`MixedStatus`,args:{},parameters:{docs:{description:{story:`Mix of deletable and non-deletable revisions. The button is enabled because at least one revision is deletable.`}}},render:e=>(0,k.jsx)(h,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`SCANNED`}},{node:{status:`READY`}},{node:{status:`PULLING`}}]})},children:(0,k.jsx)(j,{...e})})},F={name:`LoadingState`,args:{loading:!0},parameters:{docs:{description:{story:`Button in loading state during deletion operation.`}}},render:e=>(0,k.jsx)(h,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`READY`}}]})},children:(0,k.jsx)(j,{...e})})},I={name:`AllStates`,parameters:{docs:{description:{story:`Comparison of all button states: deletable, not deletable, and loading.`}}},render:()=>(0,k.jsxs)(u,{direction:`column`,gap:`md`,children:[(0,k.jsxs)(u,{align:`center`,gap:`sm`,children:[(0,k.jsx)(`span`,{style:{width:120},children:`Deletable:`}),(0,k.jsx)(h,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`READY`}}]})},children:(0,k.jsx)(j,{})})]}),(0,k.jsxs)(u,{align:`center`,gap:`sm`,children:[(0,k.jsx)(`span`,{style:{width:120},children:`Not Deletable:`}),(0,k.jsx)(h,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`SCANNED`}}]})},children:(0,k.jsx)(j,{})})]}),(0,k.jsxs)(u,{align:`center`,gap:`sm`,children:[(0,k.jsx)(`span`,{style:{width:120},children:`Loading:`}),(0,k.jsx)(h,{mockResolvers:{ArtifactRevisionConnection:()=>({edges:[{node:{status:`READY`}}]})},children:(0,k.jsx)(j,{loading:!0})})]})]})},L=[`Default`,`NotDeletable`,`MixedStatus`,`Loading`,`AllStates`],M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'Revisions with deletable status (not SCANNED or PULLING). The button appears in error colors (red).'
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
          status: 'FAILED'
        }
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...M.parameters?.docs?.source},description:{story:`Deletable revisions - button is enabled with error styling`,...M.parameters?.docs?.description}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  name: 'NotDeletable',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'All revisions are SCANNED or PULLING, making them non-deletable. The button is automatically disabled with gray styling.'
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
          status: 'PULLING'
        }
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...N.parameters?.docs?.source},description:{story:`All revisions are SCANNED or PULLING - button is disabled`,...N.parameters?.docs?.description}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  name: 'MixedStatus',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'Mix of deletable and non-deletable revisions. The button is enabled because at least one revision is deletable.'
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
      }, {
        node: {
          status: 'PULLING'
        }
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...P.parameters?.docs?.source},description:{story:`Mixed status revisions - button is enabled if at least one is deletable`,...P.parameters?.docs?.description}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: 'LoadingState',
  args: {
    loading: true
  },
  parameters: {
    docs: {
      description: {
        story: 'Button in loading state during deletion operation.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevisionConnection: () => ({
      edges: [{
        node: {
          status: 'READY'
        }
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...F.parameters?.docs?.source},description:{story:`Loading state`,...F.parameters?.docs?.description}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: 'AllStates',
  parameters: {
    docs: {
      description: {
        story: 'Comparison of all button states: deletable, not deletable, and loading.'
      }
    }
  },
  render: () => <BAIFlex direction="column" gap="md">
      <BAIFlex align="center" gap="sm">
        <span style={{
        width: 120
      }}>Deletable:</span>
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
        width: 120
      }}>Not Deletable:</span>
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
        width: 120
      }}>Loading:</span>
        <RelayResolver mockResolvers={{
        ArtifactRevisionConnection: () => ({
          edges: [{
            node: {
              status: 'READY'
            }
          }]
        })
      }}>
          <QueryResolver loading />
        </RelayResolver>
      </BAIFlex>
    </BAIFlex>
}`,...I.parameters?.docs?.source},description:{story:`Comparison of all states`,...I.parameters?.docs?.description}}}})))()}R();export{I as AllStates,M as Default,F as Loading,P as MixedStatus,N as NotDeletable,L as __namedExportsOrder,A as default};