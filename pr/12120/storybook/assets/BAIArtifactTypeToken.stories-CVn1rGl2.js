import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./compiler-runtime-DU4U6aph.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./BAIArtifactTypeToken-2Ue2FNzz.js";import{n as a,t as o}from"./BAIFlex-Bj0wA43N.js";import{t as s}from"./react-relay-BQkexfz5.js";import{n as c,t as l}from"./RelayResolver-BB7zflQJ.js";var u;function d(){return(d=e((()=>{u=(function(){var e=[{kind:`Literal`,name:`id`,value:`test-id`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactTypeTokenStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactTypeTokenFragment`}],storageKey:`artifact(id:"test-id")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactTypeTokenStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`artifact(id:"test-id")`}]},params:{cacheID:`cd3962224f3d57d1be6fbf4b9554b456`,id:null,metadata:{},name:`BAIArtifactTypeTokenStoriesQuery`,operationKind:`query`,text:`query BAIArtifactTypeTokenStoriesQuery {
  artifact(id: "test-id") {
    ...BAIArtifactTypeTokenFragment
    id
  }
}

fragment BAIArtifactTypeTokenFragment on Artifact {
  type
}
`}}})(),u.hash=`2af805b826ef9c70e09b815fac9f22ba`})))()}var f,p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{d(),f=t(),c(),a(),r(),p=s(),m=n(),h={title:`Fragments/BAIArtifactTypeToken`,component:i,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIArtifactTypeToken** displays the type of an artifact with a visual icon.

## Features
- Displays artifact type as a Token with icon
- Three types: MODEL (Brain icon), PACKAGE (Package icon), IMAGE (Container icon)
- Color-coded icons: MODEL (blue), PACKAGE (green), IMAGE (orange)
- Uses Relay fragment for data fetching

## Usage
\`\`\`tsx
<BAIArtifactTypeToken artifactTypeFrgmt={artifact} />
\`\`\`

## Props
| Name | Type | Description |
|------|------|-------------|
| \`artifactTypeFrgmt\` | \`BAIArtifactTypeTokenFragment$key\` | Relay fragment reference for artifact |
        `}}}},g=()=>{let e=(0,f.c)(3),t;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(t={},e[0]=t):t=e[0];let{artifact:n}=(0,p.useLazyLoadQuery)(u,t),r;return e[1]===n?r=e[2]:(r=n&&(0,m.jsx)(i,{artifactTypeFrgmt:n}),e[1]=n,e[2]=r),r},_={name:`Model`,parameters:{docs:{description:{story:`Displays an artifact with MODEL type (Brain icon, blue color).`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{Artifact:()=>({type:`MODEL`})},children:(0,m.jsx)(g,{})})},v={parameters:{docs:{description:{story:`Displays an artifact with PACKAGE type (Package icon, green color).`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{Artifact:()=>({type:`PACKAGE`})},children:(0,m.jsx)(g,{})})},y={parameters:{docs:{description:{story:`Displays an artifact with IMAGE type (Container icon, orange color).`}}},render:()=>(0,m.jsx)(l,{mockResolvers:{Artifact:()=>({type:`IMAGE`})},children:(0,m.jsx)(g,{})})},b={parameters:{docs:{description:{story:`Displays all available artifact type variants with their respective icons and colors.`}}},render:()=>(0,m.jsx)(o,{direction:`column`,gap:`md`,children:[`MODEL`,`PACKAGE`,`IMAGE`].map(e=>(0,m.jsx)(l,{mockResolvers:{Artifact:()=>({type:e})},children:(0,m.jsx)(g,{})},e))})},x=[`Default`,`Package`,`Image`,`AllTypes`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  name: 'Model',
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact with MODEL type (Brain icon, blue color).'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      Artifact: () => ({
        type: 'MODEL'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,..._.parameters?.docs?.source},description:{story:`Default story showing MODEL type.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact with PACKAGE type (Package icon, green color).'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      Artifact: () => ({
        type: 'PACKAGE'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...v.parameters?.docs?.source},description:{story:`Story showing PACKAGE type.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact with IMAGE type (Container icon, orange color).'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      Artifact: () => ({
        type: 'IMAGE'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...y.parameters?.docs?.source},description:{story:`Story showing IMAGE type.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays all available artifact type variants with their respective icons and colors.'
      }
    }
  },
  render: () => {
    const types = ['MODEL', 'PACKAGE', 'IMAGE'] as const;
    return <BAIFlex direction="column" gap="md">
        {types.map(type => <RelayResolver key={type} mockResolvers={{
        Artifact: () => ({
          type
        })
      }}>
            <QueryResolver />
          </RelayResolver>)}
      </BAIFlex>;
  }
}`,...b.parameters?.docs?.source},description:{story:`Story showing all type variants together.`,...b.parameters?.docs?.description}}}})))()}S();export{b as AllTypes,_ as Default,y as Image,v as Package,x as __namedExportsOrder,h as default};