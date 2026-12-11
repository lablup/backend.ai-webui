import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./HStack-CmPNuKD1.js";import{n as i,t as a}from"./Field-Bae004oB.js";import{n as o,t as s}from"./BAISelect-BL1WaqsU.js";import{n as c,t as l}from"./BAIField-DU-YNJvR.js";var u,d,f,p,m,h;function g(){return(g=e((()=>{c(),o(),i(),n(),u=t(),d=[{label:`Read only`,value:`ro`},{label:`Read & write`,value:`rw`}],f={title:`Input/BAIField`,component:l,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"Astryx `Field` whose `labelTooltip` is shown from the shared question icon (`BAIQuestionIconWithTooltip`) after the label."}}}},p={name:`Basic`,args:{label:`Mount Permission`,labelTooltip:`How the folder is mounted in a session.`,inputID:`bai-field-basic`,width:200,children:(0,u.jsx)(s,{id:`bai-field-basic`,showSearch:!1,options:d,defaultValue:`ro`,style:{width:`100%`}})}},m={render:()=>(0,u.jsxs)(r,{gap:2,align:`end`,children:[(0,u.jsx)(a,{label:`Project`,inputID:`bai-field-plain`,children:(0,u.jsx)(s,{id:`bai-field-plain`,showSearch:!1,options:d,defaultValue:`rw`,style:{width:160}})}),(0,u.jsx)(l,{label:`Permission`,labelTooltip:`What the recipient can do with the folder.`,inputID:`bai-field-hinted`,children:(0,u.jsx)(s,{id:`bai-field-hinted`,showSearch:!1,options:d,defaultValue:`ro`,style:{width:160}})}),(0,u.jsx)(l,{label:`Mount Permission`,labelTooltip:`How the folder is mounted in a session.`,inputID:`bai-field-disabled`,isDisabled:!0,children:(0,u.jsx)(s,{id:`bai-field-disabled`,showSearch:!1,options:d,defaultValue:`ro`,disabled:!0,style:{width:160}})})]})},h=[`Default`,`NextToPlainField`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    label: 'Mount Permission',
    labelTooltip: 'How the folder is mounted in a session.',
    inputID: 'bai-field-basic',
    width: 200,
    children: <BAISelect id="bai-field-basic" showSearch={false} options={OPTIONS} defaultValue="ro" style={{
      width: '100%'
    }} />
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <HStack gap={2} align="end">
      <Field label="Project" inputID="bai-field-plain">
        <BAISelect id="bai-field-plain" showSearch={false} options={OPTIONS} defaultValue="rw" style={{
        width: 160
      }} />
      </Field>
      <BAIField label="Permission" labelTooltip="What the recipient can do with the folder." inputID="bai-field-hinted">
        <BAISelect id="bai-field-hinted" showSearch={false} options={OPTIONS} defaultValue="ro" style={{
        width: 160
      }} />
      </BAIField>
      <BAIField label="Mount Permission" labelTooltip="How the folder is mounted in a session." inputID="bai-field-disabled" isDisabled>
        <BAISelect id="bai-field-disabled" showSearch={false} options={OPTIONS} defaultValue="ro" disabled style={{
        width: 160
      }} />
      </BAIField>
    </HStack>
}`,...m.parameters?.docs?.source}}}})))()}g();export{p as Default,m as NextToPlainField,h as __namedExportsOrder,f as default};