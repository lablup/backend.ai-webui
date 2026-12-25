import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./BAIFlex-DnaoYTJ1.js";import{t as i}from"./react-relay-CDKBZFrB.js";import{n as a,t as o}from"./BAIArtifactRevisionDownloadButton-BMmxXht0.js";import{n as s,t as c}from"./RelayResolver-BK8h-MjU.js";var l;function u(){return(u=e((()=>{l=(function(){var e=[{kind:`Literal`,name:`limit`,value:10},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactRevisionDownloadButtonStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`adminArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactRevisionDownloadButtonFragment`}],storageKey:null}],storageKey:`adminArtifactRevisions(limit:10,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactRevisionDownloadButtonStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevisionPage`,kind:`LinkedField`,name:`adminArtifactRevisions`,plural:!1,selections:[{alias:null,args:null,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:null}],storageKey:`adminArtifactRevisions(limit:10,offset:0)`}]},params:{cacheID:`0320c45f11b09b41b62fdad1fc22e709`,id:null,metadata:{},name:`BAIArtifactRevisionDownloadButtonStoriesQuery`,operationKind:`query`,text:`query BAIArtifactRevisionDownloadButtonStoriesQuery {
  adminArtifactRevisions(offset: 0, limit: 10) {
    items {
      ...BAIArtifactRevisionDownloadButtonFragment
      id
    }
  }
}

fragment BAIArtifactRevisionDownloadButtonFragment on ArtifactRevision {
  state
  desiredState
}
`}}})(),l.hash=`5e5dd0e09b2909ef68a831225cf31954`})))()}var d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{u(),s(),n(),a(),d=i(),f=t(),p={title:`Fragments/BAIArtifactRevisionDownloadButton`,component:o,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIArtifactRevisionDownloadButton** is a specialized download button for artifact revisions with automatic downloadability checks based on GraphQL fragment data.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`revisionsFrgmt\` | \`BAIArtifactRevisionDownloadButtonFragment$key\` | - | GraphQL fragment reference for revision data (required) |
| \`loading\` | \`boolean\` | \`false\` | Loading state (inherited from BAIButtonProps) |

## Downloadability Logic
The button automatically determines if revisions are downloadable:
- **Downloadable**: At least one revision with state === 'SCANNED'
- **Not Downloadable**: No revisions have state 'SCANNED'

## Visual States
- **Enabled**: Info colors (blue icon and background)
- **Disabled**: Disabled colors (gray)

For other props, refer to [BAIButton](?path=/docs/button-baibutton--docs).
        `}}},argTypes:{revisionsFrgmt:{control:!1,description:`GraphQL fragment reference for artifact revision data`,table:{type:{summary:`BAIArtifactRevisionDownloadButtonFragment$key`}}},loading:{control:{type:`boolean`},description:`Loading state`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onClick:{action:`clicked`,description:`Click handler`,table:{type:{summary:`() => void`}}}}},m=({loading:e=!1,onClick:t})=>{let{adminArtifactRevisions:n}=(0,d.useLazyLoadQuery)(l,{}),r=n?.items;return r&&r.length>0&&(0,f.jsx)(o,{revisionsFrgmt:r,loading:e,onClick:t})},h={name:`Basic`,args:{},parameters:{docs:{description:{story:`Revisions with SCANNED state are downloadable. The button appears in info colors (blue).`}}},render:e=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`SCANNED`,desiredState:null},{state:`AVAILABLE`,desiredState:null}]})},children:(0,f.jsx)(m,{...e})})},g={name:`NotDownloadable`,args:{},parameters:{docs:{description:{story:`No revisions have SCANNED state, making them non-downloadable. The button is automatically disabled with gray styling.`}}},render:e=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`AVAILABLE`,desiredState:null},{state:`PULLING`,desiredState:null}]})},children:(0,f.jsx)(m,{...e})})},_={name:`MixedStatus`,args:{},parameters:{docs:{description:{story:`Mix of SCANNED and non-SCANNED revisions. The button is enabled because at least one revision is downloadable.`}}},render:e=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`AVAILABLE`,desiredState:null},{state:`SCANNED`,desiredState:null},{state:`PULLING`,desiredState:null}]})},children:(0,f.jsx)(m,{...e})})},v={name:`LoadingState`,args:{loading:!0},parameters:{docs:{description:{story:`Button in loading state during download operation.`}}},render:e=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`SCANNED`,desiredState:null}]})},children:(0,f.jsx)(m,{...e})})},y={name:`AllStates`,parameters:{docs:{description:{story:`Comparison of all button states: downloadable, not downloadable, and loading.`}}},render:()=>(0,f.jsxs)(r,{direction:`column`,gap:`md`,children:[(0,f.jsxs)(r,{align:`center`,gap:`sm`,children:[(0,f.jsx)(`span`,{style:{width:140},children:`Downloadable:`}),(0,f.jsx)(c,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`SCANNED`,desiredState:null}]})},children:(0,f.jsx)(m,{})})]}),(0,f.jsxs)(r,{align:`center`,gap:`sm`,children:[(0,f.jsx)(`span`,{style:{width:140},children:`Not Downloadable:`}),(0,f.jsx)(c,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`AVAILABLE`,desiredState:null}]})},children:(0,f.jsx)(m,{})})]}),(0,f.jsxs)(r,{align:`center`,gap:`sm`,children:[(0,f.jsx)(`span`,{style:{width:140},children:`Loading:`}),(0,f.jsx)(c,{mockResolvers:{ArtifactRevisionPage:()=>({items:[{state:`SCANNED`,desiredState:null}]})},children:(0,f.jsx)(m,{loading:!0})})]})]})},b=[`Default`,`NotDownloadable`,`MixedStatus`,`Loading`,`AllStates`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'Revisions with SCANNED state are downloadable. The button appears in info colors (blue).'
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
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...h.parameters?.docs?.source},description:{story:`Downloadable revisions - button is enabled with info styling`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  name: 'NotDownloadable',
  args: {},
  parameters: {
    docs: {
      description: {
        story: 'No revisions have SCANNED state, making them non-downloadable. The button is automatically disabled with gray styling.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    ArtifactRevisionPage: () => ({
      items: [{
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
}`,...g.parameters?.docs?.source},description:{story:`No SCANNED revisions - button is disabled`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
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
    ArtifactRevisionPage: () => ({
      items: [{
        state: 'AVAILABLE',
        desiredState: null
      }, {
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
}`,..._.parameters?.docs?.source},description:{story:`Mixed status revisions - button is enabled if at least one is SCANNED`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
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
    ArtifactRevisionPage: () => ({
      items: [{
        state: 'SCANNED',
        desiredState: null
      }]
    })
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...v.parameters?.docs?.source},description:{story:`Loading state`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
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
        width: 140
      }}>Not Downloadable:</span>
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
        width: 140
      }}>Loading:</span>
        <RelayResolver mockResolvers={{
        ArtifactRevisionPage: () => ({
          items: [{
            state: 'SCANNED',
            desiredState: null
          }]
        })
      }}>
          <QueryResolver loading />
        </RelayResolver>
      </BAIFlex>
    </BAIFlex>
}`,...y.parameters?.docs?.source},description:{story:`Comparison of all states`,...y.parameters?.docs?.description}}}})))()}x();export{y as AllStates,h as Default,v as Loading,_ as MixedStatus,g as NotDownloadable,b as __namedExportsOrder,p as default};