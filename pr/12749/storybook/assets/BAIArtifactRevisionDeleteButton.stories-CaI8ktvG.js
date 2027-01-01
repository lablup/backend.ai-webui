import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./omit-CntEYmYa.js";import{t as r}from"./jsx-runtime-MKhVqBIO.js";import{n as i,t as a}from"./trash-FTNL_zRp.js";import{g as o,m as s}from"./interactionModality-DfUZCg1M.js";import{n as c,t as l}from"./BAIFlex-DnaoYTJ1.js";import{t as u}from"./react-relay-CDKBZFrB.js";import{n as d,t as f}from"./BAIButton-BVcfjd96.js";import{a as p,i as m}from"./artifactHelpers-B_grDP5K.js";import{n as h,t as g}from"./RelayResolver-BK8h-MjU.js";var _;function v(){return(v=e((()=>{_={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIArtifactRevisionDeleteButtonFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null}],type:`ArtifactRevision`,abstractKey:null},_.hash=`9d53035fa58d3db5021b42044b45fdb4`})))()}var y,b,x;function S(){return(S=e((()=>{v(),d(),m(),s(),n(),i(),y=u(),b=r(),x=({revisionsFrgmt:e,...n})=>{let{token:r}=o(),i=(0,y.useFragment)(_,e).some(e=>p(e)),s=n.disabled||n.loading||!i;return(0,b.jsx)(f,{icon:(0,b.jsx)(a,{size:`1em`}),disabled:s,type:`text`,style:{color:r(s?`--color-text-disabled`:`--color-error`),background:r(s?`--color-bg-container-disabled`:`--color-error-bg`),...n.style},...t(n,[`style`,`disabled`,`loading`])})}})))()}var C;function w(){return(w=e((()=>{C=(function(){var e=[{kind:`Literal`,name:`limit`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionDeleteButtonStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`adminArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDeleteButtonFragment`}],storageKey:null}],storageKey:`adminArtifactRevisions(limit:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactRevisionDeleteButtonStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`adminArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:null}],storageKey:`adminArtifactRevisions(limit:10,offset:0)`}]},params:{cacheID:`43090164ddf4edf74a659f10a003678d`,id:null,metadata:{},name:`BAIArtifactRevisionDeleteButtonStoriesQuery`,operationKind:`query`,text:`query BAIArtifactRevisionDeleteButtonStoriesQuery {
  adminArtifactRevisions(offset: 0, limit: 10) {
    items {
      ...BAIArtifactRevisionDeleteButtonFragment
      id
    }
  }
}

