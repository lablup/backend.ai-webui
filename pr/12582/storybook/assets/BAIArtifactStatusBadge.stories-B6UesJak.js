import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./BAIFlex-DnaoYTJ1.js";import{t as i}from"./react-relay-CDKBZFrB.js";import{n as a,t as o}from"./BAIArtifactStatusBadge-CRdiddCX.js";import{n as s,t as c}from"./RelayResolver-BK8h-MjU.js";var l;function u(){return(u=e((()=>{l=(function(){var e=[{kind:`Literal`,name:`id`,value:`00000000-0000-4000-8000-000000000001`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactStatusBadgeStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`}],storageKey:`artifactRevision(id:"00000000-0000-4000-8000-000000000001")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactStatusBadgeStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`state`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`desiredState`,storageKey:null},{alias:null,args:null,concreteType:`ArtifactImportProgress`,kind:`LinkedField`,name:`progress`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalBytes`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`downloadedBytes`,storageKey:null}],storageKey:null}],storageKey:`artifactRevision(id:"00000000-0000-4000-8000-000000000001")`}]},params:{cacheID:`d69dd1e9b21fe8cc3c4f172fc3f72ac0`,id:null,metadata:{},name:`BAIArtifactStatusBadgeStoriesQuery`,operationKind:`query`,text:`query BAIArtifactStatusBadgeStoriesQuery {
  artifactRevision(id: "00000000-0000-4000-8000-000000000001") {
    ...BAIArtifactStatusBadgeFragment
    id
  }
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
`}}})(),l.hash=`4c2224bd5bee43822a29ca9c191f8bda`})))()}var d,f,p,m,h,g,_,v,y,b,x,S,C,w,T,E;function D(){return(D=e((()=>{u(),s(),n(),a(),d=i(),f=t(),p={title:`Fragments/BAIArtifactStatusBadge`,component:o,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIArtifactStatusBadge** displays the status of an artifact revision.

## Features
- Displays artifact revision status as a Badge
- Supports all artifact status types (SCANNED, PULLING, VERIFYING, NEEDS_APPROVAL, AVAILABLE, FAILED, REJECTED, CLEANING)
- Uses Relay fragment for data fetching

## Usage
\`\`\`tsx
<BAIArtifactStatusBadge artifactRevisionFrgmt={artifactRevision} />
\`\`\`

## Props
| Name | Type | Description |
|------|------|-------------|
| \`artifactRevisionFrgmt\` | \`BAIArtifactStatusBadgeFragment$key\` | Relay fragment reference for artifact revision |
        `}}}},m=()=>{let{artifactRevision:e}=(0,d.useLazyLoadQuery)(l,{});return e&&(0,f.jsx)(o,{artifactRevisionFrgmt:e})},h={name:`Available`,parameters:{docs:{description:{story:`Displays an artifact revision with AVAILABLE status.`}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`AVAILABLE`,desiredState:null,progress:null})},children:(0,f.jsx)(m,{})})},g={parameters:{docs:{description:{story:`Displays an artifact revision with PULLING status.`}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`PULLING`,desiredState:null,progress:null})},children:(0,f.jsx)(m,{})})},_={parameters:{docs:{description:{story:`Displays an artifact revision with CLEANING status.`}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`CLEANING`})},children:(0,f.jsx)(m,{})})},v={parameters:{docs:{description:{story:`Displays an artifact revision with VERIFYING status.`}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`VERIFYING`,desiredState:null,progress:null})},children:(0,f.jsx)(m,{})})},y={parameters:{docs:{description:{story:`Displays an artifact revision with SCANNED status.`}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`SCANNED`,desiredState:null,progress:null})},children:(0,f.jsx)(m,{})})},b={parameters:{docs:{description:{story:`Displays an artifact revision with NEEDS_APPROVAL status.`}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`NEEDS_APPROVAL`,desiredState:null,progress:null})},children:(0,f.jsx)(m,{})})},x={parameters:{docs:{description:{story:`Displays an artifact revision with REJECTED status.`}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`REJECTED`,desiredState:null,progress:null})},children:(0,f.jsx)(m,{})})},S={parameters:{docs:{description:{story:`Displays an artifact revision with FAILED status.`}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`FAILED`,desiredState:null,progress:null})},children:(0,f.jsx)(m,{})})},C={parameters:{docs:{description:{story:`Displays all available artifact status variants.`}}},render:()=>(0,f.jsx)(r,{direction:`column`,gap:`md`,children:[`AVAILABLE`,`PULLING`,`CLEANING`,`VERIFYING`,`SCANNED`,`NEEDS_APPROVAL`,`REJECTED`,`FAILED`].map(e=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:e,desiredState:null,progress:null})},children:(0,f.jsx)(m,{})},e))})},w={parameters:{docs:{description:{story:"Displays the downloaded share next to PULLING, from `progress`."}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`PULLING`,desiredState:`AVAILABLE`,progress:{totalBytes:1e3,downloadedBytes:420}})},children:(0,f.jsx)(m,{})})},T={parameters:{docs:{description:{story:"Displays the target (`desiredState`) after the state while a request is not carried out yet."}}},render:()=>(0,f.jsx)(c,{mockResolvers:{ArtifactRevision:()=>({state:`CLEANING`,desiredState:`SCANNED`,progress:null})},children:(0,f.jsx)(m,{})})},E=[`Default`,`Pulling`,`Cleaning`,`Verifying`,`Scanned`,`NeedsApproval`,`Rejected`,`Failed`,`AllStatuses`,`PullingWithProgress`,`RequestPending`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  name: 'Available',
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with AVAILABLE status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        state: 'AVAILABLE',
        desiredState: null,
        progress: null
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...h.parameters?.docs?.source},description:{story:`Default story showing AVAILABLE status.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with PULLING status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        state: 'PULLING',
        desiredState: null,
        progress: null
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...g.parameters?.docs?.source},description:{story:`Story showing PULLING status.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with CLEANING status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        state: 'CLEANING'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,..._.parameters?.docs?.source},description:{story:`Story showing CLEANING status.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with VERIFYING status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        state: 'VERIFYING',
        desiredState: null,
        progress: null
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...v.parameters?.docs?.source},description:{story:`Story showing VERIFYING status.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with SCANNED status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        state: 'SCANNED',
        desiredState: null,
        progress: null
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...y.parameters?.docs?.source},description:{story:`Story showing SCANNED status.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with NEEDS_APPROVAL status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        state: 'NEEDS_APPROVAL',
        desiredState: null,
        progress: null
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...b.parameters?.docs?.source},description:{story:`Story showing NEEDS_APPROVAL status.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with REJECTED status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        state: 'REJECTED',
        desiredState: null,
        progress: null
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...x.parameters?.docs?.source},description:{story:`Story showing REJECTED status.`,...x.parameters?.docs?.description}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with FAILED status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        state: 'FAILED',
        desiredState: null,
        progress: null
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...S.parameters?.docs?.source},description:{story:`Story showing FAILED status.`,...S.parameters?.docs?.description}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays all available artifact status variants.'
      }
    }
  },
  render: () => {
    const statuses = ['AVAILABLE', 'PULLING', 'CLEANING', 'VERIFYING', 'SCANNED', 'NEEDS_APPROVAL', 'REJECTED', 'FAILED'] as const;
    return <BAIFlex direction="column" gap="md">
        {statuses.map(state => <RelayResolver key={state} mockResolvers={{
        ArtifactRevision: () => ({
          state,
          desiredState: null,
          progress: null
        })
      }}>
            <QueryResolver />
          </RelayResolver>)}
      </BAIFlex>;
  }
}`,...C.parameters?.docs?.source},description:{story:`Story showing all status variants together.`,...C.parameters?.docs?.description}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays the downloaded share next to PULLING, from \`progress\`.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    ArtifactRevision: () => ({
      state: 'PULLING',
      desiredState: 'AVAILABLE',
      progress: {
        totalBytes: 1000,
        downloadedBytes: 420
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...w.parameters?.docs?.source},description:{story:`Story showing the download percent of a PULLING revision.`,...w.parameters?.docs?.description}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays the target (\`desiredState\`) after the state while a request is not carried out yet.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    ArtifactRevision: () => ({
      state: 'CLEANING',
      desiredState: 'SCANNED',
      progress: null
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...T.parameters?.docs?.source},description:{story:`Story showing a requested state that is not reached yet.`,...T.parameters?.docs?.description}}}})))()}D();export{C as AllStatuses,_ as Cleaning,h as Default,S as Failed,b as NeedsApproval,g as Pulling,w as PullingWithProgress,x as Rejected,T as RequestPending,y as Scanned,v as Verifying,E as __namedExportsOrder,p as default};