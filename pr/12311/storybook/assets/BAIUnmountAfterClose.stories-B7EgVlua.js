import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n}from"./compiler-runtime-DU4U6aph.js";import{t as r}from"./jsx-runtime-MKhVqBIO.js";import{n as i,t as a}from"./BAIModal-BxiC1u4M.js";import{n as o,t as s}from"./Form-Lr43hC4v.js";import{n as c,t as l}from"./BAIFlex-Bj0wA43N.js";import{n as u,t as d}from"./BAIButton-xOz6J6MB.js";import{n as f,t as p}from"./TextInput-Chy2wHLL.js";import{n as m,t as h}from"./BAIUnmountAfterClose-8h0yfCxo.js";var g,_,v,y,b,x,S,C,w,T,E;function D(){return(D=e((()=>{g=n(),s(),u(),c(),i(),f(),m(),_=t(),v=r(),y={title:`Utility/BAIUnmountAfterClose`,component:h,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`
**BAIUnmountAfterClose** is a utility component that unmounts Modal/Drawer children after their close animations complete.

## Problem it Solves
When you close and reopen a Modal/Drawer with forms, the previous form state persists because React doesn't unmount the component. This wrapper ensures the child is fully unmounted after closing, preventing stale state issues.

## Features
- **Preserves animations**: Waits for close animation to complete before unmounting
- **Modal/Drawer support**: Works with \`BAIModal\` (Astryx-backed) and any Drawer-shaped component exposing \`open\`/\`afterOpenChange\`
- **Callback preservation**: Maintains original \`afterClose\` and \`afterOpenChange\` callbacks
- **Automatic cleanup**: Unmounts child after animation, preventing memory leaks

## Usage
\`\`\`tsx
// Wrap BAIModal with a form to prevent stale state
<BAIUnmountAfterClose>
  <BAIModal open={open} onCancel={() => setOpen(false)}>
    <Form>
      <Form.Item name="email">
        <TextInput aria-label="Email" />
      </Form.Item>
    </Form>
  </BAIModal>
</BAIUnmountAfterClose>

// Any Drawer-shaped component works too, as long as it forwards
// \`open\` and calls \`afterOpenChange\` on its close transition — Astryx
// core has no Drawer primitive, so this repo has no shared one either.
<BAIUnmountAfterClose>
  <SomeDrawer open={open} onClose={() => setOpen(false)}>
    <Form>{/* form fields */}</Form>
  </SomeDrawer>
</BAIUnmountAfterClose>
\`\`\`

## When to Use
- Modals/Drawers with forms that should reset on close
- Components with expensive initialization that should be cleaned up
- Any scenario where you need fresh component state on each open

## Props
This component accepts a single child element (Modal or Drawer) and automatically manages its lifecycle.

| Prop | Type | Description |
|------|------|-------------|
| \`children\` | \`React.ReactElement<BAIUnmountAfterCloseChildProps>\` | Single Modal or Drawer component exposing \`open\`/\`afterClose\`/\`afterOpenChange\` |
        `}}},argTypes:{children:{control:!1,description:`Single Modal or Drawer component to wrap`,table:{type:{summary:`React.ReactElement<BAIUnmountAfterCloseChildProps>`}}}}},b=e=>{let t=(0,g.c)(21),{open:n,title:r,onClose:i,afterOpenChange:a,children:o}=e,s;t[0]!==a||t[1]!==n?(s=()=>{if(n){a?.(!0);return}let e=setTimeout(()=>a?.(!1),200);return()=>clearTimeout(e)},t[0]=a,t[1]=n,t[2]=s):s=t[2];let c=(0,_.useEffectEvent)(s),u;t[3]===c?u=t[4]:(u=()=>c(),t[3]=c,t[4]=u);let f;t[5]===n?f=t[6]:(f=[n],t[5]=n,t[6]=f),(0,_.useEffect)(u,f);let p=n?`translateX(0)`:`translateX(100%)`,m;t[7]===p?m=t[8]:(m={position:`fixed`,top:0,right:0,bottom:0,width:360,background:`var(--color-background-surface)`,borderLeft:`1px solid var(--color-border)`,boxShadow:`-4px 0 12px rgba(0,0,0,0.08)`,padding:16,transform:p,transition:`transform 200ms ease`,zIndex:1e3},t[7]=p,t[8]=m);let h;t[9]===Symbol.for(`react.memo_cache_sentinel`)?(h={marginBottom:12},t[9]=h):h=t[9];let y;t[10]===r?y=t[11]:(y=(0,v.jsx)(`strong`,{children:r}),t[10]=r,t[11]=y);let b;t[12]===i?b=t[13]:(b=(0,v.jsx)(d,{size:`small`,onClick:i,children:`Close`}),t[12]=i,t[13]=b);let x;t[14]!==y||t[15]!==b?(x=(0,v.jsxs)(l,{justify:`between`,align:`center`,style:h,children:[y,b]}),t[14]=y,t[15]=b,t[16]=x):x=t[16];let S;return t[17]!==o||t[18]!==m||t[19]!==x?(S=(0,v.jsxs)(`div`,{style:m,children:[x,o]}),t[17]=o,t[18]=m,t[19]=x,t[20]=S):S=t[20],S},x={name:`Basic`,parameters:{docs:{description:{story:`Basic usage with a Modal. The modal content unmounts after the close animation completes.`}}},render:()=>{let[e,t]=(0,_.useState)(!1);return(0,v.jsxs)(`div`,{children:[(0,v.jsx)(d,{onClick:()=>t(!0),children:`Open Modal`}),(0,v.jsx)(h,{children:(0,v.jsxs)(a,{title:`Basic Modal`,open:e,onOk:()=>t(!1),onCancel:()=>t(!1),children:[(0,v.jsx)(`p`,{children:`This content will unmount after the modal closes.`}),(0,v.jsxs)(`p`,{children:[`Mounted at: `,new Date().toLocaleTimeString()]})]})})]})}},S={parameters:{docs:{description:{story:`Demonstrates form state reset. Without BAIUnmountAfterClose, form values would persist when reopening. With it, the form is fresh on each open.`}}},render:()=>{let[e,t]=(0,_.useState)(!1),[n,r]=(0,_.useState)(!1);return(0,v.jsxs)(l,{direction:`column`,gap:`md`,children:[(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`div`,{style:{marginBottom:8,fontWeight:500},children:`✅ With BAIUnmountAfterClose (form resets on close):`}),(0,v.jsx)(d,{onClick:()=>t(!0),children:`Open Modal with Unmount`}),(0,v.jsx)(h,{children:(0,v.jsxs)(a,{title:`Form with Unmount`,open:e,onOk:()=>t(!1),onCancel:()=>t(!1),children:[(0,v.jsxs)(o,{children:[(0,v.jsx)(o.Item,{label:`Name`,name:`name`,children:(0,v.jsx)(p,{"aria-label":`Name`,placeholder:`Type something and close`})}),(0,v.jsx)(o.Item,{label:`Email`,name:`email`,children:(0,v.jsx)(p,{"aria-label":`Email`,placeholder:`Type something and close`})})]}),(0,v.jsx)(`p`,{style:{fontSize:12,color:`#666`},children:`💡 Close and reopen - form will be reset!`})]})})]}),(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`div`,{style:{marginBottom:8,fontWeight:500},children:`❌ Without BAIUnmountAfterClose (form state persists):`}),(0,v.jsx)(d,{onClick:()=>r(!0),children:`Open Modal without Unmount`}),(0,v.jsxs)(a,{title:`Form without Unmount`,open:n,onOk:()=>r(!1),onCancel:()=>r(!1),children:[(0,v.jsxs)(o,{children:[(0,v.jsx)(o.Item,{label:`Name`,name:`name`,children:(0,v.jsx)(p,{"aria-label":`Name`,placeholder:`Type something and close`})}),(0,v.jsx)(o.Item,{label:`Email`,name:`email`,children:(0,v.jsx)(p,{"aria-label":`Email`,placeholder:`Type something and close`})})]}),(0,v.jsx)(`p`,{style:{fontSize:12,color:`#666`},children:`⚠️ Close and reopen - form values persist!`})]})]})]})}},C={parameters:{docs:{description:{story:`Works with Drawer component as well. The drawer content unmounts after the close animation.`}}},render:()=>{let[e,t]=(0,_.useState)(!1);return(0,v.jsxs)(`div`,{children:[(0,v.jsx)(d,{onClick:()=>t(!0),children:`Open Drawer`}),(0,v.jsx)(h,{children:(0,v.jsxs)(b,{title:`Drawer with Unmount`,open:e,onClose:()=>t(!1),children:[(0,v.jsxs)(o,{children:[(0,v.jsx)(o.Item,{label:`Username`,name:`username`,children:(0,v.jsx)(p,{"aria-label":`Username`,placeholder:`Type and close to see reset`})}),(0,v.jsx)(o.Item,{label:`Password`,name:`password`,children:(0,v.jsx)(p,{type:`password`,"aria-label":`Password`,placeholder:`Type and close to see reset`})})]}),(0,v.jsxs)(`p`,{style:{fontSize:12,color:`#666`,marginTop:16},children:[`Mounted at: `,new Date().toLocaleTimeString()]})]})})]})}},w={parameters:{docs:{description:{story:`BAIUnmountAfterClose preserves original afterClose and afterOpenChange callbacks.`}}},render:()=>{let[e,t]=(0,_.useState)(!1),[n,r]=(0,_.useState)([]),i=e=>{r(t=>[...t,`[${new Date().toLocaleTimeString()}] ${e}`])};return(0,v.jsxs)(l,{direction:`column`,gap:`md`,children:[(0,v.jsx)(d,{onClick:()=>t(!0),children:`Open Modal`}),(0,v.jsx)(h,{children:(0,v.jsx)(a,{title:`Callback Test`,open:e,onCancel:()=>{i(`onCancel called`),t(!1)},afterClose:()=>{i(`afterClose called (after animation)`)},children:(0,v.jsx)(`p`,{children:`Close this modal to see callback execution order.`})})}),(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`div`,{style:{marginBottom:8,fontWeight:500},children:`Callback Log:`}),(0,v.jsx)(`div`,{style:{padding:12,background:`#f5f5f5`,borderRadius:4,fontFamily:`monospace`,fontSize:11,maxHeight:150,overflow:`auto`},children:n.length===0?(0,v.jsx)(`div`,{style:{color:`#999`},children:`(no callbacks yet)`}):n.map((e,t)=>(0,v.jsx)(`div`,{children:e},t))})]})]})}},T={parameters:{docs:{description:{story:`Realistic example: Session creation modal that should reset on each open.`}}},render:()=>{let[e,t]=(0,_.useState)(!1),[n,r]=(0,_.useState)([]),[i]=o.useForm();return(0,v.jsxs)(l,{direction:`column`,gap:`md`,children:[(0,v.jsx)(d,{type:`primary`,onClick:()=>t(!0),children:`Create New Session`}),(0,v.jsx)(h,{children:(0,v.jsxs)(a,{title:`Create Compute Session`,open:e,onCancel:()=>t(!1),footer:null,children:[(0,v.jsxs)(o,{form:i,layout:`vertical`,onFinish:e=>{r(t=>[...t,`${e.sessionName} (${e.image})`]),t(!1)},initialValues:{sessionName:`session-${Date.now()}`,image:`python:3.11`},children:[(0,v.jsx)(o.Item,{label:`Session Name`,name:`sessionName`,rules:[{required:!0,message:`Please enter session name`}],children:(0,v.jsx)(p,{"aria-label":`Session Name`,placeholder:`my-jupyter-session`})}),(0,v.jsx)(o.Item,{label:`Container Image`,name:`image`,rules:[{required:!0,message:`Please select image`}],children:(0,v.jsx)(p,{"aria-label":`Container Image`,placeholder:`python:3.11`})}),(0,v.jsx)(o.Item,{children:(0,v.jsx)(d,{type:`primary`,block:!0,onClick:()=>i.submit(),children:`Create Session`})})]}),(0,v.jsx)(`p`,{style:{fontSize:11,color:`#666`,marginTop:8},children:`💡 Form resets with default values each time you open the modal`})]})}),(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`div`,{style:{marginBottom:8,fontWeight:500},children:`Created Sessions:`}),(0,v.jsx)(`div`,{style:{padding:12,background:`#f5f5f5`,borderRadius:4,fontFamily:`monospace`,fontSize:12},children:n.length===0?(0,v.jsx)(`div`,{style:{color:`#999`},children:`(no sessions yet)`}):n.map((e,t)=>(0,v.jsxs)(`div`,{children:[t+1,`. `,e]},t))})]})]})}},E=[`Default`,`FormStateReset`,`WithDrawer`,`CallbackPreservation`,`RealWorldExample`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic usage with a Modal. The modal content unmounts after the close animation completes.'
      }
    }
  },
  render: () => {
    const [open, setOpen] = useState(false);
    return <div>
        <BAIButton onClick={() => setOpen(true)}>Open Modal</BAIButton>
        <BAIUnmountAfterClose>
          <BAIModal title="Basic Modal" open={open} onOk={() => setOpen(false)} onCancel={() => setOpen(false)}>
            <p>This content will unmount after the modal closes.</p>
            <p>Mounted at: {new Date().toLocaleTimeString()}</p>
          </BAIModal>
        </BAIUnmountAfterClose>
      </div>;
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates form state reset. Without BAIUnmountAfterClose, form values would persist when reopening. With it, the form is fresh on each open.'
      }
    }
  },
  render: () => {
    const [withUnmount, setWithUnmount] = useState(false);
    const [withoutUnmount, setWithoutUnmount] = useState(false);
    return <BAIFlex direction="column" gap="md">
        <div>
          <div style={{
          marginBottom: 8,
          fontWeight: 500
        }}>
            ✅ With BAIUnmountAfterClose (form resets on close):
          </div>
          <BAIButton onClick={() => setWithUnmount(true)}>
            Open Modal with Unmount
          </BAIButton>
          <BAIUnmountAfterClose>
            <BAIModal title="Form with Unmount" open={withUnmount} onOk={() => setWithUnmount(false)} onCancel={() => setWithUnmount(false)}>
              <Form>
                <Form.Item label="Name" name="name">
                  <BAITextInput aria-label="Name" placeholder="Type something and close" />
                </Form.Item>
                <Form.Item label="Email" name="email">
                  <BAITextInput aria-label="Email" placeholder="Type something and close" />
                </Form.Item>
              </Form>
              <p style={{
              fontSize: 12,
              color: '#666'
            }}>
                💡 Close and reopen - form will be reset!
              </p>
            </BAIModal>
          </BAIUnmountAfterClose>
        </div>

        <div>
          <div style={{
          marginBottom: 8,
          fontWeight: 500
        }}>
            ❌ Without BAIUnmountAfterClose (form state persists):
          </div>
          <BAIButton onClick={() => setWithoutUnmount(true)}>
            Open Modal without Unmount
          </BAIButton>
          <BAIModal title="Form without Unmount" open={withoutUnmount} onOk={() => setWithoutUnmount(false)} onCancel={() => setWithoutUnmount(false)}>
            <Form>
              <Form.Item label="Name" name="name">
                <BAITextInput aria-label="Name" placeholder="Type something and close" />
              </Form.Item>
              <Form.Item label="Email" name="email">
                <BAITextInput aria-label="Email" placeholder="Type something and close" />
              </Form.Item>
            </Form>
            <p style={{
            fontSize: 12,
            color: '#666'
          }}>
              ⚠️ Close and reopen - form values persist!
            </p>
          </BAIModal>
        </div>
      </BAIFlex>;
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Works with Drawer component as well. The drawer content unmounts after the close animation.'
      }
    }
  },
  render: () => {
    const [open, setOpen] = useState(false);
    return <div>
        <BAIButton onClick={() => setOpen(true)}>Open Drawer</BAIButton>
        <BAIUnmountAfterClose>
          <DemoDrawer title="Drawer with Unmount" open={open} onClose={() => setOpen(false)}>
            <Form>
              <Form.Item label="Username" name="username">
                <BAITextInput aria-label="Username" placeholder="Type and close to see reset" />
              </Form.Item>
              <Form.Item label="Password" name="password">
                <BAITextInput type="password" aria-label="Password" placeholder="Type and close to see reset" />
              </Form.Item>
            </Form>
            <p style={{
            fontSize: 12,
            color: '#666',
            marginTop: 16
          }}>
              Mounted at: {new Date().toLocaleTimeString()}
            </p>
          </DemoDrawer>
        </BAIUnmountAfterClose>
      </div>;
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'BAIUnmountAfterClose preserves original afterClose and afterOpenChange callbacks.'
      }
    }
  },
  render: () => {
    const [open, setOpen] = useState(false);
    const [log, setLog] = useState<string[]>([]);
    const addLog = (message: string) => {
      setLog(prev => [...prev, \`[\${new Date().toLocaleTimeString()}] \${message}\`]);
    };
    return <BAIFlex direction="column" gap="md">
        <BAIButton onClick={() => setOpen(true)}>Open Modal</BAIButton>

        <BAIUnmountAfterClose>
          <BAIModal title="Callback Test" open={open} onCancel={() => {
          addLog('onCancel called');
          setOpen(false);
        }} afterClose={() => {
          addLog('afterClose called (after animation)');
        }}>
            <p>Close this modal to see callback execution order.</p>
          </BAIModal>
        </BAIUnmountAfterClose>

        <div>
          <div style={{
          marginBottom: 8,
          fontWeight: 500
        }}>Callback Log:</div>
          <div style={{
          padding: 12,
          background: '#f5f5f5',
          borderRadius: 4,
          fontFamily: 'monospace',
          fontSize: 11,
          maxHeight: 150,
          overflow: 'auto'
        }}>
            {log.length === 0 ? <div style={{
            color: '#999'
          }}>(no callbacks yet)</div> : log.map((entry, i) => <div key={i}>{entry}</div>)}
          </div>
        </div>
      </BAIFlex>;
  }
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Realistic example: Session creation modal that should reset on each open.'
      }
    }
  },
  render: () => {
    const [open, setOpen] = useState(false);
    const [createdSessions, setCreatedSessions] = useState<string[]>([]);
    const [form] = Form.useForm();
    const handleCreate = (values: {
      sessionName: string;
      image: string;
    }) => {
      setCreatedSessions(prev => [...prev, \`\${values.sessionName} (\${values.image})\`]);
      setOpen(false);
    };
    return <BAIFlex direction="column" gap="md">
        <BAIButton type="primary" onClick={() => setOpen(true)}>
          Create New Session
        </BAIButton>

        <BAIUnmountAfterClose>
          <BAIModal title="Create Compute Session" open={open} onCancel={() => setOpen(false)} footer={null}>
            <Form form={form} layout="vertical" onFinish={handleCreate} initialValues={{
            sessionName: \`session-\${Date.now()}\`,
            image: 'python:3.11'
          }}>
              <Form.Item label="Session Name" name="sessionName" rules={[{
              required: true,
              message: 'Please enter session name'
            }]}>
                <BAITextInput aria-label="Session Name" placeholder="my-jupyter-session" />
              </Form.Item>

              <Form.Item label="Container Image" name="image" rules={[{
              required: true,
              message: 'Please select image'
            }]}>
                <BAITextInput aria-label="Container Image" placeholder="python:3.11" />
              </Form.Item>

              <Form.Item>
                {/* \`BAIButton\` deliberately does not expose antd's \`htmlType\`
                    (PILOT-DECISION in \`BAIButton.tsx\`), and Astryx \`Button\`
                    defaults its native \`type\` to \`'button'\` — so a bare click
                    would never submit. Driving the form instance directly is
                    the engine-native equivalent and keeps validation in the
                    loop. */}
                <BAIButton type="primary" block onClick={() => form.submit()}>
                  Create Session
                </BAIButton>
              </Form.Item>
            </Form>
            <p style={{
            fontSize: 11,
            color: '#666',
            marginTop: 8
          }}>
              💡 Form resets with default values each time you open the modal
            </p>
          </BAIModal>
        </BAIUnmountAfterClose>

        <div>
          <div style={{
          marginBottom: 8,
          fontWeight: 500
        }}>
            Created Sessions:
          </div>
          <div style={{
          padding: 12,
          background: '#f5f5f5',
          borderRadius: 4,
          fontFamily: 'monospace',
          fontSize: 12
        }}>
            {createdSessions.length === 0 ? <div style={{
            color: '#999'
          }}>(no sessions yet)</div> : createdSessions.map((session, i) => <div key={i}>
                  {i + 1}. {session}
                </div>)}
          </div>
        </div>
      </BAIFlex>;
  }
}`,...T.parameters?.docs?.source}}}})))()}D();export{w as CallbackPreservation,x as Default,S as FormStateReset,T as RealWorldExample,C as WithDrawer,E as __namedExportsOrder,y as default};