import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./compiler-runtime-DU4U6aph.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./BAIFlex-Bj0wA43N.js";import{t as a}from"./react-relay-BQkexfz5.js";import{n as o,t as s}from"./BAIArtifactStatusBadge-DFr4wRXv.js";import{n as c,t as l}from"./RelayResolver-BB7zflQJ.js";var u;function d(){return(d=e((()=>{u=(function(){var e=[{kind:`Literal`,name:`id`,value:`test-id`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactStatusBadgeStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactStatusBadgeFragment`}],storageKey:`artifactRevision(id:"test-id")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactStatusBadgeStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ArtifactRevision`,kind:`LinkedField`,name:`artifactRevision`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`artifactRevision(id:"test-id")`}]},params:{cacheID:`a4f1d2b684ddc6be1d5616d50d8506e1`,id:null,metadata:{},name:`BAIArtifactStatusBadgeStoriesQuery`,operationKind:`query`,text:`query BAIArtifactStatusBadgeStoriesQuery {
  artifactRevision(id: "test-id") {
    ...BAIArtifactStatusBadgeFragment
    id
  }
}

fragment BAIArtifactStatusBadgeFragment on ArtifactRevision {
  status
}
`}}})(),u.hash=`d7b63c13ed92e6096642716d77225775`})))()}var f,p,m,h,g,_,v,y,b,x,S,C,w,T,E;function D(){return(D=e((()=>{d(),f=t(),c(),r(),o(),p=a(),m=n(),h={title:`Fragments/BAIArtifactStatusBadge`,component:s,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIArtifactStatusBadge** displays the status of an artifact revision.

## Features
- Displays artifact revision status as a Badge
- Supports all artifact status types (AVAILABLE, FAILED, NEEDS_APPROVAL, PULLED, PULLING, REJECTED, SCANNED, VERIFYING)
- Uses Relay fragment for data fetching

## Usage
\`\`\`tsx
<BAIArtifactStatusBadge artifactRevisionFrgmt={artifactRevision} />
\`\`\`

## Props
| Name | Type | Description |
|------|------|-------------|
| \`artifactRevisionFrgmt\` | \`BAIArtifactStatusBadgeFragment$key\` | Relay fragment reference for artifact revision |
        `}}}},g=()=>{let e=(0,f.c)(3),t;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(t={},e[0]=t):t=e[0];let{artifactRevision:n}=(0,p.useLazyLoadQuery)(u,t),r;return e[1]===n?r=e[2]:(r=n&&(0,m.jsx)(s,{artifactRevisionFrgmt:n}),e[1]=n,e[2]=r),r},_={name:`Available`,parameters:{docs:{description:{story:`Displays an artifact revision with AVAILABLE status.`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:`AVAILABLE`})},children:(0,m.jsx)(g,{})})},v={parameters:{docs:{description:{story:`Displays an artifact revision with PULLING status.`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:`PULLING`})},children:(0,m.jsx)(g,{})})},y={parameters:{docs:{description:{story:`Displays an artifact revision with PULLED status.`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:`PULLED`})},children:(0,m.jsx)(g,{})})},b={parameters:{docs:{description:{story:`Displays an artifact revision with VERIFYING status.`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:`VERIFYING`})},children:(0,m.jsx)(g,{})})},x={parameters:{docs:{description:{story:`Displays an artifact revision with SCANNED status.`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:`SCANNED`})},children:(0,m.jsx)(g,{})})},S={parameters:{docs:{description:{story:`Displays an artifact revision with NEEDS_APPROVAL status.`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:`NEEDS_APPROVAL`})},children:(0,m.jsx)(g,{})})},C={parameters:{docs:{description:{story:`Displays an artifact revision with REJECTED status.`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:`REJECTED`})},children:(0,m.jsx)(g,{})})},w={parameters:{docs:{description:{story:`Displays an artifact revision with FAILED status.`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:`FAILED`})},children:(0,m.jsx)(g,{})})},T={parameters:{docs:{description:{story:`Displays all available artifact status variants.`}}},render:()=>(0,m.jsx)(i,{direction:`column`,gap:`md`,children:[`AVAILABLE`,`PULLING`,`PULLED`,`VERIFYING`,`SCANNED`,`NEEDS_APPROVAL`,`REJECTED`,`FAILED`].map(e=>(0,m.jsx)(l,{mockResolvers:{ArtifactRevision:()=>({status:e})},children:(0,m.jsx)(g,{})},e))})},E=[`Default`,`Pulling`,`Pulled`,`Verifying`,`Scanned`,`NeedsApproval`,`Rejected`,`Failed`,`AllStatuses`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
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
        status: 'AVAILABLE'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,..._.parameters?.docs?.source},description:{story:`Default story showing AVAILABLE status.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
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
        status: 'PULLING'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...v.parameters?.docs?.source},description:{story:`Story showing PULLING status.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact revision with PULLED status.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      ArtifactRevision: () => ({
        status: 'PULLED'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...y.parameters?.docs?.source},description:{story:`Story showing PULLED status.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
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
        status: 'VERIFYING'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...b.parameters?.docs?.source},description:{story:`Story showing VERIFYING status.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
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
        status: 'SCANNED'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...x.parameters?.docs?.source},description:{story:`Story showing SCANNED status.`,...x.parameters?.docs?.description}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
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
        status: 'NEEDS_APPROVAL'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...S.parameters?.docs?.source},description:{story:`Story showing NEEDS_APPROVAL status.`,...S.parameters?.docs?.description}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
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
        status: 'REJECTED'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...C.parameters?.docs?.source},description:{story:`Story showing REJECTED status.`,...C.parameters?.docs?.description}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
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
        status: 'FAILED'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...w.parameters?.docs?.source},description:{story:`Story showing FAILED status.`,...w.parameters?.docs?.description}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays all available artifact status variants.'
      }
    }
  },
  render: () => {
    const statuses = ['AVAILABLE', 'PULLING', 'PULLED', 'VERIFYING', 'SCANNED', 'NEEDS_APPROVAL', 'REJECTED', 'FAILED'] as const;
    return <BAIFlex direction="column" gap="md">
        {statuses.map(status => <RelayResolver key={status} mockResolvers={{
        ArtifactRevision: () => ({
          status
        })
      }}>
            <QueryResolver />
          </RelayResolver>)}
      </BAIFlex>;
  }
}`,...T.parameters?.docs?.source},description:{story:`Story showing all status variants together.`,...T.parameters?.docs?.description}}}})))()}D();export{T as AllStatuses,_ as Default,w as Failed,S as NeedsApproval,y as Pulled,v as Pulling,C as Rejected,x as Scanned,b as Verifying,E as __namedExportsOrder,h as default};