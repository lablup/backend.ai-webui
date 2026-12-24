import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./compiler-runtime-DU4U6aph.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./BAIFlex-Bj0wA43N.js";import{t as a}from"./react-relay-BQkexfz5.js";import{a as o,n as s}from"./chunk-Z7SQORRT-4duPzESb.js";import{n as c,t as l}from"./BAIArtifactDescriptions-DGJsecdK.js";import{n as u,t as d}from"./RelayResolver-BB7zflQJ.js";var f;function p(){return(p=e((()=>{f=(function(){var e=[{kind:`Literal`,name:`id`,value:`test-id`}],t={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIArtifactDescriptionsStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIArtifactDescriptionsFragment`}],storageKey:`artifact(id:"test-id")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIArtifactDescriptionsStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Artifact`,kind:`LinkedField`,name:`artifact`,plural:!1,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`description`,storageKey:null},{alias:null,args:null,concreteType:`SourceInfo`,kind:`LinkedField`,name:`source`,plural:!1,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`url`,storageKey:null}],storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`artifact(id:"test-id")`}]},params:{cacheID:`bd8126378fa1d702c7ecfd87b197266a`,id:null,metadata:{},name:`BAIArtifactDescriptionsStoriesQuery`,operationKind:`query`,text:`query BAIArtifactDescriptionsStoriesQuery {
  artifact(id: "test-id") {
    ...BAIArtifactDescriptionsFragment
    id
  }
}

fragment BAIArtifactDescriptionsFragment on Artifact {
  name
  description
  source {
    name
    url
  }
  ...BAIArtifactTypeTokenFragment
}

fragment BAIArtifactTypeTokenFragment on Artifact {
  type
}
`}}})(),f.hash=`6b6b5ac1a2c5107d8b308390b2740539`})))()}var m,h,g,_,v,y,b,x,S,C;function w(){return(w=e((()=>{p(),m=t(),u(),r(),c(),h=a(),o(),g=n(),_={title:`Fragments/BAIArtifactDescriptions`,component:l,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`
**BAIArtifactDescriptions** displays detailed information about an artifact in a descriptions layout.

## Features
- Displays artifact name, type, source, and description
- Artifact type shown with colored icon tag
- Source displayed as clickable external link
- Shows "N/A" for empty descriptions
- 2-column bordered layout

