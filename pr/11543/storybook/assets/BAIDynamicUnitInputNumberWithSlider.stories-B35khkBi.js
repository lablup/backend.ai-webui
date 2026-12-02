import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{l as n,n as r,t as i,u as a}from"./isObject-Cu5W6UBH.js";import{a as o,n as s,o as c,t as l}from"./toString-DisgP18h.js";import{_ as u,v as d}from"./_initCloneObject-CJHbjQyA.js";import{S as f,x as p}from"./_Uint8Array-Cb-jzVD9.js";import{a as m,i as h,n as g,o as _,r as v,t as y}from"./_baseGet-BOlqZhSU.js";import{i as b,r as ee}from"./omit-CntEYmYa.js";import{n as te,t as ne}from"./BAIDynamicUnitInputNumber-BlKoyUbn.js";import{a as x,o as S}from"./_baseEach-IDZ1epn0.js";import{m as re,p as ie,v as ae,y as oe}from"./hooks-BKxbJOrt.js";import{n as C,t as se}from"./map-CLZMgxwS.js";import{n as w,t as ce}from"./isNumber-BkvUSshz.js";import{n as le,t as ue}from"./negate-BQT8cDrf.js";import{n as de,t as fe}from"./sortBy-We-fx3CA.js";import{t as T}from"./jsx-runtime-MKhVqBIO.js";import{n as pe,t as me}from"./useBAIi18n-Y8lsv5RZ.js";import{a as he,i as ge}from"./context-CGhBtiJP.js";import{n as E,t as _e}from"./Form-C9R5-TTE.js";import{n as ve,t as D}from"./BAIFlex-DnaoYTJ1.js";import{c as ye,n as O,p as k}from"./helper-CBd75l-d.js";import{n as be,t as xe}from"./astryxLabel-BhxDda3M.js";import{n as Se,t as Ce}from"./Slider-CD_8H4iT.js";function we(e,t,n,i){if(!r(e))return e;t=m(t,e);for(var a=-1,o=t.length,s=o-1,c=e;c!=null&&++a<o;){var l=h(t[a]),d=n;if(l===`__proto__`||l===`constructor`||l===`prototype`)return e;if(a!=s){var p=c[l];d=i?i(p,l,c):void 0,d===void 0&&(d=r(p)?p:f(t[a+1])?[]:{})}u(c,l,d),c=c[l]}return e}function A(){return(A=e((()=>{d(),_(),p(),i(),v()})))()}function Te(e,t,n){for(var r=-1,i=t.length,a={};++r<i;){var o=t[r],s=y(e,o);n(s,o)&&we(a,m(o,e),s)}return a}function j(){return(j=e((()=>{g(),A(),_()})))()}function Ee(e,t){if(e==null)return{};var n=o(ee(e),function(e){return[e]});return t=x(t),Te(e,n,function(e,n){return t(e,n[0])})}function M(){return(M=e((()=>{c(),S(),j(),b()})))()}function N(e,t){return Ee(e,le(x(t)))}function P(){return(P=e((()=>{S(),ue(),M()})))()}function De(e,t,n){return n||t==null?t=0:t&&=+t,I(s(e).replace(F,``),t||0)}var F,I;function L(){return(L=e((()=>{n(),l(),F=/^\s+/,I=a.parseInt})))()}var R,z,B,V;function H(){return(H=e((()=>{ge(),ye(),xe(),me(),ie(),ae(),te(),ve(),Se(),fe(),se(),ce(),P(),L(),R=t(),z=T(),B=e=>de(C(e,(e,t)=>{let n=e&&typeof e==`object`&&`label`in e?e.label:e,r=be(n??null);return{value:Number(t),label:r===``?void 0:r}}),`value`),V=({min:e=`0m`,max:t=`32g`,warn:n,units:r=[`m`,`g`],extraMarks:i,hideSlider:a,step:o=.05,addonPrefix:s,addonSuffix:c,defaultUnit:l,hasStatusUnderInput:u,...d})=>{let{errors:f=[],warnings:p=[]}=(0,R.useContext)(he),m=u&&(f.length>0||p.length>0),[h,g]=re(d,{defaultValue:void 0}),{t:_}=pe(),v=(0,R.useMemo)(()=>O(e,`g`,2),[e]),y=(0,R.useMemo)(()=>O(t,`g`,2),[t]),b=(0,R.useMemo)(()=>O(h||`0g`,`g`,2),[h]),[ee,te]=oe(`first`);(0,R.useEffect)(()=>{let e=setTimeout(()=>{te(h?.toString())},0);return()=>clearTimeout(e)},[]);let x=w(v?.number)&&w(y?.number)&&v?.number>y?.number,S=e=>B(N({...e},(e,t)=>{let n=parseFloat(t);return v&&y&&(v?.number>n||y?.number<n)}));return(0,z.jsxs)(D,{direction:`row`,gap:`md`,children:[(0,z.jsxs)(D,{style:{flex:2,minWidth:190},direction:`column`,align:`stretch`,children:[(0,R.createElement)(ne,{...d,key:ee,min:e,max:t,units:r,defaultUnit:l,value:h,onChange:e=>{g(e)},style:{width:`100%`},roundStep:o,addonPrefix:s,addonSuffix:c}),m&&(0,z.jsxs)(`div`,{className:`uic-form-item__explain`,children:[C(f,(e,t)=>(0,z.jsx)(`div`,{className:`uic-form-item__explain-error`,children:e},`e-${t}`)),C(p,(e,t)=>(0,z.jsx)(`div`,{className:`uic-form-item__explain-warning`,children:e},`w-${t}`))]})]}),(0,z.jsx)(D,{direction:`column`,align:`stretch`,style:{flex:3,...a&&{visibility:`hidden`,height:0}},children:(0,z.jsx)(D,{direction:`column`,align:`stretch`,children:(0,z.jsx)(Ce,{"aria-label":_(`comp:BAIDynamicUnitInputNumberWithSlider.Amount`),width:`100%`,max:y?.number,step:o,value:x?0:b?.number??0,disabled:x,valueDisplay:x?`none`:`tooltip`,formatValue:(e=0)=>e<1?`${(e*1024).toFixed(2)} MiB`:`${e.toFixed(2)} GiB`,onChange:t=>{v?.number&&v.number>t?g(e):g(t<1?`${t*1024}m`:`${t}g`)},marks:S({...v&&w(v?.number)&&{[v.number]:{label:v.number===0?v.number:v.number>=1?v.number+`g`:v.number*1024+`m`}},...N(i,(e,t)=>w(y?.number)?De(t)>y?.number:!1),...y?.number&&{[y.number]:{label:y.number===0?y.number:y.number>=1?k(y.number,2)+`g`:k(y.number*1024,2)+`m`}}})})})})]})}})))()}var U,W,G,K,q,J,Y,X,Z,Q,$,Oe;function ke(){return(ke=e((()=>{H(),_e(),U=T(),W={title:`Input/BAIDynamicUnitInputNumberWithSlider`,component:V,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAIDynamicUnitInputNumberWithSlider** extends [BAIDynamicUnitInputNumber](/?path=/docs/input-dynamicunitinputnumber) with an integrated slider control.\n\n## Features\n- Synchronized input number and slider controls\n- Automatic unit conversion (MiB, GiB, TiB, PiB)\n- Visual feedback with slider marks at min/max values\n- Warning state with color-coded slider track\n- Custom marks for important values (e.g., resource quotas)\n- Handles invalid states (min > max) gracefully by disabling slider\n- Supports hiding slider while maintaining input functionality\n\n## Props\n| Name | Type | Default | Description |\n|------|------|---------|-------------|\n| `min` | `string` | `'0m'` | Minimum value with unit (e.g., '100m', '2g') |\n| `max` | `string` | `'32g'` | Maximum value with unit |\n| `value` | `string \\| null \\| undefined` | `'0g'` | Current value with unit |\n| `units` | `string[]` | `['m', 'g']` | Allowed units (m=MiB, g=GiB, t=TiB, p=PiB) |\n| `step` | `number` | `0.05` | Slider step size in GiB |\n| `roundStep` | `number` | - | Round input value to nearest step |\n| `warn` | `string` | - | Warning threshold value (changes slider color) |\n| `extraMarks` | `SliderMarks` | - | Additional marks on slider |\n| `hideSlider` | `boolean` | `false` | Hide slider (keeps input only) |\n| `addonPrefix` | `ReactNode` | - | Content before input |\n| `addonSuffix` | `ReactNode` | - | Content after input |\n| `onChange` | `(value: string) => void` | - | Callback when value changes |\n\nFor all other props, refer to [Ant Design InputNumber](https://ant.design/components/input-number).\n\n## Unit Abbreviations\n- `m` - MiB (Mebibyte)\n- `g` - GiB (Gibibyte)\n- `t` - TiB (Tebibyte)\n- `p` - PiB (Pebibyte)\n        "}}},argTypes:{min:{control:!1,description:`Minimum value with unit (e.g., "100m", "2g"). Requires format: number + unit (m/g/t/p)`,table:{type:{summary:`string`},defaultValue:{summary:`0m`}}},max:{control:!1,description:`Maximum value with unit. Requires format: number + unit (m/g/t/p)`,table:{type:{summary:`string`},defaultValue:{summary:`32g`}}},value:{control:!1,description:`Current value with unit (controlled). Requires format: number + unit (m/g/t/p)`,table:{type:{summary:`string | null | undefined`},defaultValue:{summary:`0g`}}},units:{control:{type:`object`},description:`Allowed units array (m=MiB, g=GiB, t=TiB, p=PiB)`,table:{type:{summary:`string[]`},defaultValue:{summary:`['m', 'g']`}}},step:{control:{type:`number`},description:`Slider step size in GiB`,table:{type:{summary:`number`},defaultValue:{summary:`0.05`}}},roundStep:{control:{type:`number`},description:`Round input value to nearest step`,table:{type:{summary:`number`}}},warn:{control:!1,description:`Warning threshold value with unit. Slider track turns warning color when value exceeds this. Requires format: number + unit (m/g/t/p)`,table:{type:{summary:`string`}}},extraMarks:{control:!1,description:`Additional slider marks (SliderMarks object mapping number positions to mark configs)`,table:{type:{summary:`SliderMarks`}}},hideSlider:{control:{type:`boolean`},description:`Hide slider component (keeps input only)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},addonPrefix:{control:!1,description:`Content to display before the input`,table:{type:{summary:`ReactNode`}}},addonSuffix:{control:!1,description:`Content to display after the input`,table:{type:{summary:`ReactNode`}}},onChange:{action:`changed`,description:`Callback fired when value changes`,table:{type:{summary:`(value: string) => void`}}},disabled:{control:{type:`boolean`},description:`Disable both input and slider`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},size:{control:{type:`select`},options:[`small`,`middle`,`large`],description:`Input size`,table:{type:{summary:`'small' | 'middle' | 'large'`}}}}},G=({value:e,...t})=>(0,U.jsx)(E,{initialValues:{mem:e},children:(0,U.jsx)(E.Item,{name:`mem`,children:(0,U.jsx)(V,{...t})})}),K={name:`Basic`,parameters:{docs:{description:{story:`Basic uncontrolled usage with default settings (0m to 32g range).`}}}},q={name:`FormIntegration`,parameters:{docs:{description:{story:`Controlled by Ant Design Form.Item. The component syncs with form state automatically.`}}},render:G,args:{value:`1.3g`}},J={name:`MinMaxRange`,parameters:{docs:{description:{story:`Custom min/max range. Slider shows marks at min and max positions.`}}},args:{min:`100m`,max:`45g`}},Y={name:`MiBGiBUnits`,parameters:{docs:{description:{story:`Restrict units to MiB and GiB only. User can switch between these two units.`}}},args:{min:`2g`,max:`45g`,units:[`m`,`g`]}},X={name:`GiBOnly`,parameters:{docs:{description:{story:`Restrict to GiB unit only. Useful when fractional GiB values are needed.`}}},args:{min:`0.5g`,max:`45g`,units:[`g`]}},Z={name:`InvalidRange`,parameters:{docs:{description:{story:`Edge case handling when min > max. Slider is disabled and marks are hidden to prevent confusion.`}}},args:{min:`3g`,max:`1g`,units:[`m`,`g`]}},Q={name:`CustomMarks`,parameters:{docs:{description:{story:`Add custom marks to highlight important values (e.g., recommended settings, quotas).`}}},args:{min:`0g`,max:`1g`,units:[`m`,`g`],extraMarks:{.5:{style:{color:`red`},label:`0.5g`}}}},$={name:`CustomMarksInvalidRange`,parameters:{docs:{description:{story:`Custom marks are filtered out when min > max to maintain consistent invalid state.`}}},args:{min:`3g`,max:`1g`,units:[`m`,`g`],extraMarks:{.5:{style:{color:`red`},label:`0.5g`}}}},Oe=[`Default`,`WithFormItem`,`WithMin`,`AllowOnlyMiBandGiB`,`AllowOnlyGiB`,`GreaterMinThanMax`,`ExtraMarks`,`ExtraMarksWithGreaterMinThanMax`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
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
}`,...$.parameters?.docs?.source}}}})))()}ke();export{X as AllowOnlyGiB,Y as AllowOnlyMiBandGiB,K as Default,Q as ExtraMarks,$ as ExtraMarksWithGreaterMinThanMax,Z as GreaterMinThanMax,q as WithFormItem,J as WithMin,Oe as __namedExportsOrder,W as default};