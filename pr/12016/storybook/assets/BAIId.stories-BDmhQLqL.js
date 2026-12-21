import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{t as n}from"./compiler-runtime-DU4U6aph.js";import{h as r,m as i}from"./iframe-DDR5B1j7.js";import{n as a,t as o}from"./BAIFlex-Dh194mfP.js";import{c as s,h as c}from"./helper-BwwspND3.js";var l,u,d,f;function p(){return(p=e((()=>{l=n(),s(),r(),u=t(),d=e=>{try{return c(e)??e}catch{return e}},f=e=>{"use memo";let t=(0,l.c)(22),n,r,a,o,s,c,f;t[0]===e?(n=t[1],r=t[2],a=t[3],o=t[4],s=t[5],c=t[6],f=t[7]):({uuid:f,globalId:n,copyable:o,ellipsis:s,monospace:c,style:a,...r}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=a,t[4]=o,t[5]=s,t[6]=c,t[7]=f);let p=o===void 0||o,m;t[8]===s?m=t[9]:(m=s===void 0?{tooltip:!0}:s,t[8]=s,t[9]=m);let h=m,g=c===void 0||c,_;t[10]!==n||t[11]!==f?(_=f??d(n),t[10]=n,t[11]=f,t[12]=_):_=t[12];let v=_,y;t[13]===a?y=t[14]:(y={maxWidth:100,...a},t[13]=a,t[14]=y);let b;return t[15]!==p||t[16]!==h||t[17]!==g||t[18]!==r||t[19]!==y||t[20]!==v?(b=(0,u.jsx)(i,{copyable:p,ellipsis:h,monospace:g,style:y,...r,children:v}),t[15]=p,t[16]=h,t[17]=g,t[18]=r,t[19]=y,t[20]=v,t[21]=b):b=t[21],b}})))()}var m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{a(),p(),m=t(),h=`5a59ce9b-afa1-4059-9341-683110eb4408`,g=btoa(`UserNode:${h}`),_={title:`Text/BAIId`,component:f,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:"\n**BAIId** is a thin wrapper around `BAIText` for rendering identifiers\n(plain UUIDs or Relay global IDs) in a compact, copyable form.\n\nIt accepts exactly one of two mutually exclusive props:\n\n- `uuid`: a plain UUID string.\n- `globalId`: a base64-encoded Relay global ID; decoded via `toLocalId`.\n\nBy default it renders with:\n- `copyable`\n- `ellipsis` (CSS-based, Safari-compatible)\n- `monospace`\n- `style={{ maxWidth: 100 }}`\n\nAll defaults are overridable via props; all other `BAIText` props pass through.\n"}}},argTypes:{uuid:{control:{type:`text`},description:"Plain UUID string. Mutually exclusive with `globalId`.",table:{type:{summary:`string`}}},globalId:{control:{type:`text`},description:"Relay global ID (base64). Decoded to the local id via `toLocalId`. Mutually exclusive with `uuid`.",table:{type:{summary:`string`}}}}},v={name:`Basic`,args:{uuid:h},parameters:{docs:{description:{story:"Renders a plain UUID in a compact, copyable form. The displayed text may be truncated with ellipsis depending on the available width and `style.maxWidth`; the copy icon copies the full id."}}}},y={name:`Global ID`,args:{globalId:g},parameters:{docs:{description:{story:"Renders a Relay global ID after decoding the base64 payload and extracting the local id with `toLocalId`. The copy icon copies the decoded local id."}}}},b={name:`Override defaults`,render:()=>(0,m.jsxs)(o,{direction:`column`,gap:`sm`,children:[(0,m.jsx)(f,{uuid:h,copyable:!1}),(0,m.jsx)(f,{uuid:h,monospace:!1}),(0,m.jsx)(f,{uuid:h,style:{maxWidth:200}}),(0,m.jsx)(f,{uuid:h,ellipsis:!1,style:{maxWidth:`none`}})]}),parameters:{docs:{description:{story:"All defaults (`copyable`, `ellipsis`, `monospace`, `style.maxWidth`) can be overridden. Other `BAIText` props pass through."}}}},x=[`Default`,`WithGlobalId`,`OverrideDefaults`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    uuid: SAMPLE_UUID
  },
  parameters: {
    docs: {
      description: {
        story: 'Renders a plain UUID in a compact, copyable form. The displayed text may be truncated with ellipsis depending on the available width and \`style.maxWidth\`; the copy icon copies the full id.'
      }
    }
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  name: 'Global ID',
  args: {
    globalId: SAMPLE_GLOBAL_ID
  },
  parameters: {
    docs: {
      description: {
        story: 'Renders a Relay global ID after decoding the base64 payload and extracting the local id with \`toLocalId\`. The copy icon copies the decoded local id.'
      }
    }
  }
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  name: 'Override defaults',
  render: () => <BAIFlex direction="column" gap="sm">
      <BAIId uuid={SAMPLE_UUID} copyable={false} />
      <BAIId uuid={SAMPLE_UUID} monospace={false} />
      <BAIId uuid={SAMPLE_UUID} style={{
      maxWidth: 200
    }} />
      <BAIId uuid={SAMPLE_UUID} ellipsis={false} style={{
      maxWidth: 'none'
    }} />
    </BAIFlex>,
  parameters: {
    docs: {
      description: {
        story: 'All defaults (\`copyable\`, \`ellipsis\`, \`monospace\`, \`style.maxWidth\`) can be overridden. Other \`BAIText\` props pass through.'
      }
    }
  }
}`,...b.parameters?.docs?.source}}}})))()}S();export{v as Default,b as OverrideDefaults,y as WithGlobalId,x as __namedExportsOrder,_ as default};