fragment BAIArtifactRevisionDeleteButtonFragment on ArtifactRevision {
  state
  desiredState
}
`}}})(),C.hash=`f49dbbc7d4d06f936d241e972c261998`})))()}var T,E,D,O,k,A,j,M,N,P;function F(){return(F=e((()=>{w(),h(),c(),S(),T=u(),E=r(),D={title:`Fragments/BAIArtifactRevisionDeleteButton`,component:x,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIArtifactRevisionDeleteButton** is a specialized delete button for artifact revisions with automatic deletability checks based on GraphQL fragment data.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`revisionsFrgmt\` | \`BAIArtifactRevisionDeleteButtonFragment$key\` | - | GraphQL fragment reference for revision data (required) |
| \`loading\` | \`boolean\` | \`false\` | Loading state (inherited from BAIButtonProps) |

## Deletability Logic
The button automatically determines if revisions are deletable:
- **Deletable**: At least one revision with state NEEDS_APPROVAL, AVAILABLE, FAILED or REJECTED
- **Not Deletable**: Every revision is in another state (SCANNED, PULLING, VERIFYING or CLEANING)

## Visual States
- **Enabled**: Error colors (red icon and background)
- **Disabled**: Disabled colors (gray)

For other props, refer to [BAIButton](?path=/docs/button-baibutton--docs).
        `}}},argTypes:{revisionsFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revision data`,table:{type:{summary:`BAIArtifactRevisionDeleteButtonFragment$key`}}},loading:{control:{type:`boolean`},description:`Loading state`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onClick:{action:`clicked`,description:`Click handler`,table:{type:{summary:`() => void`}}}}},O=({loading:e=!1,onClick:t})=>{let{adminArtifactRevisions:n}=(0,T.useLazyLoadQuery)(C,{}),r=n?.items;return r&&r.length>0&&(0,E.jsx)(x,{revisionsFrgmt:r,loading:e,onClick:t})},k={name:`Basic`,args:{},parameters:{docs:{description:{story:`Revisions with a deletable state (AVAILABLE, FAILED, NEEDS_APPROVAL or REJECTED). The button appears in error colors (red).`}}},render:e=>(0,E.jsx)(g,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`AVAILABLE`,desiredState:null},{state:`FAILED`,desiredState:null}]})},children:(0,E.jsx)(O,{...e})})},A={name:`NotDeletable`,args:{},parameters:{docs:{description:{story:`No revision is in a deletable state, making them non-deletable. The button is automatically disabled with gray styling.`}}},render:e=>(0,E.jsx)(g,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`SCANNED`,desiredState:null},{state:`PULLING`,desiredState:null}]})},children:(0,E.jsx)(O,{...e})})},j={name:`MixedStatus`,args:{},parameters:{docs:{description:{story:`Mix of deletable and non-deletable revisions. The button is enabled because at least one revision is deletable.`}}},render:e=>(0,E.jsx)(g,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`SCANNED`,desiredState:null},{state:`AVAILABLE`,desiredState:null},{state:`PULLING`,desiredState:null}]})},children:(0,E.jsx)(O,{...e})})},M={name:`LoadingState`,args:{loading:!0},parameters:{docs:{description:{story:`Button in loading state during deletion operation.`}}},render:e=>(0,E.jsx)(g,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`AVAILABLE`,desiredState:null}]})},children:(0,E.jsx)(O,{...e})})},N={name:`AllStates`,parameters:{docs:{description:{story:`Comparison of all button states: deletable, not deletable, and loading.`}}},render:()=>(0,E.jsxs)(l,{direction:`column`,gap:`md`,children:[(0,E.jsxs)(l,{align:`center`,gap:`sm`,children:[(0,E.jsx)(`span`,{style:{width:120},children:`Deletable:`}),(0,E.jsx)(g,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`AVAILABLE`,desiredState:null}]})},children:(0,E.jsx)(O,{})})]}),(0,E.jsxs)(l,{align:`center`,gap:`sm`,children:[(0,E.jsx)(`span`,{style:{width:120},children:`Not Deletable:`}),(0,E.jsx)(g,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`SCANNED`,desiredState:null}]})},children:(0,E.jsx)(O,{})})]}),(0,E.jsxs)(l,{align:`center`,gap:`sm`,children:[(0,E.jsx)(`span`,{style:{width:120},children:`Loading:`}),(0,E.jsx)(g,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`AVAILABLE`,desiredState:null}]})},children:(0,E.jsx)(O,{loading:!0})})]})]})},P=[`Default`,`NotDeletable`,`MixedStatus`,`Loading`,`AllStates`],k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'Revisions with a deletable state (AVAILABLE, FAILED, NEEDS_APPROVAL or REJECTED). The button appears in error colors (red).'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevisionPage: () => ({
      items: [{
        state: 'AVAILABLE',
        desiredState: null
      }, {
        state: 'FAILED',
        desiredState: null
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...k.parameters?.docs?.source},description:{story:`Deletable revisions - button is enabled with error styling`,...k.parameters?.docs?.description}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  name: 'NotDeletable',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'No revision is in a deletable state, making them non-deletable. The button is automatically disabled with gray styling.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevisionPage: () => ({
      items: [{
        state: 'SCANNED',
        desiredState: null
      }, {
        state: 'PULLING',
        desiredState: null
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...A.parameters?.docs?.source},description:{story:`No revision is in a deletable state - button is disabled`,...A.parameters?.docs?.description}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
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
    ArtifactRevisionPage: () => ({
      items: [{
        state: 'SCANNED',
        desiredState: null
      }, {
        state: 'AVAILABLE',
        desiredState: null
      }, {
        state: 'PULLING',
        desiredState: null
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...j.parameters?.docs?.source},description:{story:`Mixed status revisions - button is enabled if at least one is deletable`,...j.parameters?.docs?.description}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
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
    ArtifactRevisionPage: () => ({
      items: [{
        state: 'AVAILABLE',
        desiredState: null
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...M.parameters?.docs?.source},description:{story:`Loading state`,...M.parameters?.docs?.description}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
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
        ArtifactRevisionPage: () => ({
          items: [{
            state: 'AVAILABLE',
            desiredState: null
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
        ArtifactRevisionPage: () => ({
          items: [{
            state: 'SCANNED',
            desiredState: null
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
        ArtifactRevisionPage: () => ({
          items: [{
            state: 'AVAILABLE',
            desiredState: null
          }]
        })
      }}>
          <QueryResolver loading />
        </RelayResolver>
      </BAIFlex>
    </BAIFlex>
}`,...N.parameters?.docs?.source},description:{story:`Comparison of all states`,...N.parameters?.docs?.description}}}})))()}F();export{N as AllStates,k as Default,M as Loading,j as MixedStatus,A as NotDeletable,P as __namedExportsOrder,D as default};