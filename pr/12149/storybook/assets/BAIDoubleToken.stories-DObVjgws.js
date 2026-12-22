import{j as e}from"./iframe-Uas12Ye6.js";import{B as n}from"./BAIDoubleToken-8gYZTkT4.js";import{B as A}from"./BAIFlex-BWUi6xpF.js";import"./preload-helper-Dp1pzeXC.js";/* empty css                       */import"./BAITextHighlighter-zof2Am2U.js";import"./isEmpty-gFxowHkP.js";import"./toString-CeRnQsVo.js";import"./isSymbol-B8FNy-eT.js";import"./map-B53_kUDt.js";import"./_baseEach-BFtxM42X.js";import"./get-CzF7aku4.js";import"./_baseGet-Ba8oK2lL.js";import"./identity-DKeuBCMA.js";import"./isUndefined-DCTLXrZ8.js";import"./Token-DZeec8Ng.js";import"./composeEventHandlers-BolWE7qY.js";const P={title:"Token/BAIDoubleToken",component:n,tags:["autodocs"],parameters:{layout:"padded",docs:{description:{component:`
**BAIDoubleToken** welds Astryx Tokens into one pill for a settled key/value fact
(image tag, location/platform, permission letters). For a live pair use **BAIDoubleBadge**.

\`\`\`tsx
<BAIDoubleToken values={['Python', '3.11']} />
<BAIDoubleToken values={[{ label: 'R', color: 'green' }, { label: 'W', color: 'blue' }]} />
<BAIDoubleToken values={['Python', '3.11']} highlightKeyword="py" />
\`\`\`
        `}}},argTypes:{values:{control:{type:"object"},description:"Segments as strings (all blue) or `{ label, color }` objects with an Astryx Token color",table:{type:{summary:"string[] | BAIDoubleTokenValue[]"},defaultValue:{summary:"[]"}}},highlightKeyword:{control:{type:"text"},description:"Keyword to highlight within segment labels",table:{type:{summary:"string"}}}}},o={name:"Basic",args:{values:["python","3.11"]}},r={args:{values:[{label:"R",color:"green"},{label:"W",color:"blue"},{label:"D",color:"red"}]}},a={args:{values:["tensorflow","2.12"],highlightKeyword:"tensor"}},l={render:()=>e.jsxs(A,{direction:"column",gap:"md",align:"start",children:[e.jsx(n,{values:[{label:"aws",color:"orange"},{label:"ap-northeast-2",color:"orange"}]}),e.jsx(n,{values:[{label:"Backend",color:"default"},{label:"cephfs",color:"blue"}]}),e.jsx(n,{values:[{label:"Customized",color:"cyan"},{label:"my-image",color:"cyan"}]})]})},s={args:{values:[]}},_=["Default","ObjectValues","WithHighlight","Colors","Empty"];var t,c,i;o.parameters={...o.parameters,docs:{...(t=o.parameters)==null?void 0:t.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    values: ['python', '3.11']
  }
}`,...(i=(c=o.parameters)==null?void 0:c.docs)==null?void 0:i.source}}};var u,m,p;r.parameters={...r.parameters,docs:{...(u=r.parameters)==null?void 0:u.docs,source:{originalSource:`{
  args: {
    values: [{
      label: 'R',
      color: 'green'
    }, {
      label: 'W',
      color: 'blue'
    }, {
      label: 'D',
      color: 'red'
    }]
  }
}`,...(p=(m=r.parameters)==null?void 0:m.docs)==null?void 0:p.source}}};var d,g,b;a.parameters={...a.parameters,docs:{...(d=a.parameters)==null?void 0:d.docs,source:{originalSource:`{
  args: {
    values: ['tensorflow', '2.12'],
    highlightKeyword: 'tensor'
  }
}`,...(b=(g=a.parameters)==null?void 0:g.docs)==null?void 0:b.source}}};var h,y,B;l.parameters={...l.parameters,docs:{...(h=l.parameters)==null?void 0:h.docs,source:{originalSource:`{
  render: () => <BAIFlex direction="column" gap="md" align="start">
      <BAIDoubleToken values={[{
      label: 'aws',
      color: 'orange'
    }, {
      label: 'ap-northeast-2',
      color: 'orange'
    }]} />
      <BAIDoubleToken values={[{
      label: 'Backend',
      color: 'default'
    }, {
      label: 'cephfs',
      color: 'blue'
    }]} />
      <BAIDoubleToken values={[{
      label: 'Customized',
      color: 'cyan'
    }, {
      label: 'my-image',
      color: 'cyan'
    }]} />
    </BAIFlex>
}`,...(B=(y=l.parameters)==null?void 0:y.docs)==null?void 0:B.source}}};var v,f,k;s.parameters={...s.parameters,docs:{...(v=s.parameters)==null?void 0:v.docs,source:{originalSource:`{
  args: {
    values: []
  }
}`,...(k=(f=s.parameters)==null?void 0:f.docs)==null?void 0:k.source}}};export{l as Colors,o as Default,s as Empty,r as ObjectValues,a as WithHighlight,_ as __namedExportsOrder,P as default};
