import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{l as n,n as r,t as i,u as a}from"./isObject-Cu5W6UBH.js";import{a as o,n as s,o as c,t as l}from"./toString-DisgP18h.js";import{_ as u,v as d}from"./_initCloneObject-CJHbjQyA.js";import{S as f,x as p}from"./_Uint8Array-Cb-jzVD9.js";import{a as m,i as h,n as g,o as _,r as v,t as y}from"./_baseGet-BOlqZhSU.js";import{i as b,r as x}from"./omit-CntEYmYa.js";import{n as S,t as ee}from"./BAIDynamicUnitInputNumber-CCeTatI7.js";import{a as C,o as w}from"./_baseEach-IDZ1epn0.js";import{m as te,p as ne,v as re,y as ie}from"./hooks-H8_M92Yq.js";import{n as ae,t as T}from"./map-BiKmjJiP.js";import{n as oe,t as se}from"./isNumber-BkvUSshz.js";import{n as E,t as D}from"./negate-BQT8cDrf.js";import{n as O,t as ce}from"./sortBy-B9zXB1tx.js";import{t as le}from"./compiler-runtime-DU4U6aph.js";import{t as k}from"./jsx-runtime-MKhVqBIO.js";import{n as ue,t as A}from"./useBAIi18n-C0CS344O.js";import{n as j,t as M}from"./Form-Lr43hC4v.js";import{n as de,t as fe}from"./BAIFlex-Bj0wA43N.js";import{c as N,n as pe,p as me}from"./helper-BwwspND3.js";import{n as P,t as he}from"./astryxLabel-BhxDda3M.js";import{n as ge,t as _e}from"./Slider-DEb1Vybx.js";function F(e,t,n,i){if(!r(e))return e;t=m(t,e);for(var a=-1,o=t.length,s=o-1,c=e;c!=null&&++a<o;){var l=h(t[a]),d=n;if(l===`__proto__`||l===`constructor`||l===`prototype`)return e;if(a!=s){var p=c[l];d=i?i(p,l,c):void 0,d===void 0&&(d=r(p)?p:f(t[a+1])?[]:{})}u(c,l,d),c=c[l]}return e}function I(){return(I=e((()=>{d(),_(),p(),i(),v()})))()}function ve(e,t,n){for(var r=-1,i=t.length,a={};++r<i;){var o=t[r],s=y(e,o);n(s,o)&&F(a,m(o,e),s)}return a}function L(){return(L=e((()=>{g(),I(),_()})))()}function ye(e,t){if(e==null)return{};var n=o(x(e),function(e){return[e]});return t=C(t),ve(e,n,function(e,n){return t(e,n[0])})}function R(){return(R=e((()=>{c(),w(),L(),b()})))()}function be(e,t){return ye(e,E(C(t)))}function z(){return(z=e((()=>{w(),D(),R()})))()}function xe(e,t,n){return n||t==null?t=0:t&&=+t,V(s(e).replace(B,``),t||0)}var B,V;function H(){return(H=e((()=>{n(),l(),B=/^\s+/,V=a.parseInt})))()}function Se(e){let t=e===void 0?0:e;return t<1?`${(t*1024).toFixed(2)} MiB`:`${t.toFixed(2)} GiB`}var Ce,we,U,Te,W;function Ee(){return(Ee=e((()=>{Ce=le(),N(),he(),A(),ne(),re(),S(),de(),ge(),ce(),T(),se(),z(),H(),we=t(),U=k(),Te=e=>O(ae(e,(e,t)=>{let n=e&&typeof e==`object`&&`label`in e?e.label:e,r=P(n??null);return{value:Number(t),label:r===``?void 0:r}}),`value`),W=e=>{let t=(0,Ce.c)(66),n,r,i,a,o,s,c,l,u,d;if(t[0]!==e){let{min:f,max:p,warn:m,units:h,extraMarks:g,hideSlider:_,step:v,addonPrefix:y,addonSuffix:b,defaultUnit:x,...S}=e;c=f,l=p,u=h,a=g,o=_,d=v,n=y,r=b,i=x,s=S,t[0]=e,t[1]=n,t[2]=r,t[3]=i,t[4]=a,t[5]=o,t[6]=s,t[7]=c,t[8]=l,t[9]=u,t[10]=d}else n=t[1],r=t[2],i=t[3],a=t[4],o=t[5],s=t[6],c=t[7],l=t[8],u=t[9],d=t[10];let f=c===void 0?`0m`:c,p=l===void 0?`32g`:l,m;t[11]===u?m=t[12]:(m=u===void 0?[`m`,`g`]:u,t[11]=u,t[12]=m);let h=m,g=d===void 0?.05:d,_;t[13]===Symbol.for(`react.memo_cache_sentinel`)?(_={defaultValue:void 0},t[13]=_):_=t[13];let[v,y]=te(s,_),{t:b}=ue(),x=pe(f,`g`,2),S=pe(p,`g`,2),C=v||`0g`,w;t[14]===C?w=t[15]:(w=pe(C,`g`,2),t[14]=C,t[15]=w);let ne=w,[re,ae]=ie(`first`),T;t[16]!==ae||t[17]!==v?(T=()=>{let e=setTimeout(()=>{ae(v?.toString())},0);return()=>clearTimeout(e)},t[16]=ae,t[17]=v,t[18]=T):T=t[18];let se=(0,we.useEffectEvent)(T),E;t[19]===se?E=t[20]:(E=()=>se(),t[19]=se,t[20]=E);let D;t[21]===Symbol.for(`react.memo_cache_sentinel`)?(D=[],t[21]=D):D=t[21],(0,we.useEffect)(E,D);let O=oe(x?.number)&&oe(S?.number)&&x?.number>S?.number,ce=e=>Te(be({...e},(e,t)=>{let n=parseFloat(t);return x&&S&&(x?.number>n||S?.number<n)})),le=fe,k;t[22]===Symbol.for(`react.memo_cache_sentinel`)?(k={flex:2,minWidth:190},t[22]=k):k=t[22];let A;t[23]===y?A=t[24]:(A=e=>{y(e)},t[23]=y,t[24]=A);let j;t[25]===Symbol.for(`react.memo_cache_sentinel`)?(j={width:`100%`},t[25]=j):j=t[25];let M;t[26]!==n||t[27]!==r||t[28]!==i||t[29]!==re||t[30]!==p||t[31]!==f||t[32]!==s||t[33]!==g||t[34]!==A||t[35]!==h||t[36]!==v?(M=(0,U.jsx)(fe,{style:k,direction:`column`,align:`stretch`,children:(0,we.createElement)(ee,{...s,key:re,min:f,max:p,units:h,defaultUnit:i,value:v,onChange:A,style:j,roundStep:g,addonPrefix:n,addonSuffix:r})}),t[26]=n,t[27]=r,t[28]=i,t[29]=re,t[30]=p,t[31]=f,t[32]=s,t[33]=g,t[34]=A,t[35]=h,t[36]=v,t[37]=M):M=t[37];let de=fe,N;t[38]===o?N=t[39]:(N=o&&{visibility:`hidden`,height:0},t[38]=o,t[39]=N);let P;t[40]===N?P=t[41]:(P={flex:3,paddingTop:`calc((var(--size-element-md) - 20px) / 2)`,...N},t[40]=N,t[41]=P);let he=fe,ge=_e,F;t[42]===b?F=t[43]:(F=b(`comp:BAIDynamicUnitInputNumberWithSlider.Amount`),t[42]=b,t[43]=F);let I=S?.number,ve=O?0:ne?.number??0,L=O?`none`:`tooltip`,ye=Se,R=e=>{x?.number&&x.number>e?y(f):y(e<1?`${e*1024}m`:`${e}g`)},z=ce({...x&&oe(x?.number)&&{[x.number]:{label:x.number===0?x.number:x.number>=1?x.number+`g`:x.number*1024+`m`}},...be(a,(e,t)=>oe(S?.number)?xe(t)>S?.number:!1),...S?.number&&{[S.number]:{label:S.number===0?S.number:S.number>=1?me(S.number,2)+`g`:me(S.number*1024,2)+`m`}}}),B;t[44]!==ge||t[45]!==O||t[46]!==g||t[47]!==F||t[48]!==I||t[49]!==ve||t[50]!==L||t[51]!==ye||t[52]!==R||t[53]!==z?(B=(0,U.jsx)(ge,{"aria-label":F,width:`100%`,max:I,step:g,value:ve,disabled:O,valueDisplay:L,formatValue:ye,onChange:R,marks:z}),t[44]=ge,t[45]=O,t[46]=g,t[47]=F,t[48]=I,t[49]=ve,t[50]=L,t[51]=ye,t[52]=R,t[53]=z,t[54]=B):B=t[54];let V;t[55]!==he||t[56]!==B?(V=(0,U.jsx)(he,{direction:`column`,align:`stretch`,children:B}),t[55]=he,t[56]=B,t[57]=V):V=t[57];let H;t[58]!==de||t[59]!==P||t[60]!==V?(H=(0,U.jsx)(de,{direction:`column`,align:`stretch`,style:P,children:V}),t[58]=de,t[59]=P,t[60]=V,t[61]=H):H=t[61];let W;return t[62]!==le||t[63]!==M||t[64]!==H?(W=(0,U.jsxs)(le,{direction:`row`,gap:`md`,align:`start`,children:[M,H]}),t[62]=le,t[63]=M,t[64]=H,t[65]=W):W=t[65],W}})))()}var G,De,Oe,K,q,J,Y,X,Z,Q,$,ke;function Ae(){return(Ae=e((()=>{Ee(),M(),G=k(),De={title:`Input/BAIDynamicUnitInputNumberWithSlider`,component:W,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAIDynamicUnitInputNumberWithSlider** extends [BAIDynamicUnitInputNumber](/?path=/docs/input-dynamicunitinputnumber) with an integrated slider control.\n\n## Features\n- Synchronized input number and slider controls\n- Automatic unit conversion (MiB, GiB, TiB, PiB)\n- Visual feedback with slider marks at min/max values\n- Warning state with color-coded slider track\n- Custom marks for important values (e.g., resource quotas)\n- Handles invalid states (min > max) gracefully by disabling slider\n- Supports hiding slider while maintaining input functionality\n\n## Props\n| Name | Type | Default | Description |\n|------|------|---------|-------------|\n| `min` | `string` | `'0m'` | Minimum value with unit (e.g., '100m', '2g') |\n| `max` | `string` | `'32g'` | Maximum value with unit |\n| `value` | `string \\| null \\| undefined` | `'0g'` | Current value with unit |\n| `units` | `string[]` | `['m', 'g']` | Allowed units (m=MiB, g=GiB, t=TiB, p=PiB) |\n| `step` | `number` | `0.05` | Slider step size in GiB |\n| `roundStep` | `number` | - | Round input value to nearest step |\n| `warn` | `string` | - | Warning threshold value (changes slider color) |\n| `extraMarks` | `SliderMarks` | - | Additional marks on slider |\n| `hideSlider` | `boolean` | `false` | Hide slider (keeps input only) |\n| `addonPrefix` | `ReactNode` | - | Content before input |\n| `addonSuffix` | `ReactNode` | - | Content after input |\n| `onChange` | `(value: string) => void` | - | Callback when value changes |\n\nFor all other props, refer to [Ant Design InputNumber](https://ant.design/components/input-number).\n\n## Unit Abbreviations\n- `m` - MiB (Mebibyte)\n- `g` - GiB (Gibibyte)\n- `t` - TiB (Tebibyte)\n- `p` - PiB (Pebibyte)\n        "}}},argTypes:{min:{control:!1,description:`Minimum value with unit (e.g., "100m", "2g"). Requires format: number + unit (m/g/t/p)`,table:{type:{summary:`string`},defaultValue:{summary:`0m`}}},max:{control:!1,description:`Maximum value with unit. Requires format: number + unit (m/g/t/p)`,table:{type:{summary:`string`},defaultValue:{summary:`32g`}}},value:{control:!1,description:`Current value with unit (controlled). Requires format: number + unit (m/g/t/p)`,table:{type:{summary:`string | null | undefined`},defaultValue:{summary:`0g`}}},units:{control:{type:`object`},description:`Allowed units array (m=MiB, g=GiB, t=TiB, p=PiB)`,table:{type:{summary:`string[]`},defaultValue:{summary:`['m', 'g']`}}},step:{control:{type:`number`},description:`Slider step size in GiB`,table:{type:{summary:`number`},defaultValue:{summary:`0.05`}}},roundStep:{control:{type:`number`},description:`Round input value to nearest step`,table:{type:{summary:`number`}}},warn:{control:!1,description:`Warning threshold value with unit. Slider track turns warning color when value exceeds this. Requires format: number + unit (m/g/t/p)`,table:{type:{summary:`string`}}},extraMarks:{control:!1,description:`Additional slider marks (SliderMarks object mapping number positions to mark configs)`,table:{type:{summary:`SliderMarks`}}},hideSlider:{control:{type:`boolean`},description:`Hide slider component (keeps input only)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},addonPrefix:{control:!1,description:`Content to display before the input`,table:{type:{summary:`ReactNode`}}},addonSuffix:{control:!1,description:`Content to display after the input`,table:{type:{summary:`ReactNode`}}},onChange:{action:`changed`,description:`Callback fired when value changes`,table:{type:{summary:`(value: string) => void`}}},disabled:{control:{type:`boolean`},description:`Disable both input and slider`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},size:{control:{type:`select`},options:[`small`,`middle`,`large`],description:`Input size`,table:{type:{summary:`'small' | 'middle' | 'large'`}}}}},Oe=({value:e,...t})=>(0,G.jsx)(j,{initialValues:{mem:e},children:(0,G.jsx)(j.Item,{name:`mem`,children:(0,G.jsx)(W,{...t})})}),K={name:`Basic`,parameters:{docs:{description:{story:`Basic uncontrolled usage with default settings (0m to 32g range).`}}}},q={name:`FormIntegration`,parameters:{docs:{description:{story:`Controlled by Ant Design Form.Item. The component syncs with form state automatically.`}}},render:Oe,args:{value:`1.3g`}},J={name:`MinMaxRange`,parameters:{docs:{description:{story:`Custom min/max range. Slider shows marks at min and max positions.`}}},args:{min:`100m`,max:`45g`}},Y={name:`MiBGiBUnits`,parameters:{docs:{description:{story:`Restrict units to MiB and GiB only. User can switch between these two units.`}}},args:{min:`2g`,max:`45g`,units:[`m`,`g`]}},X={name:`GiBOnly`,parameters:{docs:{description:{story:`Restrict to GiB unit only. Useful when fractional GiB values are needed.`}}},args:{min:`0.5g`,max:`45g`,units:[`g`]}},Z={name:`InvalidRange`,parameters:{docs:{description:{story:`Edge case handling when min > max. Slider is disabled and marks are hidden to prevent confusion.`}}},args:{min:`3g`,max:`1g`,units:[`m`,`g`]}},Q={name:`CustomMarks`,parameters:{docs:{description:{story:`Add custom marks to highlight important values (e.g., recommended settings, quotas).`}}},args:{min:`0g`,max:`1g`,units:[`m`,`g`],extraMarks:{.5:{style:{color:`red`},label:`0.5g`}}}},$={name:`CustomMarksInvalidRange`,parameters:{docs:{description:{story:`Custom marks are filtered out when min > max to maintain consistent invalid state.`}}},args:{min:`3g`,max:`1g`,units:[`m`,`g`],extraMarks:{.5:{style:{color:`red`},label:`0.5g`}}}},ke=[`Default`,`WithFormItem`,`WithMin`,`AllowOnlyMiBandGiB`,`AllowOnlyGiB`,`GreaterMinThanMax`,`ExtraMarks`,`ExtraMarksWithGreaterMinThanMax`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic uncontrolled usage with default settings (0m to 32g range).'
      }
    }
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: 'FormIntegration',
  parameters: {
    docs: {
      description: {
        story: 'Controlled by Ant Design Form.Item. The component syncs with form state automatically.'
      }
    }
  },
  render: renderWithFormItem,
  args: {
    value: '1.3g'
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: 'MinMaxRange',
  parameters: {
    docs: {
      description: {
        story: 'Custom min/max range. Slider shows marks at min and max positions.'
      }
    }
  },
  args: {
    min: '100m',
    max: '45g'
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: 'MiBGiBUnits',
  parameters: {
    docs: {
      description: {
        story: 'Restrict units to MiB and GiB only. User can switch between these two units.'
      }
    }
  },
  args: {
    min: '2g',
    max: '45g',
    units: ['m', 'g']
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: 'GiBOnly',
  parameters: {
    docs: {
      description: {
        story: 'Restrict to GiB unit only. Useful when fractional GiB values are needed.'
      }
    }
  },
  args: {
    min: '0.5g',
    max: '45g',
    units: ['g']
  }
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'InvalidRange',
  parameters: {
    docs: {
      description: {
        story: 'Edge case handling when min > max. Slider is disabled and marks are hidden to prevent confusion.'
      }
    }
  },
  args: {
    min: '3g',
    max: '1g',
    units: ['m', 'g']
  }
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  name: 'CustomMarks',
  parameters: {
    docs: {
      description: {
        story: 'Add custom marks to highlight important values (e.g., recommended settings, quotas).'
      }
    }
  },
  args: {
    min: '0g',
    max: '1g',
    units: ['m', 'g'],
    extraMarks: {
      0.5: {
        style: {
          color: 'red'
        },
        label: '0.5g'
      }
    }
  }
}`,...Q.parameters?.docs?.source}}},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{
  name: 'CustomMarksInvalidRange',
  parameters: {
    docs: {
      description: {
        story: 'Custom marks are filtered out when min > max to maintain consistent invalid state.'
      }
    }
  },
  args: {
    min: '3g',
    max: '1g',
    units: ['m', 'g'],
    extraMarks: {
      0.5: {
        style: {
          color: 'red'
        },
        label: '0.5g'
      }
    }
  }
}`,...$.parameters?.docs?.source}}}})))()}Ae();export{X as AllowOnlyGiB,Y as AllowOnlyMiBandGiB,K as Default,Q as ExtraMarks,$ as ExtraMarksWithGreaterMinThanMax,Z as GreaterMinThanMax,q as WithFormItem,J as WithMin,ke as __namedExportsOrder,De as default};