## Usage
\`\`\`tsx
<BAIArtifactDescriptions artifactFrgmt={artifact} />
\`\`\`

## Props
| Name | Type | Description |
|------|------|-------------|
| \`artifactFrgmt\` | \`BAIArtifactDescriptionsFragment$key\` | Relay fragment reference for artifact |
        `}}},argTypes:{artifactFrgmt:{control:!1,description:`Relay fragment reference for artifact`}},decorators:[e=>(0,g.jsx)(s,{children:(0,g.jsx)(e,{})})]},v=()=>{let e=(0,m.c)(3),t;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(t={},e[0]=t):t=e[0];let{artifact:n}=(0,h.useLazyLoadQuery)(f,t),r;return e[1]===n?r=e[2]:(r=n&&(0,g.jsx)(l,{artifactFrgmt:n}),e[1]=n,e[2]=r),r},y={name:`Basic`,parameters:{docs:{description:{story:`Displays an artifact with complete information including name, type, source, and description.`}}},render:()=>(0,g.jsx)(d,{mockResolvers:{Artifact:()=>({name:`ResNet-50 Image Classification Model`,type:`MODEL`,description:`Deep residual learning model for image classification with 50 layers. Pre-trained on ImageNet dataset.`,source:{name:`Hugging Face`,url:`https://huggingface.co/models`}})},children:(0,g.jsx)(v,{})})},b={parameters:{docs:{description:{story:`Displays "N/A" when artifact has no description.`}}},render:()=>(0,g.jsx)(d,{mockResolvers:{Artifact:()=>({name:`TensorFlow Runtime Package`,type:`PACKAGE`,description:null,source:{name:`GitHub`,url:`https://github.com/tensorflow/tensorflow`}})},children:(0,g.jsx)(v,{})})},x={parameters:{docs:{description:{story:`Displays an artifact with a lengthy description text.`}}},render:()=>(0,g.jsx)(d,{mockResolvers:{Artifact:()=>({name:`CUDA Container Image`,type:`IMAGE`,description:`NVIDIA CUDA is a parallel computing platform and programming model developed by NVIDIA for general computing on graphical processing units (GPUs). With CUDA, developers can dramatically speed up computing applications by harnessing the power of GPUs. This container image includes the complete CUDA toolkit, cuDNN libraries, and NCCL for multi-GPU communication. It is optimized for deep learning frameworks and high-performance computing applications.`,source:{name:`NVIDIA NGC`,url:`https://catalog.ngc.nvidia.com/`}})},children:(0,g.jsx)(v,{})})},S={parameters:{docs:{description:{story:`Displays artifacts of different types (MODEL, PACKAGE, IMAGE) to show the variety of artifact information displays.`}}},render:()=>(0,g.jsx)(i,{direction:`column`,gap:`lg`,children:[{name:`BERT Base Model`,type:`MODEL`,description:`Pre-trained BERT model for natural language understanding.`,source:{name:`Hugging Face`,url:`https://huggingface.co/`}},{name:`PyTorch Package`,type:`PACKAGE`,description:`Machine learning framework for Python.`,source:{name:`PyPI`,url:`https://pypi.org/project/torch/`}},{name:`Ubuntu 22.04 Base Image`,type:`IMAGE`,description:`Official Ubuntu 22.04 LTS container image.`,source:{name:`Docker Hub`,url:`https://hub.docker.com/`}}].map((e,t)=>(0,g.jsx)(d,{mockResolvers:{Artifact:()=>e},children:(0,g.jsx)(v,{})},t))})},C=[`Default`,`WithoutDescription`,`LongDescription`,`DifferentTypes`],y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact with complete information including name, type, source, and description.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      name: 'ResNet-50 Image Classification Model',
      type: 'MODEL',
      description: 'Deep residual learning model for image classification with 50 layers. Pre-trained on ImageNet dataset.',
      source: {
        name: 'Hugging Face',
        url: 'https://huggingface.co/models'
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...y.parameters?.docs?.source},description:{story:`Default story showing artifact with complete information.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays "N/A" when artifact has no description.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      name: 'TensorFlow Runtime Package',
      type: 'PACKAGE',
      description: null,
      source: {
        name: 'GitHub',
        url: 'https://github.com/tensorflow/tensorflow'
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...b.parameters?.docs?.source},description:{story:`Story showing artifact without description.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays an artifact with a lengthy description text.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Artifact: () => ({
      name: 'CUDA Container Image',
      type: 'IMAGE',
      description: 'NVIDIA CUDA is a parallel computing platform and programming model developed by NVIDIA for general computing on graphical processing units (GPUs). With CUDA, developers can dramatically speed up computing applications by harnessing the power of GPUs. This container image includes the complete CUDA toolkit, cuDNN libraries, and NCCL for multi-GPU communication. It is optimized for deep learning frameworks and high-performance computing applications.',
      source: {
        name: 'NVIDIA NGC',
        url: 'https://catalog.ngc.nvidia.com/'
      }
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...x.parameters?.docs?.source},description:{story:`Story showing artifact with long description.`,...x.parameters?.docs?.description}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays artifacts of different types (MODEL, PACKAGE, IMAGE) to show the variety of artifact information displays.'
      }
    }
  },
  render: () => {
    const artifacts = [{
      name: 'BERT Base Model',
      type: 'MODEL',
      description: 'Pre-trained BERT model for natural language understanding.',
      source: {
        name: 'Hugging Face',
        url: 'https://huggingface.co/'
      }
    }, {
      name: 'PyTorch Package',
      type: 'PACKAGE',
      description: 'Machine learning framework for Python.',
      source: {
        name: 'PyPI',
        url: 'https://pypi.org/project/torch/'
      }
    }, {
      name: 'Ubuntu 22.04 Base Image',
      type: 'IMAGE',
      description: 'Official Ubuntu 22.04 LTS container image.',
      source: {
        name: 'Docker Hub',
        url: 'https://hub.docker.com/'
      }
    }];
    return <BAIFlex direction="column" gap="lg">
        {artifacts.map((artifactData, index) => <RelayResolver key={index} mockResolvers={{
        Artifact: () => artifactData
      }}>
            <QueryResolver />
          </RelayResolver>)}
      </BAIFlex>;
  }
}`,...S.parameters?.docs?.source},description:{story:`Story showing multiple artifacts with different types.`,...S.parameters?.docs?.description}}}})))()}w();export{y as Default,S as DifferentTypes,x as LongDescription,b as WithoutDescription,C as __namedExportsOrder,_ as default};